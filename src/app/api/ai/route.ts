import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getAIProvider, AI_PROVIDERS } from '@/lib/ai/providers'
import { getAvailableTools, executeTool } from '@/lib/ai/tools'
import { checkAIQuota, incrementAIQuota } from '@/lib/auth'

const chatSchema = z.object({
  message: z.string().min(1).max(4000),
  conversationId: z.string().uuid().optional(),
  provider: z.enum(['openai', 'anthropic', 'demo']).optional(),
  model: z.string().optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().min(1).max(4096).optional(),
  tools: z.array(z.string()).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = chatSchema.parse(body)

    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    // Check AI quota
    const quotaCheck = await checkAIQuota(user.id)
    if (!quotaCheck.allowed) {
      return NextResponse.json(
        { error: 'Quota IA dépassé', resetAt: quotaCheck.resetAt },
        { status: 429 }
      )
    }

    // Get user's connected accounts for context
    const { data: accounts } = await supabase
      .from('social_accounts')
      .select('id, name, platform, username, avatar_url')
      .eq('user_id', user.id)
      .eq('status', 'ACTIVE')

    // Get recent posts
    const { data: recentPosts } = await supabase
      .from('posts')
      .select('id, platform, status, content, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10)

    // Get recent prospects
    const { data: recentProspects } = await supabase
      .from('prospects')
      .select('id, name, status, company, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10)

    // Get or create conversation
    let conversationId = validated.conversationId
    if (!conversationId) {
      const { data: conv, error } = await supabase
        .from('ai_conversations')
        .insert({
          user_id: user.id,
          title: validated.message.slice(0, 50),
          model: validated.model || 'gpt-4o-mini',
          provider: validated.provider || 'demo',
        })
        .select()
        .single()

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      conversationId = conv.id
    }

    // Save user message
    await supabase.from('chat_messages').insert({
      conversation_id: conversationId,
      role: 'user',
      content: validated.message,
    })

    // Build context
    const context = {
      user_id: user.id,
      connected_accounts: (accounts || []) as any,
      current_account: null,
      recent_posts: (recentPosts || []) as any,
      recent_prospects: (recentProspects || []) as any,
      recent_groups: [],
    }

    // Get available tools
    const availableTools = getAvailableTools(context)
    const enabledTools = validated.tools
      ? availableTools.filter(t => validated.tools!.includes(t.name))
      : availableTools

    // Get AI provider
    const provider = getAIProvider(validated.provider || 'demo')

    // Prepare messages for AI
    const { data: messages } = await supabase
      .from('chat_messages')
      .select('role, content, tool_calls, tool_call_id')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(20)

    const aiMessages = [
      {
        role: 'system',
        content: `Tu es un assistant IA spécialisé dans la gestion des réseaux sociaux (Facebook, Instagram).
Tu peux aider à créer du contenu, analyser des données, gérer des prospects, programmer des publications, etc.
Réponds en français. Sois concis et utile.`,
      },
      ...(messages || []).map(m => ({
        role: m.role,
        content: m.content,
        ...(m.tool_calls && { tool_calls: m.tool_calls }),
        ...(m.tool_call_id && { tool_call_id: m.tool_call_id }),
      })),
    ]

    // Call AI provider
    const aiResponse = await provider.chat({
      messages: aiMessages,
      model: validated.model || provider.defaultModel,
      temperature: validated.temperature ?? 0.7,
      maxTokens: validated.maxTokens ?? 2048,
      tools: enabledTools,
      toolChoice: enabledTools.length > 0 ? 'auto' : 'none',
    })

    // Handle tool calls
    let toolResults: any[] = []
    if (aiResponse.toolCalls && aiResponse.toolCalls.length > 0) {
      for (const toolCall of aiResponse.toolCalls) {
        const result = await executeTool(toolCall.name, toolCall.arguments, context)
        toolResults.push({
          toolCallId: toolCall.id,
          name: toolCall.name,
          result,
        })

        // Save tool call message
        await supabase.from('chat_messages').insert({
          conversation_id: conversationId,
          role: 'tool',
          content: JSON.stringify(result),
          tool_call_id: toolCall.id,
          tool_calls: [{
            id: toolCall.id,
            name: toolCall.name,
            arguments: toolCall.arguments,
          }],
        })
      }

      // Get final response after tool execution
      const finalMessages = [
        ...aiMessages,
        {
          role: 'assistant',
          content: aiResponse.content,
          tool_calls: aiResponse.toolCalls,
        },
        ...toolResults.map(r => ({
          role: 'tool',
          content: JSON.stringify(r.result),
          tool_call_id: r.toolCallId,
        })),
      ]

      const finalResponse = await provider.chat({
        messages: finalMessages,
        model: validated.model || provider.defaultModel,
        temperature: validated.temperature ?? 0.7,
        maxTokens: validated.maxTokens ?? 2048,
      })

      // Save final assistant message
      await supabase.from('chat_messages').insert({
        conversation_id: conversationId,
        role: 'assistant',
        content: finalResponse.content,
      })

      // Increment quota
      await incrementAIQuota(user.id)

      return NextResponse.json({
        conversationId,
        message: finalResponse.content,
        toolCalls: aiResponse.toolCalls,
        toolResults,
      })
    }

    // Save assistant message
    await supabase.from('chat_messages').insert({
      conversation_id: conversationId,
      role: 'assistant',
      content: aiResponse.content,
    })

    // Increment quota
    await incrementAIQuota(user.id)

    return NextResponse.json({
      conversationId,
      message: aiResponse.content,
      toolCalls: aiResponse.toolCalls || [],
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('AI chat error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  switch (action) {
    case 'conversations': {
      const { data, error } = await supabase
        .from('ai_conversations')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(50)

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ conversations: data })
    }

    case 'messages': {
      const conversationId = searchParams.get('conversationId')
      if (!conversationId) {
        return NextResponse.json({ error: 'Conversation ID requis' }, { status: 400 })
      }

      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ messages: data })
    }

    case 'providers': {
      return NextResponse.json({
        providers: Object.entries(AI_PROVIDERS).map(([key, value]) => ({
          id: key,
          name: value.name,
          models: value.models,
          defaultModel: value.defaultModel,
        })),
      })
    }

    case 'tools': {
      const { data: accounts } = await supabase
        .from('social_accounts')
        .select('id, name, platform, username')
        .eq('user_id', user.id)
        .eq('status', 'ACTIVE')

      const context = {
        user_id: user.id,
        connected_accounts: (accounts || []) as any,
        current_account: null,
        recent_posts: [] as any,
        recent_prospects: [] as any,
        recent_groups: [] as any,
      }

      const tools = getAvailableTools(context)
      return NextResponse.json({ tools })
    }

    default:
      return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const conversationId = searchParams.get('conversationId')

  if (!conversationId) {
    return NextResponse.json({ error: 'Conversation ID requis' }, { status: 400 })
  }

  const { error } = await supabase
    .from('ai_conversations')
    .delete()
    .eq('id', conversationId)
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  return NextResponse.json({ success: true })
}