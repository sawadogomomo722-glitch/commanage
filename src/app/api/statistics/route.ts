import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const platform = searchParams.get('platform') as 'FACEBOOK' | 'INSTAGRAM' | 'ALL' | null
  const period = searchParams.get('period') || 'month'

  const now = new Date()
  let startDate: Date
  let groupBy: 'day' | 'week' | 'month'

  switch (period) {
    case 'week':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      groupBy = 'day'
      break
    case 'month':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      groupBy = 'day'
      break
    case 'quarter':
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
      groupBy = 'week'
      break
    case 'year':
      startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
      groupBy = 'month'
      break
    default:
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      groupBy = 'day'
  }

  switch (action) {
    case 'overview': {
      // Get user's accounts
      const { data: accounts } = await supabase
        .from('social_accounts')
        .select('id, platform, name, username, avatar_url')
        .eq('user_id', user.id)
        .eq('status', 'ACTIVE')

      if (!accounts || accounts.length === 0) {
        return NextResponse.json({
          summary: {
            totalPosts: 0,
            totalImpressions: 0,
            totalReach: 0,
            totalEngagement: 0,
            engagementRate: 0,
            followersChange: 0,
          },
          charts: { engagement: [], followers: [], posts: [] },
          topPosts: [],
          platformComparison: [],
        })
      }

      const accountIds = accounts.map(a => a.id)
      const platformFilter = platform && platform !== 'ALL' ? `AND platform = '${platform}'` : ''

      // Get aggregated stats
      const { data: stats } = await supabase.rpc('get_statistics_summary', {
        p_user_id: user.id,
        p_platform: platform || null,
        p_start_date: startDate.toISOString().split('T')[0],
        p_end_date: now.toISOString().split('T')[0],
      })

      // Get daily/weekly/monthly data for charts
      let dateFormat = 'YYYY-MM-DD'
      if (groupBy === 'week') dateFormat = 'YYYY-"W"WW'
      if (groupBy === 'month') dateFormat = 'YYYY-MM'

      const { data: timeSeries } = await supabase
        .from('social_statistics')
        .select('date, platform, posts_count, impressions, reach, engagement, likes, comments, shares, followers_gained, followers_lost')
        .in('account_id', accountIds)
        .gte('date', startDate.toISOString().split('T')[0])
        .lte('date', now.toISOString().split('T')[0])
        .order('date', { ascending: true })

      // Get top posts
      const { data: topPosts } = await supabase
        .from('posts')
        .select('id, platform, status, content, published_at, external_ids')
        .eq('user_id', user.id)
        .eq('status', 'PUBLISHED')
        .not('published_at', 'is', null)
        .gte('published_at', startDate.toISOString())
        .order('published_at', { ascending: false })
        .limit(10)

      // Platform comparison
      const platformStats = accounts.reduce((acc, account) => {
        const accountStats = timeSeries?.filter(s => s.platform === account.platform) || []
        const totalImpressions = accountStats.reduce((sum, s) => sum + (s.impressions || 0), 0)
        const totalReach = accountStats.reduce((sum, s) => sum + (s.reach || 0), 0)
        const totalEngagement = accountStats.reduce((sum, s) => sum + (s.engagement || 0), 0)
        const totalPosts = accountStats.reduce((sum, s) => sum + (s.posts_count || 0), 0)

        if (!acc[account.platform]) {
          acc[account.platform] = { impressions: 0, reach: 0, engagement: 0, posts: 0, accounts: 0 }
        }
        acc[account.platform].impressions += totalImpressions
        acc[account.platform].reach += totalReach
        acc[account.platform].engagement += totalEngagement
        acc[account.platform].posts += totalPosts
        acc[account.platform].accounts += 1

        return acc
      }, {} as Record<string, any>)

      const platformComparison = Object.entries(platformStats).map(([platform, data]) => ({
        platform,
        ...data,
        engagementRate: data.reach > 0 ? (data.engagement / data.reach) * 100 : 0,
      }))

      // Format time series for charts
      const chartData = formatTimeSeries(timeSeries || [], groupBy, startDate, now)

      return NextResponse.json({
        summary: stats?.[0] || {
          totalPosts: 0,
          totalImpressions: 0,
          totalReach: 0,
          totalEngagement: 0,
          engagementRate: 0,
          followersChange: 0,
        },
        charts: chartData,
        topPosts: topPosts || [],
        platformComparison,
      })
    }

    case 'posts-analysis': {
      const { data: posts } = await supabase
        .from('posts')
        .select('id, platform, status, content, published_at, created_at')
        .eq('user_id', user.id)
        .gte('created_at', startDate.toISOString())

      if (!posts) return NextResponse.json({ posts: [] })

      const analysis = {
        byStatus: posts.reduce((acc, p) => {
          acc[p.status] = (acc[p.status] || 0) + 1
          return acc
        }, {} as Record<string, number>),
        byPlatform: posts.reduce((acc, p) => {
          acc[p.platform] = (acc[p.platform] || 0) + 1
          return acc
        }, {} as Record<string, number>),
        byDayOfWeek: posts.reduce((acc, p) => {
          const day = new Date(p.created_at).getDay()
          acc[day] = (acc[day] || 0) + 1
          return acc
        }, {} as Record<number, number>),
        byHour: posts.reduce((acc, p) => {
          const hour = new Date(p.created_at).getHours()
          acc[hour] = (acc[hour] || 0) + 1
          return acc
        }, {} as Record<number, number>),
      }

      return NextResponse.json({ analysis })
    }

    case 'audience': {
      const { data: accounts } = await supabase
        .from('social_accounts')
        .select('id, platform, name, username, avatar_url')
        .eq('user_id', user.id)
        .eq('status', 'ACTIVE')

      if (!accounts || accounts.length === 0) {
        return NextResponse.json({ demographics: [], growth: [] })
      }

      const accountIds = accounts.map(a => a.id)

      const { data: growth } = await supabase
        .from('social_statistics')
        .select('date, platform, followers_gained, followers_lost')
        .in('account_id', accountIds)
        .gte('date', startDate.toISOString().split('T')[0])
        .order('date', { ascending: true })

      // Mock demographics (in production, fetch from Meta API)
      const demographics = [
        { age: '18-24', male: 12, female: 15 },
        { age: '25-34', male: 28, female: 30 },
        { age: '35-44', male: 18, female: 20 },
        { age: '45-54', male: 10, female: 12 },
        { age: '55+', male: 5, female: 6 },
      ]

      return NextResponse.json({ demographics, growth: growth || [] })
    }

    case 'export': {
      const format = searchParams.get('format') || 'json'
      const { data: stats } = await supabase
        .from('social_statistics')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', startDate.toISOString().split('T')[0])
        .lte('date', now.toISOString().split('T')[0])
        .order('date', { ascending: true })

      if (format === 'csv') {
        const headers = ['Date', 'Platform', 'Posts', 'Impressions', 'Reach', 'Engagement', 'Likes', 'Comments', 'Shares', 'Followers Gained', 'Followers Lost']
        const rows = (stats || []).map(s => [
          s.date, s.platform, s.posts_count, s.impressions, s.reach, s.engagement,
          s.likes, s.comments, s.shares, s.followers_gained, s.followers_lost
        ])
        const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
        return new NextResponse(csv, {
          headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="stats.csv"' }
        })
      }

      return NextResponse.json({ data: stats })
    }

    default:
      return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
  }
}

