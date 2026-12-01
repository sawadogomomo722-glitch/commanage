// Supabase Admin Client - Service role operations
// Only use in server-side code (API routes, cron jobs, etc.)

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let cachedAdminClient: SupabaseClient | null = null

/** Returns a lazily initialized Supabase admin client so Next.js build-time module loading never fails if env vars are absent. */
export function createAdminClient(): SupabaseClient {
  if (!cachedAdminClient) {
    cachedAdminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    )
  }
  return cachedAdminClient
}

export const supabaseAdmin: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const client = createAdminClient()
    const value = Reflect.get(client, prop, client)
    return typeof value === 'function' ? value.bind(client) : value
  },
})

// Get user default permissions from owner settings
export async function getUserDefaultPermissions(): Promise<any> {
  const { data, error } = await supabaseAdmin
    .from('owner_settings')
    .select('default_permissions')
    .single()

  if (error || !data) {
    return {
      can_connect_facebook: true,
      can_connect_instagram: true,
      can_create_posts: true,
      can_schedule_posts: true,
      can_publish_posts: true,
      can_use_ai_chat: true,
      can_search_groups: true,
      can_manage_prospects: true,
      can_view_comments: true,
      can_reply_comments: true,
      can_view_statistics: true,
      can_create_automations: true,
      can_manage_users: false,
      can_manage_settings: false,
      can_view_logs: false,
      can_export_data: true,
      max_facebook_accounts: 5,
      max_instagram_accounts: 5,
      max_scheduled_posts: 100,
      max_ai_requests_per_day: 200,
      max_automations: 10,
    }
  }

  return data.default_permissions
}

// Get user default limits from owner settings
export async function getUserDefaultLimits(): Promise<any> {
  const { data, error } = await supabaseAdmin
    .from('owner_settings')
    .select('default_limits')
    .single()

  if (error || !data) {
    return {
      facebook_accounts: 0,
      instagram_accounts: 0,
      scheduled_posts: 0,
      ai_requests_today: 0,
      ai_requests_reset_at: new Date().toISOString(),
      automations: 0,
    }
  }

  return data.default_limits
}

