import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { z } from 'zod'

const autoResponseSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  trigger_type: z.enum(['CONTACT_FORM', 'SUPPORT_KEYWORD', 'FIRST_MESSAGE', 'OUT_OF_HOURS', 'ALL_MESSAGES']),
  conditions: z.record(z.unknown()).optional(),
  response_template: z.string().min(1).max(5000),
  ai_prompt: z.string().optional(),
  use_ai: z.boolean().default(true),
  ai_provider: z.enum(['openai', 'anthropic', 'demo']).optional(),
  ai_model: z.string().optional(),
  max_tokens: z.number().min(1).max(4000).default(500),
  temperature: z.number().min(0).max(2).default(0.7),
  is_active: z.boolean().default(true),
  priority: z.number().default(0),
  cooldown_minutes: z.number().min(0).max(10080).default(60),
})

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'UNAUTHORIZED' }, { status: 401 })
    }

    const { data, error } = await supabase
      .from('ai_auto_responses')
      .select('*')
      .eq('user_id', user.id)
      .order('priority', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) throw error

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Get auto-responses error:', error)
    return NextResponse.json({ success: false, error: 'INTERNAL_ERROR' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'UNAUTHORIZED' }, { status: 401 })
    }

    const body = await request.json()
    const validation = autoResponseSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'VALIDATION_ERROR', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('ai_auto_responses')
      .insert({
        user_id: user.id,
        ...validation.data,
        conditions: validation.data.conditions || {},
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Create auto-response error:', error)
    return NextResponse.json({ success: false, error: 'INTERNAL_ERROR' }, { status: 500 })
  }
}