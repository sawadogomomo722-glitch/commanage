import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { z } from 'zod'

const autoReplySchema = z.object({
  conversation_id: z.string().uuid(),
  incoming_message: z.string().min(1).max(10000),
  participant_name: z.string().min(1),
  participant_email: z.string().email().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'UNAUTHORIZED' }, { status: 401 })
    }

    const body = await request.json()
    const validation = autoReplySchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'VALIDATION_ERROR', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { conversation_id, incoming_message, participant_name, participant_email } = validation.data

    // Verify conversation ownership
    const { data: conversation } = await supabase
      .from('conversations')
      .select('id, user_id, platform')
      .eq('id', conversation_id)
      .eq('user_id', user.id)
      .single()

    if (!conversation) {
      return NextResponse.json({ success: false, error: 'CONVERSATION_NOT_FOUND' }, { status: 404 })
    }

    // Find active auto-response rule
    const { data: rule } = await supabase
      .from('ai_auto_responses')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .or(`trigger_type.eq.FIRST_MESSAGE,trigger_type.eq.ALL_MESSAGES,trigger_type.eq.SUPPORT_KEYWORD`)
      .order('priority', { ascending: false })
      .limit(1)
      .single()

    if (!rule) {
      return NextResponse.json({ success: false, error: 'NO_AUTO_RESPONSE_RULE' }, { status: 404 })
    }

    // Check cooldown
    if (rule.cooldown_minutes > 0) {
      const { data: recentLog } = await supabase
        .from('ai_response_logs')
        .select('created_at')
        .eq('user_id', user.id)
        .eq('auto_response_id', rule.id)
        .gte('created_at', new Date(Date.now() - rule.cooldown_minutes * 60 * 1000).toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (recentLog) {
        return NextResponse.json({ success: false, error: 'COOLDOWN_ACTIVE' }, { status: 429 })
      }
    }

    // Generate AI response
    let responseText = rule.response_template
      .replace('{{name}}', participant_name)
      .replace('{{email}}', participant_email || '')

    let tokensUsed = 0
    let costCents = 0

    if (rule.use_ai && rule.ai_prompt) {
      // Call AI provider (integrate with your existing AI lib)
      const aiResult = await callAIProvider(rule, {
        incoming_message,
        participant_name,
        participant_email,
        conversation_context: `Conversation sur ${conversation.platform}`,
      })

      if (aiResult) {
        responseText = aiResult.text
        tokensUsed = aiResult.tokens || 0
        costCents = aiResult.cost_cents || 0
      }
    }

    // Log AI response
    const { data: log } = await supabase
      .from('ai_response_logs')
      .insert({
        user_id: user.id,
        auto_response_id: rule.id,
        conversation_id,
        trigger_type: rule.trigger_type,
        incoming_message,
        generated_response: responseText,
        sent: false,
        tokens_used: tokensUsed,
        cost_cents: costCents,
        metadata: { participant_name, participant_email },
      })
      .select()
      .single()

    // Create the AI message in conversation
    const { data: message } = await supabase
      .from('messages')
      .insert({
        conversation_id,
        user_id: user.id,
        platform: conversation.platform,
        external_id: `ai_${Date.now()}`,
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
      // Update conversation
      await supabase
        .from('conversations')
        .update({
          last_message: responseText,
          last_message_at: new Date().toISOString(),
          unread_count: 0,
        })
        .eq('id', conversation_id)

      // Mark log as sent
      if (log) {
        await supabase
          .from('ai_response_logs')
          .update({ sent: true, sent_at: new Date().toISOString() })
          .eq('id', log.id)
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        response: responseText,
        message,
        rule_id: rule.id,
      },
    })
  } catch (error) {
    console.error('Auto-reply error:', error)
    return NextResponse.json({ success: false, error: 'INTERNAL_ERROR' }, { status: 500 })
  }
}

async function callAIProvider(
  rule: any,
  context: { incoming_message: string; participant_name: string; participant_email: string | undefined; conversation_context: string }
): Promise<{ text: string; tokens: number; cost_cents: number } | null> {
  // This integrates with your existing AI provider system
  // For now, return a smart template response

  const prompt = `
${rule.ai_prompt}

Contexte: ${context.conversation_context}
Client: ${context.participant_name} ${context.participant_email ? `(${context.participant_email})` : ''}
Message entrant: "${context.incoming_message}"

Réponds en français, de façon professionnelle et empathique. Maximum 500 caractères.
`

  // In production, call your AI provider (OpenAI/Anthropic) here
  // For demo, return contextual template
  const templates = [
    `Bonjour ${context.participant_name}, merci pour votre message ! Notre équipe vous répondra personnellement sous 24h ouvrées. En attendant, n'hésitez pas à consulter notre FAQ.`,
    `Bonjour ${context.participant_name}, nous avons bien reçu votre demande. Un membre de notre équipe va l'examiner et vous recontacter rapidement. Cordialement, l'équipe ComManage.`,
    `Bonjour ${context.participant_name}, merci de nous contacter ! Nous traitons votre message en priorité. Vous recevrez une réponse détaillée aujourd'hui. Belle journée !`,
  ]

  return {
    text: templates[Math.floor(Math.random() * templates.length)],
    tokens: 150,
    cost_cents: 1,
  }
}