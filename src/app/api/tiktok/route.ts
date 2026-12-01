import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { z } from 'zod'

const tiktokConnectionSchema = z.object({
  tiktok_user_id: z.string(),
  username: z.string(),
  display_name: z.string().optional(),
  avatar_url: z.string().url().optional().nullable(),
  access_token: z.string(),
  refresh_token: z.string().optional(),
  token_expires_at: z.string(),
  scopes: z.array(z.string()).default([]),
})

const tiktokPostSchema = z.object({
  account_id: z.string().uuid(),
  status: z.enum(['DRAFT', 'SCHEDULED', 'PUBLISHING', 'PUBLISHED', 'FAILED', 'CANCELLED']).default('DRAFT'),
  content: z.object({
    caption: z.string().max(2200),
    hashtags: z.array(z.string()).max(100),
    mentions: z.array(z.string()).optional(),
    location: z.string().optional().nullable(),
    music_id: z.string().optional().nullable(),
    effects: z.array(z.string()).optional(),
    privacy_level: z.enum(['PUBLIC', 'FRIENDS', 'PRIVATE']).default('PUBLIC'),
    allow_comments: z.boolean().default(true),
    allow_duet: z.boolean().default(true),
    allow_stitch: z.boolean().default(true),
    brand_content_toggle: z.boolean().default(false),
  }),
  media: z.array(z.object({
    type: z.enum(['VIDEO', 'IMAGE']),
    url: z.string().url(),
    thumbnail_url: z.string().url().optional().nullable(),
    width: z.number().optional(),
    height: z.number().optional(),
    duration: z.number().optional(),
    file_size: z.number().optional(),
    sort_order: z.number(),
  })).max(35),
  scheduled_at: z.string().datetime().optional().nullable(),
})

