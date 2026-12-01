import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createPostSchema } from '@/lib/validators'
import { publishToFacebook, publishToInstagram } from '@/lib/meta/publish'
import { encrypt, decrypt } from '@/lib/crypto'

const META_GRAPH_URL = 'https://graph.facebook.com/v19.0'

export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const status = searchParams.get('status')
  const platform = searchParams.get('platform')
  const accountId = searchParams.get('account_id')

  switch (action) {
    case 'list': {
      let query = supabase
        .from('posts')
        .select(`
          *,
          social_accounts:account_id (id, name, platform, username, avatar_url)
        `, { count: 'exact' })
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      if (status) query = query.eq('status', status)
      if (platform) query = query.eq('platform', platform)
      if (accountId) query = query.eq('account_id', accountId)

      const { data, error, count } = await query

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      return NextResponse.json({
        posts: data,
        pagination: {
          page,
          limit,
          total: count || 0,
          totalPages: Math.ceil((count || 0) / limit),
          hasMore: page * limit < (count || 0),
        },
      })
    }

    case 'stats': {
      const { data, error } = await supabase
        .from('posts')
        .select('status, platform')
        .eq('user_id', user.id)

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      const stats = {
        total: data?.length || 0,
        draft: data?.filter(p => p.status === 'DRAFT').length || 0,
        scheduled: data?.filter(p => p.status === 'SCHEDULED').length || 0,
        publishing: data?.filter(p => p.status === 'PUBLISHING').length || 0,
        published: data?.filter(p => p.status === 'PUBLISHED').length || 0,
        failed: data?.filter(p => p.status === 'FAILED').length || 0,
        cancelled: data?.filter(p => p.status === 'CANCELLED').length || 0,
        byPlatform: {
          facebook: data?.filter(p => p.platform === 'FACEBOOK' || p.platform === 'BOTH').length || 0,
          instagram: data?.filter(p => p.platform === 'INSTAGRAM' || p.platform === 'BOTH').length || 0,
        },
      }

      return NextResponse.json({ stats })
    }

    case 'scheduled': {
      const { data, error } = await supabase
        .from('post_schedules')
        .select(`
          *,
          posts (*)
        `)
        .eq('user_id', user.id)
        .eq('status', 'PENDING')
        .gte('scheduled_at', new Date().toISOString())
        .order('scheduled_at', { ascending: true })

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ schedules: data })
    }

    default: {
      const id = searchParams.get('id')
      if (id) {
        const { data, error } = await supabase
          .from('posts')
          .select(`
            *,
            social_accounts:account_id (id, name, platform, username, avatar_url),
            facebook_pages:facebook_account_id (id, name, picture_url),
            instagram_accounts:instagram_account_id (id, username, name, profile_picture_url)
          `)
          .eq('id', id)
          .eq('user_id', user.id)
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })
        if (!data) return NextResponse.json({ error: 'Publication non trouvée' }, { status: 404 })

        return NextResponse.json({ post: data })
      }

      return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = createPostSchema.parse(body)

    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('permissions')
      .eq('user_id', user.id)
      .single()

    if (!profile?.permissions?.can_create_posts) {
      return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
    }

    // Determine accounts
    let facebookAccountId = validated.facebookAccountId
    let instagramAccountId = validated.instagramAccountId

    if (validated.platform === 'BOTH' || validated.platform === 'FACEBOOK') {
      if (!facebookAccountId) {
        const { data: defaultFb } = await supabase
          .from('social_accounts')
          .select('id')
          .eq('user_id', user.id)
          .eq('platform', 'FACEBOOK')
          .eq('status', 'ACTIVE')
          .eq('is_default', true)
          .single()
        facebookAccountId = defaultFb?.id
      }
    }

    if (validated.platform === 'BOTH' || validated.platform === 'INSTAGRAM') {
      if (!instagramAccountId) {
        const { data: defaultIg } = await supabase
          .from('social_accounts')
          .select('id')
          .eq('user_id', user.id)
          .eq('platform', 'INSTAGRAM')
          .eq('status', 'ACTIVE')
          .eq('is_default', true)
          .single()
        instagramAccountId = defaultIg?.id
      }
    }

    // Create post
    const postData = {
      user_id: user.id,
      account_id: facebookAccountId || instagramAccountId,
      platform: validated.platform,
      facebook_account_id: facebookAccountId,
      instagram_account_id: instagramAccountId,
      status: validated.scheduledAt ? 'SCHEDULED' : 'DRAFT',
      content: {
        facebook_text: validated.content.facebookText,
        instagram_text: validated.content.instagramText,
        hashtags: validated.content.hashtags,
        link: validated.content.link,
      },
      media: validated.media || [],
      scheduled_at: validated.scheduledAt,
      metadata: {},
    }

    const { data: post, error } = await supabase
      .from('posts')
      .insert(postData)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    // Create schedule if scheduled
    if (validated.scheduledAt) {
      await supabase.from('post_schedules').insert({
        post_id: post.id,
        user_id: user.id,
        scheduled_at: validated.scheduledAt,
        timezone: 'Europe/Paris',
        status: 'PENDING',
      })
    }

    // If not scheduled and user wants to publish immediately
    if (!validated.scheduledAt && body.publish_now) {
      await publishPost(post.id, user.id)
    }

    return NextResponse.json({ post })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Create post error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...updates } = body

    if (!id) {
      return NextResponse.json({ error: 'ID requis' }, { status: 400 })
    }

    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const { data: post, error } = await supabase
      .from('posts')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    if (!post) return NextResponse.json({ error: 'Publication non trouvée' }, { status: 404 })

    // Update schedule if scheduled_at changed
    if (updates.scheduled_at) {
      await supabase
        .from('post_schedules')
        .upsert({
          post_id: id,
          user_id: user.id,
          scheduled_at: updates.scheduled_at,
          timezone: 'Europe/Paris',
          status: 'PENDING',
        }, {
          onConflict: 'post_id'
        })
    }

    return NextResponse.json({ post })
  } catch (error) {
    console.error('Update post error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'ID requis' }, { status: 400 })
  }

  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  return NextResponse.json({ success: true })
}

