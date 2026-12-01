import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createAutomationSchema } from '@/lib/validators'
import { executeAutomation } from '@/lib/automations/executor'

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
        .from('automation_rules')
        .select('*', { count: 'exact' })
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      const status = searchParams.get('status')
      if (status) query = query.eq('status', status)

      const { data, error, count } = await query
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      return NextResponse.json({
        automations: data,
        pagination: { page, limit, total: count || 0, totalPages: Math.ceil((count || 0) / limit), hasMore: page * limit < (count || 0) },
      })
    }

    case 'detail': {
      const id = searchParams.get('id')
      if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 })

      const { data: automation, error } = await supabase
        .from('automation_rules')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single()

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      if (!automation) return NextResponse.json({ error: 'Automatisation non trouvée' }, { status: 404 })

      const { data: logs } = await supabase
        .from('automation_logs')
        .select('*')
        .eq('rule_id', id)
        .order('created_at', { ascending: false })
        .limit(50)

      return NextResponse.json({ automation, logs: logs || [] })
    }

    case 'logs': {
      const ruleId = searchParams.get('rule_id')
      let query = supabase
        .from('automation_logs')
        .select(`
          *,
          automation_rules:rule_id (name)
        `, { count: 'exact' })
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      if (ruleId) query = query.eq('rule_id', ruleId)

      const status = searchParams.get('status')
      if (status) query = query.eq('status', status)

      const { data, error, count } = await query
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      return NextResponse.json({
        logs: data,
        pagination: { page, limit, total: count || 0, totalPages: Math.ceil((count || 0) / limit), hasMore: page * limit < (count || 0) },
      })
    }

    case 'stats': {
      const { data, error } = await supabase
        .from('automation_rules')
        .select('status')
        .eq('user_id', user.id)

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      const totalRuns = await supabase
        .from('automation_logs')
        .select('status', { count: 'exact' })
        .eq('user_id', user.id)

      const stats = {
        total: data?.length || 0,
        active: data?.filter(a => a.status === 'ACTIVE').length || 0,
        paused: data?.filter(a => a.status === 'PAUSED').length || 0,
        error: data?.filter(a => a.status === 'ERROR').length || 0,
        totalRuns: totalRuns.count || 0,
        successfulRuns: totalRuns.count || 0, // Would need separate query
        failedRuns: 0,
      }

      return NextResponse.json({ stats })
    }

    case 'templates': {
      const templates = [
        {
          id: 'welcome-dm',
          name: 'Message de bienvenue automatique',
          description: 'Envoie un DM de bienvenue aux nouveaux abonnés Instagram',
          trigger: 'WEBHOOK',
          conditions: [],
          actions: [
            { type: 'SEND_MESSAGE', config: { template: 'welcome', platform: 'INSTAGRAM' } },
          ],
        },
        {
          id: 'auto-reply-comments',
          name: 'Réponse automatique aux commentaires',
          description: 'Répond automatiquement aux commentaires contenant des mots-clés',
          trigger: 'WEBHOOK',
          conditions: [
            { field: 'comment_text', operator: 'CONTAINS', value: 'prix' },
          ],
          actions: [
            { type: 'SEND_MESSAGE', config: { template: 'price-info', platform: 'FACEBOOK' } },
          ],
        },
        {
          id: 'daily-post',
          name: 'Publication quotidienne',
          description: 'Publie du contenu généré par IA chaque jour à 9h',
          trigger: 'SCHEDULE',
          schedule: '0 9 * * *',
          conditions: [],
          actions: [
            { type: 'CREATE_POST', config: { useAI: true, platform: 'BOTH' } },
            { type: 'SCHEDULE_POST', config: { time: '09:00' } },
          ],
        },
        {
          id: 'prospect-from-comment',
          name: 'Détection prospects dans commentaires',
          description: 'Crée un prospect quand quelqu\'un demande des infos en commentaire',
          trigger: 'WEBHOOK',
          conditions: [
            { field: 'comment_text', operator: 'CONTAINS', value: 'intéressé' },
          ],
          actions: [
            { type: 'ADD_PROSPECT', config: { source: 'FACEBOOK_COMMENT', priority: 'HIGH' } },
          ],
        },
        {
          id: 'weekly-report',
          name: 'Rapport hebdomadaire',
          description: 'Génère et envoie un rapport de performance chaque lundi',
          trigger: 'SCHEDULE',
          schedule: '0 9 * * 1',
          conditions: [],
          actions: [
            { type: 'GENERATE_REPORT', config: { period: 'week', format: 'pdf' } },
            { type: 'SEND_NOTIFICATION', config: { channel: 'email', template: 'weekly-report' } },
          ],
        },
      ]
      return NextResponse.json({ templates })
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

    // Check permissions
    const { data: profile } = await supabase
      .from('profiles')
      .select('permissions, limits')
      .eq('user_id', user.id)
      .single()

    if (!profile?.permissions?.can_create_automations) {
      return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
    }

    const currentAutomations = profile.limits?.automations || 0
    const maxAutomations = profile.permissions?.max_automations || 10

    if (currentAutomations >= maxAutomations) {
      return NextResponse.json({ error: 'Limite d\'automatisations atteinte' }, { status: 403 })
    }

    switch (action) {
      case 'create': {
        const validated = createAutomationSchema.parse(body)

        // Calculate next run if scheduled
        let nextRunAt = null
        if (validated.trigger === 'SCHEDULE' && validated.schedule) {
          // In production, use a cron parser to calculate next run
          nextRunAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        }

        const { data, error } = await supabase
          .from('automation_rules')
          .insert({
            user_id: user.id,
            ...validated,
            next_run_at: nextRunAt,
          })
          .select()
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })

        // Increment user's automation count
        await supabase.rpc('increment_user_limit', {
          p_user_id: user.id,
          p_field: 'automations',
        })

        return NextResponse.json({ automation: data })
      }

      case 'run': {
        const { ruleId } = body
        if (!ruleId) return NextResponse.json({ error: 'Rule ID requis' }, { status: 400 })

        const { data: rule } = await supabase
          .from('automation_rules')
          .select('*')
          .eq('id', ruleId)
          .eq('user_id', user.id)
          .single()

        if (!rule) return NextResponse.json({ error: 'Règle non trouvée' }, { status: 404 })

        // Execute automation
        const result = await executeAutomation(rule, user.id, 'MANUAL')

        return NextResponse.json({ result })
      }

      case 'duplicate': {
        const { ruleId } = body
        if (!ruleId) return NextResponse.json({ error: 'Rule ID requis' }, { status: 400 })

        const { data: rule } = await supabase
          .from('automation_rules')
          .select('*')
          .eq('id', ruleId)
          .eq('user_id', user.id)
          .single()

        if (!rule) return NextResponse.json({ error: 'Règle non trouvée' }, { status: 404 })

        const { data, error } = await supabase
          .from('automation_rules')
          .insert({
            user_id: user.id,
            name: `${rule.name} (Copie)`,
            description: rule.description,
            trigger: rule.trigger,
            schedule: rule.schedule,
            account_id: rule.account_id,
            conditions: rule.conditions,
            actions: rule.actions,
            status: 'PAUSED',
          })
          .select()
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })

        await supabase.rpc('increment_user_limit', {
          p_user_id: user.id,
          p_field: 'automations',
        })

        return NextResponse.json({ automation: data })
      }

      default:
        return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Automations API error:', error)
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

    // Recalculate next_run_at if schedule changed
    if (updates.schedule && updates.trigger === 'SCHEDULE') {
      updates.next_run_at = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    }

    const { data, error } = await supabase
      .from('automation_rules')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    if (!data) return NextResponse.json({ error: 'Automatisation non trouvée' }, { status: 404 })

    return NextResponse.json({ automation: data })
  } catch (error) {
    console.error('Update automation error:', error)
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
    .from('automation_rules')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  // Decrement user's automation count
  await supabase.rpc('decrement_user_limit', {
    p_user_id: user.id,
    p_field: 'automations',
  })

  return NextResponse.json({ success: true })
}