import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { z } from 'zod'
import { headers } from 'next/headers'

const contactSchema = z.object({
  firstName: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères'),
  lastName: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  company: z.string().optional(),
  subject: z.enum(['support', 'sales', 'partnership', 'press', 'other']),
  message: z.string().min(20, 'Le message doit contenir au moins 20 caractères').max(5000),
  consent: z.boolean().refine(val => val === true, 'Vous devez accepter la politique de confidentialité'),
})

type ContactForm = z.infer<typeof contactSchema>

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = contactSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'VALIDATION_ERROR', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const data = validation.data
    const headersList = await headers()
    const userAgent = headersList.get('user-agent') || 'unknown'
    const forwardedFor = headersList.get('x-forwarded-for')
    const ip = forwardedFor?.split(',')[0]?.trim() || headersList.get('x-real-ip') || 'unknown'

    const supabase = await createServerSupabaseClient()

    // 1. Create contact submission record
    const { data: submission, error: submissionError } = await supabase
      .from('contact_submissions')
      .insert({
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        company: data.company || null,
        subject: data.subject,
        message: data.message,
        status: 'NEW',
        priority: data.subject === 'sales' || data.subject === 'partnership' ? 'HIGH' : 'NORMAL',
        source_page: headersList.get('referer') || null,
        user_agent: userAgent,
        ip_address: ip,
        metadata: {
          user_agent: userAgent,
          referer: headersList.get('referer'),
        },
      })
      .select()
      .single()

    if (submissionError) {
      console.error('Contact submission error:', submissionError)
      return NextResponse.json(
        { success: false, error: 'DATABASE_ERROR', message: 'Erreur lors de l\'enregistrement' },
        { status: 500 }
      )
    }

    // 2. Create unified conversation in dashboard (for OWNER/ADMIN to see)
    const ownerResult = await supabase
      .from('profiles')
      .select('user_id')
      .eq('role', 'OWNER')
      .eq('status', 'OWNER')
      .limit(1)
      .single()

    let conversationId: string | null = null

    if (ownerResult.data?.user_id) {
      // Get or create a "Contact Form" social account for the owner
      let { data: contactAccount } = await supabase
        .from('social_accounts')
        .select('id')
        .eq('user_id', ownerResult.data.user_id)
        .eq('platform', 'CONTACT')
        .eq('platform_account_id', 'contact-form')
        .single()

      if (!contactAccount) {
        const { data: newAccount } = await supabase
          .from('social_accounts')
          .insert({
            user_id: ownerResult.data.user_id,
            platform: 'CONTACT',
            platform_account_id: 'contact-form',
            name: 'Formulaire de Contact',
            username: 'contact',
            avatar_url: null,
            access_token_encrypted: 'not-applicable',
            token_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'ACTIVE',
            is_default: false,
            metadata: { type: 'contact_form' },
          })
          .select('id')
          .single()

        contactAccount = newAccount
      }

      if (contactAccount) {
        // Create conversation
        const { data: conversation } = await supabase
          .from('conversations')
          .insert({
            user_id: ownerResult.data.user_id,
            account_id: contactAccount.id,
            platform: 'CONTACT',
            external_id: submission.id,
            participant_name: `${data.firstName} ${data.lastName}`,
            participant_avatar: null,
            participant_id: data.email,
            last_message: data.message,
            last_message_at: new Date().toISOString(),
            unread_count: 1,
            status: 'OPEN',
            metadata: {
              contact_submission_id: submission.id,
              subject: data.subject,
              company: data.company,
              priority: data.subject === 'sales' || data.subject === 'partnership' ? 'HIGH' : 'NORMAL',
            },
          })
          .select('id')
          .single()

        if (conversation) {
          conversationId = conversation.id

          // Add the message to conversation
          await supabase.from('messages').insert({
            conversation_id: conversation.id,
            user_id: ownerResult.data.user_id,
            platform: 'CONTACT',
            external_id: `msg-${Date.now()}`,
            sender_id: data.email,
            sender_name: `${data.firstName} ${data.lastName}`,
            sender_avatar: null,
            content: data.message,
            type: 'TEXT',
            is_from_me: false,
            is_read: false,
            metadata: { contact_submission_id: submission.id },
          })

          // Update submission with conversation link
          await supabase
            .from('contact_submissions')
            .update({ conversation_id: conversation.id })
            .eq('id', submission.id)
        }
      }
    }

    // 3. Trigger AI Auto-Response if configured
    await triggerAutoResponse(supabase, ownerResult.data?.user_id, {
      triggerType: 'CONTACT_FORM',
      conversationId,
      incomingMessage: data.message,
      participantName: `${data.firstName} ${data.lastName}`,
      participantEmail: data.email,
      subject: data.subject,
    })

    // 4. Send notification email to owner (async, don't wait)
    // This would be handled by a cron job or queue in production

    return NextResponse.json({
      success: true,
      data: {
        submissionId: submission.id,
        conversationId,
        message: 'Message envoyé avec succès ! Nous vous répondrons sous 24h ouvrées.',
      },
    })
  } catch (error) {
    console.error('Contact API error:', error)
    return NextResponse.json(
      { success: false, error: 'INTERNAL_ERROR', message: 'Erreur serveur' },
      { status: 500 }
    )
  }
}

