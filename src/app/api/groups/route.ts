import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createGroupSchema, groupSearchSchema } from '@/lib/validators'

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
    case 'saved': {
      let query = supabase
        .from('groups')
        .select('*', { count: 'exact' })
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      const status = searchParams.get('status')
      const category = searchParams.get('category')
      const search = searchParams.get('search')

      if (status) query = query.eq('status', status)
      if (category) query = query.eq('category', category)
      if (search) {
        query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,keywords.cs.{${search}}`)
      }

      const { data, error, count } = await query
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      return NextResponse.json({
        groups: data,
        pagination: { page, limit, total: count || 0, totalPages: Math.ceil((count || 0) / limit), hasMore: page * limit < (count || 0) },
      })
    }

    case 'opportunities': {
      let query = supabase
        .from('group_opportunities')
        .select(`
          *,
          groups (id, name, url, category)
        `, { count: 'exact' })
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      const status = searchParams.get('status')
      const type = searchParams.get('type')
      if (status) query = query.eq('status', status)
      if (type) query = query.eq('type', type)

      const { data, error, count } = await query
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      return NextResponse.json({
        opportunities: data,
        pagination: { page, limit, total: count || 0, totalPages: Math.ceil((count || 0) / limit), hasMore: page * limit < (count || 0) },
      })
    }

    case 'search-history': {
      const { data, error } = await supabase
        .from('group_searches')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ searches: data })
    }

    case 'stats': {
      const { data, error } = await supabase
        .from('groups')
        .select('status, category')
        .eq('user_id', user.id)

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      const stats = {
        total: data?.length || 0,
        active: data?.filter(g => g.status === 'ACTIVE').length || 0,
        archived: data?.filter(g => g.status === 'ARCHIVED').length || 0,
        byCategory: data?.reduce((acc, g) => {
          acc[g.category] = (acc[g.category] || 0) + 1
          return acc
        }, {} as Record<string, number>) || {},
      }

      return NextResponse.json({ stats })
    }

    default:
      const id = searchParams.get('id')
      if (id) {
        const { data, error } = await supabase
          .from('groups')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id)
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })
        if (!data) return NextResponse.json({ error: 'Groupe non trouvé' }, { status: 404 })

        return NextResponse.json({ group: data })
      }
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
        const validated = createGroupSchema.parse(body)

        const { data, error } = await supabase
          .from('groups')
          .insert({
            user_id: user.id,
            ...validated,
          })
          .select()
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })
        return NextResponse.json({ group: data })
      }

      case 'search': {
        const validated = groupSearchSchema.parse(body)

        // Check permissions
        const { data: profile } = await supabase
          .from('profiles')
          .select('permissions')
          .eq('user_id', user.id)
          .single()

        if (!profile?.permissions?.can_search_groups) {
          return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
        }

        // Save search record
        const { data: searchRecord } = await supabase
          .from('group_searches')
          .insert({
            user_id: user.id,
            query: validated.query,
            filters: validated.filters,
            status: 'PENDING',
          })
          .select()
          .single()

        // Simulate search (in production, this would call Meta API or use a search service)
        // For now, return mock results
        const mockResults = [
          {
            name: `Groupe ${validated.query} 1`,
            url: 'https://facebook.com/groups/example1',
            member_count: 5000,
            is_private: true,
            description: `Groupe actif sur ${validated.query}`,
            relevance_score: 0.92,
          },
          {
            name: `Communauté ${validated.query} 2`,
            url: 'https://facebook.com/groups/example2',
            member_count: 12000,
            is_private: false,
            description: `Grande communauté ${validated.query}`,
            relevance_score: 0.87,
          },
          {
            name: `${validated.query} Experts`,
            url: 'https://facebook.com/groups/example3',
            member_count: 3500,
            is_private: true,
            description: `Experts en ${validated.query}`,
            relevance_score: 0.95,
          },
        ]

        // Update search with results
        await supabase
          .from('group_searches')
          .update({
            results: mockResults,
            status: 'COMPLETED',
          })
          .eq('id', searchRecord.id)

        return NextResponse.json({ results: mockResults, searchId: searchRecord.id })
      }

      case 'save-from-search': {
        const { searchId, groupData } = body
        if (!searchId || !groupData) {
          return NextResponse.json({ error: 'Données manquantes' }, { status: 400 })
        }

        const { data, error } = await supabase
          .from('groups')
          .insert({
            user_id: user.id,
            name: groupData.name,
            url: groupData.url,
            category: groupData.category || 'OTHER',
            description: groupData.description,
            member_count: groupData.member_count,
            is_private: groupData.is_private,
            relevance_score: groupData.relevance_score,
            status: 'ACTIVE',
          })
          .select()
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })
        return NextResponse.json({ group: data })
      }

      case 'analyze': {
        const { groupId } = body
        if (!groupId) return NextResponse.json({ error: 'Group ID requis' }, { status: 400 })

        // Get group
        const { data: group } = await supabase
          .from('groups')
          .select('*')
          .eq('id', groupId)
          .eq('user_id', user.id)
          .single()

        if (!group) return NextResponse.json({ error: 'Groupe non trouvé' }, { status: 404 })

        // Simulate AI analysis - in production, call AI to analyze group content
        const opportunities = [
          {
            group_id: groupId,
            user_id: user.id,
            type: 'POST',
            title: 'Opportunité de publication',
            description: `Le groupe "${group.name}" a une forte activité sur vos sujets`,
            score: 0.85,
            status: 'NEW',
          },
          {
            group_id: groupId,
            user_id: user.id,
            type: 'MEMBER',
            title: 'Prospects potentiels',
            description: 'Plusieurs membres correspondent à votre cible',
            score: 0.78,
            status: 'NEW',
          },
        ]

        const { data, error } = await supabase
          .from('group_opportunities')
          .insert(opportunities)
          .select()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })

        // Update last analyzed
        await supabase
          .from('groups')
          .update({ last_analyzed_at: new Date().toISOString() })
          .eq('id', groupId)

        return NextResponse.json({ opportunities: data })
      }

      default:
        return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Groups API error:', error)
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
      .from('groups')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    if (!data) return NextResponse.json({ error: 'Groupe non trouvé' }, { status: 404 })

    return NextResponse.json({ group: data })
  } catch (error) {
    console.error('Update group error:', error)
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
  const type = searchParams.get('type') || 'group'

  if (!id) {
    return NextResponse.json({ error: 'ID requis' }, { status: 400 })
  }

  let error
  if (type === 'opportunity') {
    const result = await supabase
      .from('group_opportunities')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)
    error = result.error
  } else {
    const result = await supabase
      .from('groups')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)
    error = result.error
  }

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ success: true })
}