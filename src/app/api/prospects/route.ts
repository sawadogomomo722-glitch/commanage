import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createProspectSchema } from '@/lib/validators'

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

  switch (action) {
    case 'list': {
      let query = supabase
        .from('prospects')
        .select('*', { count: 'exact' })
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      const status = searchParams.get('status')
      const priority = searchParams.get('priority')
      const source = searchParams.get('source')
      const search = searchParams.get('search')
      const tags = searchParams.get('tags')

      if (status) query = query.eq('status', status)
      if (priority) query = query.eq('priority', priority)
      if (source) query = query.eq('source', source)
      if (tags) query = query.contains('tags', tags.split(','))
      if (search) {
        query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%,company.ilike.%${search}%,username.ilike.%${search}%`)
      }

      const { data, error, count } = await query
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      return NextResponse.json({
        prospects: data,
        pagination: { page, limit, total: count || 0, totalPages: Math.ceil((count || 0) / limit), hasMore: page * limit < (count || 0) },
      })
    }

    case 'detail': {
      const id = searchParams.get('id')
      if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 })

      const { data: prospect, error } = await supabase
        .from('prospects')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single()

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      if (!prospect) return NextResponse.json({ error: 'Prospect non trouvé' }, { status: 404 })

      const { data: interactions } = await supabase
        .from('prospect_interactions')
        .select('*')
        .eq('prospect_id', id)
        .order('created_at', { ascending: false })

      return NextResponse.json({ prospect, interactions: interactions || [] })
    }

    case 'stats': {
      const { data, error } = await supabase
        .from('prospects')
        .select('status, priority, source')
        .eq('user_id', user.id)

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      const stats = {
        total: data?.length || 0,
        new: data?.filter(p => p.status === 'NEW').length || 0,
        toContact: data?.filter(p => p.status === 'TO_CONTACT').length || 0,
        contacted: data?.filter(p => p.status === 'CONTACTED').length || 0,
        interested: data?.filter(p => p.status === 'INTERESTED').length || 0,
        client: data?.filter(p => p.status === 'CLIENT').length || 0,
        notInterested: data?.filter(p => p.status === 'NOT_INTERESTED').length || 0,
        byPriority: {
          urgent: data?.filter(p => p.priority === 'URGENT').length || 0,
          high: data?.filter(p => p.priority === 'HIGH').length || 0,
          medium: data?.filter(p => p.priority === 'MEDIUM').length || 0,
          low: data?.filter(p => p.priority === 'LOW').length || 0,
        },
        bySource: data?.reduce((acc, p) => {
          acc[p.source] = (acc[p.source] || 0) + 1
          return acc
        }, {} as Record<string, number>) || {},
      }

      return NextResponse.json({ stats })
    }

    case 'upcoming-followups': {
      const { data, error } = await supabase
        .from('prospects')
        .select('id, name, next_follow_up_at, status')
        .eq('user_id', user.id)
        .not('next_follow_up_at', 'is', null)
        .lte('next_follow_up_at', new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString())
        .order('next_follow_up_at', { ascending: true })
        .limit(20)

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ followups: data })
    }

    default:
      return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action } = body

    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    switch (action) {
      case 'create': {
        const validated = createProspectSchema.parse(body)

        const { data, error } = await supabase
          .from('prospects')
          .insert({
            user_id: user.id,
            ...validated,
          })
          .select()
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })
        return NextResponse.json({ prospect: data })
      }

      case 'add-interaction': {
        const { prospectId, type, content, metadata } = body
        if (!prospectId || !type || !content) {
          return NextResponse.json({ error: 'Données manquantes' }, { status: 400 })
        }

        const { data, error } = await supabase
          .from('prospect_interactions')
          .insert({
            prospect_id: prospectId,
            user_id: user.id,
            type,
            content,
            metadata: metadata || {},
          })
          .select()
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })

        // Update prospect last_contacted_at
        await supabase
          .from('prospects')
          .update({ last_contacted_at: new Date().toISOString() })
          .eq('id', prospectId)

        return NextResponse.json({ interaction: data })
      }

      case 'bulk-update': {
        const { ids, updates } = body
        if (!ids || !Array.isArray(ids) || ids.length === 0) {
          return NextResponse.json({ error: 'IDs requis' }, { status: 400 })
        }

        const { data, error } = await supabase
          .from('prospects')
          .update(updates)
          .in('id', ids)
          .eq('user_id', user.id)
          .select()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })
        return NextResponse.json({ prospects: data })
      }

      case 'import-from-group': {
        const { groupId, members } = body
        if (!groupId || !members || !Array.isArray(members)) {
          return NextResponse.json({ error: 'Données manquantes' }, { status: 400 })
        }

        const prospectsToInsert = members.map((member: any) => ({
          user_id: user.id,
          source: 'FACEBOOK_GROUP',
          source_id: groupId,
          source_url: `https://facebook.com/groups/${groupId}`,
          name: member.name,
          username: member.username,
          profile_url: member.profile_url,
          avatar_url: member.avatar_url,
          status: 'NEW',
          priority: 'MEDIUM',
          tags: ['group-import'],
          metadata: { groupId },
        }))

        const { data, error } = await supabase
          .from('prospects')
          .insert(prospectsToInsert)
          .select()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })
        return NextResponse.json({ prospects: data, count: data.length })
      }

      default:
        return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Prospects API error:', error)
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

    const { data, error } = await supabase
      .from('prospects')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    if (!data) return NextResponse.json({ error: 'Prospect non trouvé' }, { status: 404 })

    return NextResponse.json({ prospect: data })
  } catch (error) {
    console.error('Update prospect error:', error)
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
  const type = searchParams.get('type') || 'prospect'

  if (!id) {
    return NextResponse.json({ error: 'ID requis' }, { status: 400 })
  }

  let error
  if (type === 'interaction') {
    const result = await supabase
      .from('prospect_interactions')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)
    error = result.error
  } else {
    const result = await supabase
      .from('prospects')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)
    error = result.error
  }

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ success: true })
}