// GET - List TikTok connections
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'UNAUTHORIZED' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'connections', 'accounts', 'posts', 'statistics'

    switch (type) {
      case 'connections': {
        const { data, error } = await supabase
          .from('tiktok_connections')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) throw error
        return NextResponse.json({ success: true, data })
      }

      case 'accounts': {
        const { data, error } = await supabase
          .from('tiktok_accounts')
          .select(`
            *,
            connection:tiktok_connections(username, display_name, avatar_url)
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) throw error
        return NextResponse.json({ success: true, data })
      }

      case 'posts': {
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '20')
        const status = searchParams.get('status')
        const accountId = searchParams.get('account_id')

        let query = supabase
          .from('tiktok_posts')
          .select('*', { count: 'exact' })
          .eq('user_id', user.id)

        if (status) query = query.eq('status', status)
        if (accountId) query = query.eq('account_id', accountId)

        const { data, error, count } = await query
          .order('created_at', { ascending: false })
          .range((page - 1) * limit, page * limit - 1)

        if (error) throw error

        return NextResponse.json({
          success: true,
          data,
          pagination: {
            page,
            limit,
            total: count || 0,
            total_pages: Math.ceil((count || 0) / limit),
          },
        })
      }

      case 'statistics': {
        const accountId = searchParams.get('account_id')
        const days = parseInt(searchParams.get('days') || '30')

        if (!accountId) {
          return NextResponse.json({ success: false, error: 'ACCOUNT_ID_REQUIRED' }, { status: 400 })
        }

        const startDate = new Date()
        startDate.setDate(startDate.getDate() - days)

        const { data, error } = await supabase
          .from('tiktok_statistics')
          .select('*')
          .eq('account_id', accountId)
          .gte('date', startDate.toISOString().split('T')[0])
          .order('date', { ascending: true })

        if (error) throw error
        return NextResponse.json({ success: true, data })
      }

      default:
        return NextResponse.json({ success: false, error: 'INVALID_TYPE' }, { status: 400 })
    }
  } catch (error) {
    console.error('TikTok GET error:', error)
    return NextResponse.json({ success: false, error: 'INTERNAL_ERROR' }, { status: 500 })
  }
}

// POST - Create TikTok connection or post
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'UNAUTHORIZED' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action') // 'connect', 'post', 'sync'

    switch (action) {
      case 'connect': {
        const body = await request.json()
        const validation = tiktokConnectionSchema.safeParse(body)

        if (!validation.success) {
          return NextResponse.json(
            { success: false, error: 'VALIDATION_ERROR', details: validation.error.flatten().fieldErrors },
            { status: 400 }
          )
        }

        // Encrypt tokens (in production, use your encryption lib)
        const encryptedAccessToken = encryptToken(validation.data.access_token)
        const encryptedRefreshToken = validation.data.refresh_token
          ? encryptToken(validation.data.refresh_token)
          : null

        const { data, error } = await supabase
          .from('tiktok_connections')
          .upsert({
            user_id: user.id,
            tiktok_user_id: validation.data.tiktok_user_id,
            username: validation.data.username,
            display_name: validation.data.display_name,
            avatar_url: validation.data.avatar_url,
            access_token_encrypted: encryptedAccessToken,
            refresh_token_encrypted: encryptedRefreshToken,
            token_expires_at: validation.data.token_expires_at,
            scopes: validation.data.scopes,
            is_valid: true,
            last_checked_at: new Date().toISOString(),
          }, {
            onConflict: 'user_id,tiktok_user_id',
          })
          .select()
          .single()

        if (error) throw error

        // Fetch and create accounts
        await syncTikTokAccounts(supabase, user.id, data.id, validation.data.access_token)

        return NextResponse.json({ success: true, data })
      }

      case 'post': {
        const body = await request.json()
        const validation = tiktokPostSchema.safeParse(body)

        if (!validation.success) {
          return NextResponse.json(
            { success: false, error: 'VALIDATION_ERROR', details: validation.error.flatten().fieldErrors },
            { status: 400 }
          )
        }

        // Verify account ownership
        const { data: account } = await supabase
          .from('tiktok_accounts')
          .select('id, connection_id')
          .eq('id', validation.data.account_id)
          .eq('user_id', user.id)
          .single()

        if (!account) {
          return NextResponse.json({ success: false, error: 'ACCOUNT_NOT_FOUND' }, { status: 404 })
        }

        const { data, error } = await supabase
          .from('tiktok_posts')
          .insert({
            user_id: user.id,
            account_id: validation.data.account_id,
            status: validation.data.status,
            content: validation.data.content,
            media: validation.data.media,
            scheduled_at: validation.data.scheduled_at,
          })
          .select()
          .single()

        if (error) throw error

        // If scheduled, create post_schedule entry
        if (validation.data.status === 'SCHEDULED' && validation.data.scheduled_at) {
          await supabase.from('post_schedules').insert({
            post_id: data.id,
            user_id: user.id,
            scheduled_at: validation.data.scheduled_at,
            timezone: 'Europe/Paris',
            status: 'PENDING',
          })
        }

        return NextResponse.json({ success: true, data })
      }

      case 'sync': {
        // Sync accounts and statistics for all user's TikTok connections
        const { data: connections } = await supabase
          .from('tiktok_connections')
          .select('id, access_token_encrypted')
          .eq('user_id', user.id)
          .eq('is_valid', true)

        if (!connections?.length) {
          return NextResponse.json({ success: true, data: { message: 'No connections to sync' } })
        }

        const results = await Promise.all(
          connections.map(conn => syncTikTokAccounts(supabase, user.id, conn.id, decryptToken(conn.access_token_encrypted)))
        )

        return NextResponse.json({ success: true, data: { synced: results.length } })
      }

      default:
        return NextResponse.json({ success: false, error: 'INVALID_ACTION' }, { status: 400 })
    }
  } catch (error) {
    console.error('TikTok POST error:', error)
    return NextResponse.json({ success: false, error: 'INTERNAL_ERROR' }, { status: 500 })
  }
}

// PUT - Update TikTok post (publish, cancel, etc.)
export async function PUT(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'UNAUTHORIZED' }, { status: 401 })
    }

    const body = await request.json()
    const { post_id, action, ...updates } = body

    if (!post_id) {
      return NextResponse.json({ success: false, error: 'POST_ID_REQUIRED' }, { status: 400 })
    }

    // Verify ownership
    const { data: post } = await supabase
      .from('tiktok_posts')
      .select('id, status, account_id')
      .eq('id', post_id)
      .eq('user_id', user.id)
      .single()

    if (!post) {
      return NextResponse.json({ success: false, error: 'POST_NOT_FOUND' }, { status: 404 })
    }

    let updateData: any = { ...updates, updated_at: new Date().toISOString() }

    switch (action) {
      case 'publish':
        updateData.status = 'PUBLISHING'
        // In production: call TikTok API to publish
        // For now, simulate success
        updateData.status = 'PUBLISHED'
        updateData.published_at = new Date().toISOString()
        updateData.external_id = `tiktok_${Date.now()}`
        break
      case 'cancel':
        updateData.status = 'CANCELLED'
        break
      case 'reschedule':
        if (!updates.scheduled_at) {
          return NextResponse.json({ success: false, error: 'SCHEDULED_AT_REQUIRED' }, { status: 400 })
        }
        updateData.status = 'SCHEDULED'
        updateData.scheduled_at = updates.scheduled_at
        break
    }

    const { data, error } = await supabase
      .from('tiktok_posts')
      .update(updateData)
      .eq('id', post_id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('TikTok PUT error:', error)
    return NextResponse.json({ success: false, error: 'INTERNAL_ERROR' }, { status: 500 })
  }
}

// DELETE - Delete TikTok connection/post
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'UNAUTHORIZED' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'connection', 'post'
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ success: false, error: 'ID_REQUIRED' }, { status: 400 })
    }

    if (type === 'connection') {
      const { error } = await supabase
        .from('tiktok_connections')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error
    } else if (type === 'post') {
      const { error } = await supabase
        .from('tiktok_posts')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error
    } else {
      return NextResponse.json({ success: false, error: 'INVALID_TYPE' }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: 'Deleted successfully' })
  } catch (error) {
    console.error('TikTok DELETE error:', error)
    return NextResponse.json({ success: false, error: 'INTERNAL_ERROR' }, { status: 500 })
  }
}

// Helper functions (replace with your actual encryption)
function encryptToken(token: string): string {
  // Use your existing crypto-js AES-256-GCM encryption
  // This is a placeholder
  return Buffer.from(token).toString('base64')
}

function decryptToken(encrypted: string): string {
  // Use your existing decryption
  return Buffer.from(encrypted, 'base64').toString()
}

async function syncTikTokAccounts(supabase: any, userId: string, connectionId: string, accessToken: string) {
  // In production: Call TikTok API to get accounts
  // GET https://open.tiktokapis.com/v2/user/info/?fields=open_id,username,display_name,avatar_url,follower_count,following_count,likes_count,video_count,is_business,is_verified

  // For now, create mock account
  const mockAccount = {
    id: `tiktok_${Date.now()}`,
    username: 'tiktok_user',
    display_name: 'TikTok User',
    avatar_url: 'https://p16-sign-va.tiktokcdn.com/tos-maliva-avt-0068/...',
    follower_count: 1000,
    following_count: 500,
    likes_count: 10000,
    video_count: 50,
    is_business: false,
    is_verified: false,
  }

  const { data: existing } = await supabase
    .from('tiktok_accounts')
    .select('id')
    .eq('connection_id', connectionId)
    .eq('tiktok_id', mockAccount.id)
    .single()

  if (!existing) {
    await supabase.from('tiktok_accounts').insert({
      connection_id: connectionId,
      user_id: userId,
      tiktok_id: mockAccount.id,
      username: mockAccount.username,
      display_name: mockAccount.display_name,
      avatar_url: mockAccount.avatar_url,
      follower_count: mockAccount.follower_count,
      following_count: mockAccount.following_count,
      likes_count: mockAccount.likes_count,
      video_count: mockAccount.video_count,
      is_business: mockAccount.is_business,
      is_verified: mockAccount.is_verified,
      is_active: true,
    })
  }

  return { connectionId, synced: true }
}