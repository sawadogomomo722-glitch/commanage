import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  switch (action) {
    case 'month': {
      const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString())
      const month = parseInt(searchParams.get('month') || (new Date().getMonth() + 1).toString())
      const platform = searchParams.get('platform')
      const status = searchParams.get('status')

      const startDate = new Date(year, month - 1, 1)
      const endDate = new Date(year, month, 0, 23, 59, 59)

      let query = supabase
        .from('post_schedules')
        .select(`
          *,
          posts (
            id,
            platform,
            status,
            content,
            media,
            facebook_account_id,
            instagram_account_id
          )
        `)
        .eq('user_id', user.id)
        .gte('scheduled_at', startDate.toISOString())
        .lte('scheduled_at', endDate.toISOString())
        .order('scheduled_at', { ascending: true })

      const { data, error } = await query
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      // Group by day
      const byDay: Record<string, any[]> = {}
      data?.forEach(schedule => {
        const day = schedule.scheduled_at.split('T')[0]
        if (!byDay[day]) byDay[day] = []
        byDay[day].push(schedule)
      })

      return NextResponse.json({ schedules: data, byDay })
    }

    case 'week': {
      const date = searchParams.get('date') || new Date().toISOString()
      const startOfWeek = new Date(date)
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1) // Monday
      startOfWeek.setHours(0, 0, 0, 0)

      const endOfWeek = new Date(startOfWeek)
      endOfWeek.setDate(endOfWeek.getDate() + 6)
      endOfWeek.setHours(23, 59, 59, 999)

      let query = supabase
        .from('post_schedules')
        .select(`
          *,
          posts (
            id,
            platform,
            status,
            content,
            media
          )
        `)
        .eq('user_id', user.id)
        .gte('scheduled_at', startOfWeek.toISOString())
        .lte('scheduled_at', endOfWeek.toISOString())
        .order('scheduled_at', { ascending: true })

      const { data, error } = await query
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      // Group by day
      const byDay: Record<string, any[]> = {}
      for (let i = 0; i < 7; i++) {
        const day = new Date(startOfWeek)
        day.setDate(day.getDate() + i)
        const key = day.toISOString().split('T')[0]
        byDay[key] = data?.filter(s => s.scheduled_at.startsWith(key)) || []
      }

      return NextResponse.json({ schedules: data, byDay, weekStart: startOfWeek.toISOString() })
    }

    case 'day': {
      const date = searchParams.get('date') || new Date().toISOString()
      const dayStart = new Date(date)
      dayStart.setHours(0, 0, 0, 0)
      const dayEnd = new Date(date)
      dayEnd.setHours(23, 59, 59, 999)

      let query = supabase
        .from('post_schedules')
        .select(`
          *,
          posts (
            id,
            platform,
            status,
            content,
            media,
            facebook_account_id,
            instagram_account_id
          )
        `)
        .eq('user_id', user.id)
        .gte('scheduled_at', dayStart.toISOString())
        .lte('scheduled_at', dayEnd.toISOString())
        .order('scheduled_at', { ascending: true })

      const { data, error } = await query
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      return NextResponse.json({ schedules: data, date: dayStart.toISOString() })
    }

    case 'upcoming': {
      const limit = parseInt(searchParams.get('limit') || '10')
      const { data, error } = await supabase
        .from('post_schedules')
        .select(`
          *,
          posts (
            id,
            platform,
            status,
            content,
            media
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'PENDING')
        .gte('scheduled_at', new Date().toISOString())
        .order('scheduled_at', { ascending: true })
        .limit(limit)

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ schedules: data })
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
      case 'reschedule': {
        const { scheduleId, newDate } = body
        if (!scheduleId || !newDate) {
          return NextResponse.json({ error: 'Données manquantes' }, { status: 400 })
        }

        const { data, error } = await supabase
          .from('post_schedules')
          .update({
            scheduled_at: newDate,
            status: 'PENDING',
            attempts: 0,
            error_message: null,
          })
          .eq('id', scheduleId)
          .eq('user_id', user.id)
          .select()
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })

        // Also update post
        await supabase
          .from('posts')
          .update({ scheduled_at: newDate, status: 'SCHEDULED' })
          .eq('id', data.post_id)

        return NextResponse.json({ schedule: data })
      }

      case 'cancel': {
        const { scheduleId } = body
        if (!scheduleId) {
          return NextResponse.json({ error: 'Schedule ID requis' }, { status: 400 })
        }

        const { data: schedule } = await supabase
          .from('post_schedules')
          .select('post_id')
          .eq('id', scheduleId)
          .eq('user_id', user.id)
          .single()

        if (!schedule) return NextResponse.json({ error: 'Planification non trouvée' }, { status: 404 })

        await supabase
          .from('post_schedules')
          .update({ status: 'CANCELLED' })
          .eq('id', scheduleId)

        await supabase
          .from('posts')
          .update({ status: 'DRAFT', scheduled_at: null })
          .eq('id', schedule.post_id)

        return NextResponse.json({ success: true })
      }

      case 'publish-now': {
        const { scheduleId } = body
        if (!scheduleId) {
          return NextResponse.json({ error: 'Schedule ID requis' }, { status: 400 })
        }

        const { data: schedule } = await supabase
          .from('post_schedules')
          .select('post_id')
          .eq('id', scheduleId)
          .eq('user_id', user.id)
          .single()

        if (!schedule) return NextResponse.json({ error: 'Planification non trouvée' }, { status: 404 })

        // Trigger immediate publish (async)
        // In production, this would call a queue or background job
        await supabase
          .from('post_schedules')
          .update({ status: 'PROCESSING' })
          .eq('id', scheduleId)

        await supabase
          .from('posts')
          .update({ status: 'PUBLISHING' })
          .eq('id', schedule.post_id)

        // The actual publishing would happen via cron job or queue
        return NextResponse.json({ success: true, message: 'Publication en cours...' })
      }

      default:
        return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
    }
  } catch (error) {
    console.error('Calendar API error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}