async function triggerAutoResponse(
  supabase: any,
  ownerId: string | undefined,
  context: {
    triggerType: string
    conversationId: string | null
    incomingMessage: string
    participantName: string
    participantEmail: string
    subject: string
  }
) {
  if (!ownerId) return

  try {
    // Find active auto-response rules for this trigger
    const { data: rules } = await supabase
      .from('ai_auto_responses')
      .select('*')
      .eq('user_id', ownerId)
      .eq('trigger_type', context.triggerType)
      .eq('is_active', true)
      .order('priority', { ascending: false })
      .limit(1)

    if (!rules?.length) return

    const rule = rules[0]

    // Check cooldown
    if (rule.cooldown_minutes > 0) {
      const { data: recentLog } = await supabase
        .from('ai_response_logs')
        .select('created_at')
        .eq('user_id', ownerId)
        .eq('auto_response_id', rule.id)
        .gte('created_at', new Date(Date.now() - rule.cooldown_minutes * 60 * 1000).toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (recentLog) return // Cooldown active
    }

    // Generate response
    let responseText = rule.response_template

    if (rule.use_ai && rule.ai_prompt) {
      // Call AI provider (simplified - use existing AI lib)
      const aiResponse = await generateAIResponse(rule, context)
      if (aiResponse) responseText = aiResponse
    }

    // Log the AI response
    await supabase.from('ai_response_logs').insert({
      user_id: ownerId,
      auto_response_id: rule.id,
      conversation_id: context.conversationId,
      trigger_type: context.triggerType,
      incoming_message: context.incomingMessage,
      generated_response: responseText,
      sent: false, // Will be marked true when actually sent
      tokens_used: 0,
      cost_cents: 0,
      metadata: {
        participant_name: context.participantName,
        participant_email: context.participantEmail,
        subject: context.subject,
      },
    })

    // If conversation exists, send the response as a message
    if (context.conversationId) {
      const { data: message } = await supabase
        .from('messages')
        .insert({
          conversation_id: context.conversationId,
          user_id: ownerId,
          platform: 'CONTACT',
          external_id: `ai-${Date.now()}`,
          sender_id: 'ai-assistant',
          sender_name: 'Assistant IA ComManage',
          sender_avatar: null,
          content: responseText,
          type: 'TEXT',
          is_from_me: true,
          is_read: true,
          read_at: new Date().toISOString(),
          metadata: { auto_response_id: rule.id, ai_generated: rule.use_ai },
        })
        .select()
        .single()

      if (message) {
        // Update conversation last message
        await supabase
          .from('conversations')
          .update({
            last_message: responseText,
            last_message_at: new Date().toISOString(),
            unread_count: 0, // Owner will see it as read since it's from them
          })
          .eq('id', context.conversationId)

        // Mark AI response as sent
        await supabase
          .from('ai_response_logs')
          .update({ sent: true, sent_at: new Date().toISOString() })
          .eq('auto_response_id', rule.id)
          .eq('conversation_id', context.conversationId)
          .order('created_at', { ascending: false })
          .limit(1)
      }
    }

    // Update contact submission as auto-responded
    if (context.conversationId) {
      await supabase
        .from('contact_submissions')
        .update({ auto_responded: true })
        .eq('conversation_id', context.conversationId)
    }
  } catch (error) {
    console.error('Auto-response error:', error)
  }
}

async function generateAIResponse(
  rule: any,
  context: any
): Promise<string | null> {
  // This would integrate with your existing AI provider system
  // For now, return template with basic personalization
  return rule.response_template
    .replace('{{name}}', context.participantName)
    .replace('{{subject}}', context.subject)
}