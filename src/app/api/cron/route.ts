import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { decrypt } from '@/lib/crypto'
import { publishToFacebook, publishToInstagram } from '@/lib/meta/publish'
import { executeAutomation } from '@/lib/automations/executor'
import { checkAIQuota } from '@/lib/auth'

// Supabase service role client
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Verify cron secret
function verifyCronAuth(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  if (!cronSecret) {
    console.warn('CRON_SECRET not configured')
    return false
  }

  return authHeader === `Bearer ${cronSecret}`
}

export async function GET(request: NextRequest) {
  if (!verifyCronAuth(request)) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const task = searchParams.get('task')

  try {
    switch (task) {
      case 'publish-scheduled': {
        await publishScheduledPosts()
        return NextResponse.json({ success: true, task: 'publish-scheduled' })
      }

      case 'run-automations': {
        await runScheduledAutomations()
        return NextResponse.json({ success: true, task: 'run-automations' })
      }

      case 'reset-ai-quotas': {
        await resetAIQuotas()
        return NextResponse.json({ success: true, task: 'reset-ai-quotas' })
      }

      case 'check-tokens': {
        await checkTokenExpiry()
        return NextResponse.json({ success: true, task: 'check-tokens' })
      }

      case 'sync-statistics': {
        await syncStatistics()
        return NextResponse.json({ success: true, task: 'sync-statistics' })
      }

      case 'cleanup': {
        await cleanupOldData()
        return NextResponse.json({ success: true, task: 'cleanup' })
      }

      case 'all': {
        await Promise.all([
          publishScheduledPosts(),
          runScheduledAutomations(),
          resetAIQuotas(),
          checkTokenExpiry(),
        ])
        return NextResponse.json({ success: true, task: 'all' })
      }

      default:
        return NextResponse.json({ error: 'Tâche non reconnue' }, { status: 400 })
    }
  } catch (error) {
    console.error('Cron error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  return GET(request)
}

// Publish scheduled posts that are due
async function publishScheduledPosts() {
  const now = new Date().toISOString()

  // Get pending schedules
  const { data: schedules, error } = await supabaseAdmin
    .from('post_schedules')
    .select(`
      *,
      posts (
        id,
        platform,
        content,
        media,
        facebook_account_id,
        instagram_account_id,
        user_id
      )
    `)
    .eq('status', 'PENDING')
    .lte('scheduled_at', now)
    .limit(50)

  if (error) throw error
  if (!schedules || schedules.length === 0) return

  console.log(`Publishing ${schedules.length} scheduled posts`)

  for (const schedule of schedules) {
    const post = schedule.posts
    if (!post) continue

    try {
      // Mark as processing
      await supabaseAdmin
        .from('post_schedules')
        .update({ status: 'PROCESSING', last_attempt_at: new Date().toISOString() })
        .eq('id', schedule.id)

      await supabaseAdmin
        .from('posts')
        .update({ status: 'PUBLISHING' })
        .eq('id', post.id)

      const results: any = {}
      let hasError = false

      // Publish to Facebook
      if ((post.platform === 'FACEBOOK' || post.platform === 'BOTH') && post.facebook_account_id) {
        const { data: fbPage } = await supabaseAdmin
          .from('facebook_pages')
          .select('access_token_encrypted')
          .eq('id', post.facebook_account_id)
          .single()

        if (fbPage?.access_token_encrypted) {
          const token = decrypt(fbPage.access_token_encrypted)
          const result = await publishToFacebook(token, post.content, post.media)
          results.facebook = result
          if (result.error) hasError = true
        }
      }

      // Publish to Instagram
      if ((post.platform === 'INSTAGRAM' || post.platform === 'BOTH') && post.instagram_account_id) {
        const { data: igAccount } = await supabaseAdmin
          .from('instagram_accounts')
          .select('access_token_encrypted')
          .eq('id', post.instagram_account_id)
          .single()

        if (igAccount?.access_token_encrypted) {
          const token = decrypt(igAccount.access_token_encrypted)
          const result = await publishToInstagram(token, post.content, post.media)
          results.instagram = result
          if (result.error) hasError = true
        }
      }

      // Update status
      const finalStatus = hasError ? 'FAILED' : 'PUBLISHED'
      const publishedAt = hasError ? null : new Date().toISOString()

      await supabaseAdmin
        .from('posts')
        .update({
          status: finalStatus,
          published_at: publishedAt,
          external_ids: results,
          error_message: hasError ? JSON.stringify(results) : null,
        })
        .eq('id', post.id)

      await supabaseAdmin
        .from('post_schedules')
        .update({
          status: hasError ? 'FAILED' : 'COMPLETED',
          attempts: schedule.attempts + 1,
          last_attempt_at: new Date().toISOString(),
          error_message: hasError ? JSON.stringify(results) : null,
        })
        .eq('id', schedule.id)

      // Log activity
      await supabaseAdmin.from('activity_logs').insert({
        user_id: post.user_id,
        actor_id: post.user_id,
        action: hasError ? 'POST_PUBLISH_FAILED' : 'POST_PUBLISHED',
        resource_type: 'post',
        resource_id: post.id,
        metadata: { platform: post.platform, results },
      })

    } catch (error) {
      console.error(`Failed to publish post ${post.id}:`, error)

      await supabaseAdmin
        .from('posts')
        .update({
          status: 'FAILED',
          error_message: error instanceof Error ? error.message : 'Erreur inconnue',
        })
        .eq('id', post.id)

      await supabaseAdmin
        .from('post_schedules')
        .update({
          status: 'FAILED',
          attempts: schedule.attempts + 1,
          last_attempt_at: new Date().toISOString(),
          error_message: error instanceof Error ? error.message : 'Erreur inconnue',
        })
        .eq('id', schedule.id)
    }
  }
}

// Run scheduled automations
async function runScheduledAutomations() {
  const now = new Date().toISOString()

  const { data: automations, error } = await supabaseAdmin
    .from('automation_rules')
    .select('*')
    .eq('status', 'ACTIVE')
    .eq('trigger', 'SCHEDULE')
    .lte('next_run_at', now)
    .limit(20)

  if (error) throw error
  if (!automations || automations.length === 0) return

  console.log(`Running ${automations.length} scheduled automations`)

  for (const automation of automations) {
    try {
      await executeAutomation(automation, automation.user_id, 'SCHEDULE')

      // Calculate next run (simplified - in production use cron parser)
      const nextRun = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

      await supabaseAdmin
        .from('automation_rules')
        .update({
          last_run_at: new Date().toISOString(),
          next_run_at: nextRun,
          run_count: automation.run_count + 1,
        })
        .eq('id', automation.id)

    } catch (error) {
      console.error(`Automation ${automation.id} failed:`, error)

      await supabaseAdmin
        .from('automation_rules')
        .update({
          last_run_at: new Date().toISOString(),
          error_count: automation.error_count + 1,
          last_error: error instanceof Error ? error.message : 'Erreur inconnue',
          status: automation.error_count >= 3 ? 'ERROR' : 'ACTIVE',
        })
        .eq('id', automation.id)
    }
  }
}

// Reset AI quotas
async function resetAIQuotas() {
  const { error } = await supabaseAdmin.rpc('reset_ai_quotas')
  if (error) throw error
  console.log('AI quotas reset')
}

// Check token expiry
async function checkTokenExpiry() {
  const { error } = await supabaseAdmin.rpc('check_token_expiry')
  if (error) throw error
  console.log('Token expiry check completed')
}

// Sync statistics from Meta APIs
async function syncStatistics() {
  // This would fetch insights from Facebook/Instagram APIs
  // and store them in social_statistics table
  console.log('Statistics sync - implement Meta API calls')
}

// Cleanup old data
async function cleanupOldData() {
  await supabaseAdmin.rpc('cleanup_old_automation_logs', { days_to_keep: 90 })
  await supabaseAdmin.rpc('cleanup_old_activity_logs', { days_to_keep: 365 })
  await supabaseAdmin.rpc('cleanup_old_chat_messages', { days_to_keep: 180 })
  console.log('Cleanup completed')
}