async function publishPost(postId: string, userId: string) {
  const supabase = createRouteHandlerClient({ cookies })

  const { data: post } = await supabase
    .from('posts')
    .select(`
      *,
      social_accounts:account_id (access_token_encrypted),
      facebook_pages:facebook_account_id (access_token_encrypted),
      instagram_accounts:instagram_account_id (access_token_encrypted)
    `)
    .eq('id', postId)
    .eq('user_id', userId)
    .single()

  if (!post) return

  // Update status to publishing
  await supabase.from('posts').update({ status: 'PUBLISHING' }).eq('id', postId)

  try {
    const results: any = {}

    if (post.platform === 'FACEBOOK' || post.platform === 'BOTH') {
      const fbAccount = post.facebook_pages || post.social_accounts
      if (fbAccount?.access_token_encrypted) {
        const token = decrypt(fbAccount.access_token_encrypted)
        const result = await publishToFacebook(token, post.content, post.media)
        results.facebook = result
      }
    }

    if (post.platform === 'INSTAGRAM' || post.platform === 'BOTH') {
      const igAccount = post.instagram_accounts || post.social_accounts
      if (igAccount?.access_token_encrypted) {
        const token = decrypt(igAccount.access_token_encrypted)
        const result = await publishToInstagram(token, post.content, post.media)
        results.instagram = result
      }
    }

    const hasError = Object.values(results).some((r: any) => r.error)

    await supabase.from('posts').update({
      status: hasError ? 'FAILED' : 'PUBLISHED',
      published_at: hasError ? null : new Date().toISOString(),
      external_ids: results,
      error_message: hasError ? JSON.stringify(results) : null,
    }).eq('id', postId)

    // Update schedule
    await supabase.from('post_schedules').update({
      status: hasError ? 'FAILED' : 'COMPLETED',
    }).eq('post_id', postId)

  } catch (error) {
    await supabase.from('posts').update({
      status: 'FAILED',
      error_message: error instanceof Error ? error.message : 'Erreur inconnue',
    }).eq('id', postId)

    await supabase.from('post_schedules').update({
      status: 'FAILED',
      error_message: error instanceof Error ? error.message : 'Erreur inconnue',
    }).eq('post_id', postId)
  }
}