function formatTimeSeries(data: any[], groupBy: 'day' | 'week' | 'month', startDate: Date, endDate: Date) {
  const engagement: any[] = []
  const followers: any[] = []
  const posts: any[] = []

  const grouped: Record<string, { impressions: number; reach: number; engagement: number; followersGained: number; followersLost: number; posts: number }> = data.reduce((acc, item) => {
    let key = item.date
    if (groupBy === 'week') {
      const date = new Date(item.date)
      const weekStart = new Date(date)
      weekStart.setDate(date.getDate() - date.getDay() + 1)
      key = weekStart.toISOString().split('T')[0]
    } else if (groupBy === 'month') {
      key = item.date.substring(0, 7)
    }

    if (!acc[key]) {
      acc[key] = { impressions: 0, reach: 0, engagement: 0, followersGained: 0, followersLost: 0, posts: 0 }
    }
    acc[key].impressions += item.impressions || 0
    acc[key].reach += item.reach || 0
    acc[key].engagement += item.engagement || 0
    acc[key].followersGained += item.followers_gained || 0
    acc[key].followersLost += item.followers_lost || 0
    acc[key].posts += item.posts_count || 0
    return acc
  }, {} as Record<string, { impressions: number; reach: number; engagement: number; followersGained: number; followersLost: number; posts: number }>)

  ;(Object.entries(grouped) as [string, { impressions: number; reach: number; engagement: number; followersGained: number; followersLost: number; posts: number }][]).sort(([a], [b]) => a.localeCompare(b)).forEach(([date, values]) => {
    engagement.push({
      date,
      impressions: values.impressions,
      reach: values.reach,
      engagement: values.engagement,
      engagementRate: values.reach > 0 ? (values.engagement / values.reach) * 100 : 0,
    })
    followers.push({
      date,
      gained: values.followersGained,
      lost: values.followersLost,
      net: values.followersGained - values.followersLost,
    })
    posts.push({
      date,
      count: values.posts,
    })
  })

  return { engagement, followers, posts }
}