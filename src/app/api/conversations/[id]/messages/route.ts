import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { z } from 'zod'

const messageSchema = z.object({
  content: z.string().min(1).max(10000),
  type: z.enum(['TEXT', 'IMAGE', 'VIDEO', 'FILE', 'AUDIO', 'STICKER', 'REPLY']).default('TEXT'),
  metadata: z.record(z.unknown()).optional(),
})

// GET messages for a conversation
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'UNAUTHORIZED' }, { status: 401 })
    }

    const { id } = await params
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '100')

    // Verify conversation belongs to user
    const { data: conversation } = await supabase
      .from('conversations')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!conversation) {
      return NextResponse.json({ success: false, error: 'CONVERSATION_NOT_FOUND' }, { status: 404 })
    }

    const { data, error, count } = await supabase
      .from('messages')
      .select('*', { count: 'exact' })
      .eq('conversation_id', id)
      .order('created_at', { ascending: true })
      .range((page - 1) * limit, page * limit - 1)

    if (error) throw error

    return NextResponse.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total: count || 0,
      },
    })
  } catch (error) {
    console.error('Messages GET error:', error)
    return NextResponse.json({ success: false, error: 'INTERNAL_ERROR' }, { status: 500 })
  }
}

// POST - Send a message
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'UNAUTHORIZED' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const validation = messageSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'VALIDATION_ERROR', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    // Verify conversation ownership
    const { data: conversation } = await supabase
      .from('conversations')
      .select('id, platform, account_id, user_id')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!conversation) {
      return NextResponse.json({ success: false, error: 'CONVERSATION_NOT_FOUND' }, { status: 404 })
    }

    // Create message (optimistic - will be sent via platform API in background)
    const { data: message, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: id,
        user_id: user.id,
        platform: conversation.platform,
        external_id: `local_${Date.now()}`,
        sender_id: user.id,
        sender_name: 'Vous',
        sender_avatar: null,
        content: validation.data.content,
        type: validation.data.type,
        is_from_me: true,
        is_read: true,
        read_at: new Date().toISOString(),
        metadata: validation.data.metadata || {},
      })
      .select()
      .single()

    if (error) throw error

    // Update conversation last message
    await supabase
      .from('conversations')
      .update({
        last_message: validation.data.content,
        last_message_at: new Date().toISOString(),
        unread_count: 0,
      })
      .eq('id', id)

    // In production: Send via platform API (Facebook Graph, Instagram Graph, TikTok API)
    // This would be handled by a background job / webhook

    return NextResponse.json({ success: true, data: message })
  } catch (error) {
    console.error('Messages POST error:', error)
    return NextResponse.json({ success: false, error: 'INTERNAL_ERROR' }, { status: 500 })
  }
}