// Create user profile (used by auth trigger or admin)
export async function createUserProfile(
  userId: string,
  email: string,
  options: {
    fullName?: string
    avatarUrl?: string
    role?: string
    isOwner?: boolean
    permissions?: any
    limits?: any
  } = {}
) {
  const defaultPermissions = await getUserDefaultPermissions()
  const defaultLimits = await getUserDefaultLimits()

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .insert({
      user_id: userId,
      email,
      full_name: options.fullName,
      avatar_url: options.avatarUrl,
      role: options.role || (options.isOwner ? 'OWNER' : 'PENDING'),
      status: options.role || (options.isOwner ? 'OWNER' : 'PENDING'),
      is_owner: options.isOwner || false,
      permissions: options.permissions || (options.isOwner ? {
        ...defaultPermissions,
        can_manage_users: true,
        can_manage_settings: true,
        can_view_logs: true,
        max_facebook_accounts: 20,
        max_instagram_accounts: 20,
        max_scheduled_posts: 500,
        max_ai_requests_per_day: 1000,
        max_automations: 50,
      } : defaultPermissions),
      limits: options.limits || defaultLimits,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

// Update user role and status
export async function updateUserRole(
  userId: string,
  role: string,
  actorId: string,
  reason?: string
) {
  const updates: any = {
    role,
    status: role,
  }

  if (role === 'USER' || role === 'ADMIN') {
    updates.approved_by = actorId
    updates.approved_at = new Date().toISOString()
  } else if (role === 'REJECTED') {
    updates.rejected_by = actorId
    updates.rejected_at = new Date().toISOString()
    updates.rejection_reason = reason
  } else if (role === 'SUSPENDED') {
    updates.suspended_by = actorId
    updates.suspended_at = new Date().toISOString()
    updates.suspension_reason = reason
  }

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error

  // Log activity
  await supabaseAdmin.from('activity_logs').insert({
    user_id: userId,
    actor_id: actorId,
    action: `USER_${role.toUpperCase()}`,
    resource_type: 'profile',
    resource_id: userId,
    metadata: { reason, previousRole: role },
  })

  return data
}

// Update user permissions
export async function updateUserPermissions(
  userId: string,
  permissions: any,
  limits?: any
) {
  const updates: any = { permissions }
  if (limits) updates.limits = limits

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}

// Increment user limit counter
export async function incrementUserLimit(
  userId: string,
  field: string
) {
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('limits')
    .eq('id', userId)
    .single()

  if (!profile) return

  const newLimits = { ...profile.limits }
  newLimits[field] = (newLimits[field] || 0) + 1

  await supabaseAdmin
    .from('profiles')
    .update({ limits: newLimits })
    .eq('id', userId)
}

// Decrement user limit counter
export async function decrementUserLimit(
  userId: string,
  field: string
) {
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('limits')
    .eq('id', userId)
    .single()

  if (!profile) return

  const newLimits = { ...profile.limits }
  newLimits[field] = Math.max(0, (newLimits[field] || 0) - 1)

  await supabaseAdmin
    .from('profiles')
    .update({ limits: newLimits })
    .eq('id', userId)
}

// Check and reset AI quota
export async function checkAndResetAIQuota(userId: string): Promise<{ allowed: boolean; remaining: number; resetAt: string }> {
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('limits, permissions')
    .eq('id', userId)
    .single()

  if (!profile) {
    return { allowed: false, remaining: 0, resetAt: new Date().toISOString() }
  }

  const limits = profile.limits
  const maxRequests = profile.permissions?.max_ai_requests_per_day || 200
  const currentRequests = limits.ai_requests_today || 0
  const resetAt = limits.ai_requests_reset_at ? new Date(limits.ai_requests_reset_at) : new Date(Date.now() + 24 * 60 * 60 * 1000)

  // Check if reset needed
  if (resetAt <= new Date()) {
    await supabaseAdmin
      .from('profiles')
      .update({
        limits: {
          ...limits,
          ai_requests_today: 0,
          ai_requests_reset_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        },
      })
      .eq('id', userId)

    return { allowed: true, remaining: maxRequests, resetAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() }
  }

  const remaining = Math.max(0, maxRequests - currentRequests)
  return { allowed: remaining > 0, remaining, resetAt: resetAt.toISOString() }
}

// Increment AI quota
export async function incrementAIQuota(userId: string): Promise<void> {
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('limits')
    .eq('id', userId)
    .single()

  if (!profile) return

  const newLimits = { ...profile.limits }
  newLimits.ai_requests_today = (newLimits.ai_requests_today || 0) + 1

  await supabaseAdmin
    .from('profiles')
    .update({ limits: newLimits })
    .eq('id', userId)
}

// Log activity
export async function logActivity(data: {
  userId: string
  actorId?: string
  action: string
  resourceType: string
  resourceId?: string
  metadata?: Record<string, any>
  ipAddress?: string
  userAgent?: string
}) {
  await supabaseAdmin.from('activity_logs').insert({
    user_id: data.userId,
    actor_id: data.actorId,
    action: data.action,
    resource_type: data.resourceType,
    resource_id: data.resourceId,
    metadata: data.metadata || {},
    ip_address: data.ipAddress,
    user_agent: data.userAgent,
  })
}

// Get user with profile
export async function getUserWithProfile(userId: string) {
  const { data: user } = await supabaseAdmin.auth.admin.getUserById(userId)
  if (!user.user) return null

  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  return { user: user.user, profile }
}

// Delete user completely
export async function deleteUserCompletely(userId: string) {
  // Delete from auth
  await supabaseAdmin.auth.admin.deleteUser(userId)

  // Profile and related data will cascade delete due to foreign keys
  // But we can also manually clean up if needed
  await supabaseAdmin.from('profiles').delete().eq('id', userId)
}

// Get system stats
export async function getSystemStats() {
  const [
    { count: totalUsers },
    { count: activeUsers },
    { count: totalPosts },
    { count: totalProspects },
    { count: totalAutomations },
    { count: totalGroups },
  ] = await Promise.all([
    supabaseAdmin.from('profiles').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('profiles').select('*', { count: 'exact', head: true }).in('status', ['USER', 'ADMIN', 'OWNER']),
    supabaseAdmin.from('posts').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('prospects').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('automation_rules').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('groups').select('*', { count: 'exact', head: true }),
  ])

  return {
    totalUsers: totalUsers || 0,
    activeUsers: activeUsers || 0,
    totalPosts: totalPosts || 0,
    totalProspects: totalProspects || 0,
    totalAutomations: totalAutomations || 0,
    totalGroups: totalGroups || 0,
  }
}

// Cleanup functions
export async function cleanupOldData() {
  await supabaseAdmin.rpc('cleanup_old_automation_logs', { days_to_keep: 90 })
  await supabaseAdmin.rpc('cleanup_old_activity_logs', { days_to_keep: 365 })
  await supabaseAdmin.rpc('cleanup_old_chat_messages', { days_to_keep: 180 })
}