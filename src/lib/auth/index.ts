import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { encrypt, decrypt, hashToken } from '@/lib/crypto'
import {
  UserRole,
  DEFAULT_PERMISSIONS,
  OWNER_PERMISSIONS,
  ADMIN_DEFAULT_PERMISSIONS,
  USER_DEFAULT_PERMISSIONS,
  ROLE_HIERARCHY,
  ERROR_CODES
} from '@/lib/constants'
import type { Profile, AuthUser, UserPermissions, UserLimits } from '@/types'

// =============================================================================
// OWNER MANAGEMENT
// =============================================================================

let cachedOwnerId: string | null = null
let cachedOwnerEmail: string | null = null

export async function getOwnerId(): Promise<string | null> {
  if (cachedOwnerId) return cachedOwnerId

  // First check environment variable
  const ownerEmail = process.env.OWNER_EMAIL
  const ownerIdEnv = process.env.OWNER_ID

  if (ownerIdEnv) {
    cachedOwnerId = ownerIdEnv
    return cachedOwnerId
  }

  if (ownerEmail) {
    cachedOwnerEmail = ownerEmail
    const admin = createAdminClient()
    const { data: users } = await admin.auth.admin.listUsers()
    const owner = users.users.find(u => u.email === ownerEmail)
    if (owner) {
      cachedOwnerId = owner.id
      return cachedOwnerId
    }
  }

  return null
}

export async function isOwner(userId: string): Promise<boolean> {
  const ownerId = await getOwnerId()
  return ownerId === userId
}

export async function getOwnerProfile(): Promise<Profile | null> {
  const ownerId = await getOwnerId()
  if (!ownerId) return null

  const admin = createAdminClient()
  const { data } = await admin
    .from('profiles')
    .select('*')
    .eq('user_id', ownerId)
    .single()

  return data
}

// =============================================================================
// PERMISSION CHECKING
// =============================================================================

export function hasPermission(
  userPermissions: UserPermissions,
  permission: keyof UserPermissions
): boolean {
  return userPermissions[permission] === true
}

export function hasAnyPermission(
  userPermissions: UserPermissions,
  permissions: (keyof UserPermissions)[]
): boolean {
  return permissions.some(p => userPermissions[p] === true)
}

export function hasAllPermissions(
  userPermissions: UserPermissions,
  permissions: (keyof UserPermissions)[]
): boolean {
  return permissions.every(p => userPermissions[p] === true)
}

export function getPermissionLevel(role: UserRole): number {
  return ROLE_HIERARCHY[role] || 0
}

export function canManageRole(actorRole: UserRole, targetRole: UserRole): boolean {
  return getPermissionLevel(actorRole) > getPermissionLevel(targetRole)
}

export function canAssignRole(actorRole: UserRole, targetRole: UserRole): boolean {
  // Owner can assign any role
  if (actorRole === 'OWNER') return true
  // Admin can assign USER and PENDING
  if (actorRole === 'ADMIN' && (targetRole === 'USER' || targetRole === 'PENDING')) return true
  return false
}

// =============================================================================
// PROFILE MANAGEMENT
// =============================================================================

export async function getProfile(userId: string): Promise<Profile | null> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error || !data) return null
  return data as Profile
}

export async function getProfileByEmail(email: string): Promise<Profile | null> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('profiles')
    .select('*')
    .eq('email', email)
    .single()

  if (error || !data) return null
  return data as Profile
}

export async function createProfile(
  userId: string,
  email: string,
  fullName: string | null,
  role: UserRole = 'PENDING'
): Promise<Profile | null> {
  const admin = createAdminClient()
  const isOwnerUser = await isOwner(userId)

  let permissions: UserPermissions
  let limits: UserLimits

  const permSource = isOwnerUser ? OWNER_PERMISSIONS : DEFAULT_PERMISSIONS

  permissions = {
    can_connect_facebook: permSource.canConnectFacebook,
    can_connect_instagram: permSource.canConnectInstagram,
    can_create_posts: permSource.canCreatePosts,
    can_schedule_posts: permSource.canSchedulePosts,
    can_publish_posts: permSource.canPublishPosts,
    can_use_ai_chat: permSource.canUseChat,
    can_search_groups: permSource.canSearchGroups,
    can_manage_prospects: permSource.canManageProspects,
    can_view_comments: permSource.canViewComments,
    can_reply_comments: permSource.canReplyComments,
    can_view_statistics: permSource.canViewStatistics,
    can_create_automations: permSource.canCreateAutomations,
    can_manage_users: permSource.canManageUsers,
    can_manage_settings: permSource.canManageSettings,
    can_view_logs: permSource.canViewLogs,
    can_export_data: permSource.canExportData,
    max_facebook_accounts: permSource.maxFacebookAccounts,
    max_instagram_accounts: permSource.maxInstagramAccounts,
    max_scheduled_posts: permSource.maxScheduledPosts,
    max_ai_requests_per_day: permSource.maxChatRequestsPerDay,
    max_automations: permSource.maxAutomations,
  }

  limits = {
    facebook_accounts: isOwnerUser ? permSource.maxFacebookAccounts : 0,
    instagram_accounts: isOwnerUser ? permSource.maxInstagramAccounts : 0,
    scheduled_posts: 0,
    ai_requests_today: 0,
    ai_requests_reset_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    automations: isOwnerUser ? permSource.maxAutomations : 0,
  }

  const { data, error } = await admin
    .from('profiles')
    .insert({
      user_id: userId,
      email,
      full_name: fullName,
      role,
      status: role,
      is_owner: isOwnerUser,
      permissions,
      limits,
    })
    .select()
    .single()

  if (error) {
    console.error('Create profile error:', error)
    return null
  }

  return data as Profile
}

export async function updateProfile(
  userId: string,
  updates: Partial<Profile>
): Promise<Profile | null> {
  const admin = createAdminClient()

  // Remove fields that shouldn't be updated directly
  const { id, user_id, created_at, is_owner, ...allowedUpdates } = updates as any

  const { data, error } = await admin
    .from('profiles')
    .update(allowedUpdates)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    console.error('Update profile error:', error)
    return null
  }

  return data as Profile
}

export async function updateUserRole(
  actorId: string,
  targetUserId: string,
  newRole: UserRole,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  const actorProfile = await getProfile(actorId)
  const targetProfile = await getProfile(targetUserId)

  if (!actorProfile || !targetProfile) {
    return { success: false, error: ERROR_CODES.NOT_FOUND }
  }

  // Check permissions
  if (!canManageRole(actorProfile.role, targetProfile.role)) {
    return { success: false, error: ERROR_CODES.FORBIDDEN }
  }

  if (!canAssignRole(actorProfile.role, newRole)) {
    return { success: false, error: ERROR_CODES.FORBIDDEN }
  }

  // Cannot change owner role
  if (targetProfile.is_owner) {
    return { success: false, error: 'Impossible de modifier le rôle du propriétaire' }
  }

  // Cannot self-assign higher role
  if (actorId === targetUserId && getPermissionLevel(newRole) > getPermissionLevel(actorProfile.role)) {
    return { success: false, error: 'Impossible de s\'attribuer un rôle supérieur' }
  }

  const admin = createAdminClient()

  const updates: Partial<Profile> = {
    role: newRole,
    status: newRole,
  }

  // Set permissions based on new role
  const convertPermissions = (source: typeof DEFAULT_PERMISSIONS): UserPermissions => ({
    can_connect_facebook: source.canConnectFacebook,
    can_connect_instagram: source.canConnectInstagram,
    can_create_posts: source.canCreatePosts,
    can_schedule_posts: source.canSchedulePosts,
    can_publish_posts: source.canPublishPosts,
    can_use_ai_chat: source.canUseChat,
    can_search_groups: source.canSearchGroups,
    can_manage_prospects: source.canManageProspects,
    can_view_comments: source.canViewComments,
    can_reply_comments: source.canReplyComments,
    can_view_statistics: source.canViewStatistics,
    can_create_automations: source.canCreateAutomations,
    can_manage_users: source.canManageUsers,
    can_manage_settings: source.canManageSettings,
    can_view_logs: source.canViewLogs,
    can_export_data: source.canExportData,
    max_facebook_accounts: source.maxFacebookAccounts,
    max_instagram_accounts: source.maxInstagramAccounts,
    max_scheduled_posts: source.maxScheduledPosts,
    max_ai_requests_per_day: source.maxChatRequestsPerDay,
    max_automations: source.maxAutomations,
  })

  switch (newRole) {
    case 'ADMIN':
      updates.permissions = convertPermissions(ADMIN_DEFAULT_PERMISSIONS)
      break
    case 'USER':
      updates.permissions = convertPermissions(USER_DEFAULT_PERMISSIONS)
      break
    case 'SUSPENDED':
      updates.suspended_by = actorId
      updates.suspended_at = new Date().toISOString()
      updates.suspension_reason = reason
      break
    case 'REJECTED':
      updates.rejected_by = actorId
      updates.rejected_at = new Date().toISOString()
      updates.rejection_reason = reason
      break
    case 'PENDING':
      updates.approved_by = null
      updates.approved_at = null
      break
  }

  if (newRole === 'USER' || newRole === 'ADMIN') {
    updates.approved_by = actorId
    updates.approved_at = new Date().toISOString()
  }

  const { error } = await admin
    .from('profiles')
    .update(updates)
    .eq('user_id', targetUserId)

  if (error) {
    console.error('Update user role error:', error)
    return { success: false, error: ERROR_CODES.DATABASE_ERROR }
  }

  // Log activity
  await logActivity({
    user_id: targetUserId,
    actor_id: actorId,
    action: 'ROLE_CHANGED',
    resource_type: 'profile',
    resource_id: targetUserId,
    metadata: { old_role: targetProfile.role, new_role: newRole, reason },
  })

  return { success: true }
}

export async function approveUser(
  actorId: string,
  targetUserId: string
): Promise<{ success: boolean; error?: string }> {
  return updateUserRole(actorId, targetUserId, 'USER', 'Approuvé par administrateur')
}

export async function rejectUser(
  actorId: string,
  targetUserId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  return updateUserRole(actorId, targetUserId, 'REJECTED', reason)
}

export async function suspendUser(
  actorId: string,
  targetUserId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  return updateUserRole(actorId, targetUserId, 'SUSPENDED', reason)
}

export async function reactivateUser(
  actorId: string,
  targetUserId: string
): Promise<{ success: boolean; error?: string }> {
  const targetProfile = await getProfile(targetUserId)
  if (!targetProfile) {
    return { success: false, error: ERROR_CODES.NOT_FOUND }
  }

  // Reactivate to previous role or USER
  const newRole = targetProfile.role === 'SUSPENDED' ? 'USER' : targetProfile.role
  return updateUserRole(actorId, targetUserId, newRole)
}

export async function deleteUser(
  actorId: string,
  targetUserId: string
): Promise<{ success: boolean; error?: string }> {
  const actorProfile = await getProfile(actorId)
  const targetProfile = await getProfile(targetUserId)

  if (!actorProfile || !targetProfile) {
    return { success: false, error: ERROR_CODES.NOT_FOUND }
  }

  // Only owner can delete users
  if (!actorProfile.is_owner) {
    return { success: false, error: ERROR_CODES.FORBIDDEN }
  }

  // Cannot delete owner
  if (targetProfile.is_owner) {
    return { success: false, error: 'Impossible de supprimer le propriétaire' }
  }

  const admin = createAdminClient()

  // Delete auth user (cascades to profile via trigger)
  const { error } = await admin.auth.admin.deleteUser(targetUserId)

  if (error) {
    console.error('Delete user error:', error)
    return { success: false, error: ERROR_CODES.DATABASE_ERROR }
  }

  await logActivity({
    user_id: targetUserId,
    actor_id: actorId,
    action: 'USER_DELETED',
    resource_type: 'profile',
    resource_id: targetUserId,
    metadata: { deleted_user_email: targetProfile.email },
  })

  return { success: true }
}

// =============================================================================
// PERMISSIONS MANAGEMENT
// =============================================================================

export async function updateUserPermissions(
  actorId: string,
  targetUserId: string,
  permissions: UserPermissions
): Promise<{ success: boolean; error?: string }> {
  const actorProfile = await getProfile(actorId)
  const targetProfile = await getProfile(targetUserId)

  if (!actorProfile || !targetProfile) {
    return { success: false, error: ERROR_CODES.NOT_FOUND }
  }

  // Only owner and admins can update permissions
  if (!actorProfile.is_owner && actorProfile.role !== 'ADMIN') {
    return { success: false, error: ERROR_CODES.FORBIDDEN }
  }

  // Cannot modify owner permissions
  if (targetProfile.is_owner) {
    return { success: false, error: 'Impossible de modifier les permissions du propriétaire' }
  }

  // Admins cannot grant permissions they don't have
  if (actorProfile.role === 'ADMIN' && !actorProfile.is_owner) {
    for (const [key, value] of Object.entries(permissions)) {
      if (value && !actorProfile.permissions[key as keyof UserPermissions]) {
        return {
          success: false,
          error: `Impossible d'accorder la permission ${key} que vous n'avez pas`
        }
      }
    }
  }

  const admin = createAdminClient()
  const { error } = await admin
    .from('profiles')
    .update({ permissions })
    .eq('user_id', targetUserId)

  if (error) {
    return { success: false, error: ERROR_CODES.DATABASE_ERROR }
  }

  await logActivity({
    user_id: targetUserId,
    actor_id: actorId,
    action: 'PERMISSIONS_UPDATED',
    resource_type: 'profile',
    resource_id: targetUserId,
    metadata: { permissions },
  })

  return { success: true }
}

export async function updateUserLimits(
  actorId: string,
  targetUserId: string,
  limits: Partial<UserLimits>
): Promise<{ success: boolean; error?: string }> {
  const actorProfile = await getProfile(actorId)
  const targetProfile = await getProfile(targetUserId)

  if (!actorProfile || !targetProfile) {
    return { success: false, error: ERROR_CODES.NOT_FOUND }
  }

  if (!actorProfile.is_owner) {
    return { success: false, error: ERROR_CODES.FORBIDDEN }
  }

  if (targetProfile.is_owner) {
    return { success: false, error: 'Impossible de modifier les limites du propriétaire' }
  }

  const admin = createAdminClient()
  const { error } = await admin
    .from('profiles')
    .update({ limits: { ...targetProfile.limits, ...limits } })
    .eq('user_id', targetUserId)

  if (error) {
    return { success: false, error: ERROR_CODES.DATABASE_ERROR }
  }

  return { success: true }
}

// =============================================================================
// INVITATIONS
// =============================================================================

export interface InvitationData {
  email: string
  role: UserRole
  permissions?: Partial<UserPermissions>
  invitedBy: string
  message?: string
}

export async function createInvitation(data: InvitationData): Promise<{ success: boolean; token?: string; error?: string }> {
  const actorProfile = await getProfile(data.invitedBy)
  if (!actorProfile || (!actorProfile.is_owner && actorProfile.role !== 'ADMIN')) {
    return { success: false, error: ERROR_CODES.FORBIDDEN }
  }

  // Check if user already exists
  const existingProfile = await getProfileByEmail(data.email)
  if (existingProfile) {
    return { success: false, error: 'Un utilisateur avec cet email existe déjà' }
  }

  // Check for existing pending invitation
  const admin = createAdminClient()
  const { data: existingInvite } = await admin
    .from('user_invitations')
    .select('id')
    .eq('email', data.email)
    .is('accepted_at', null)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (existingInvite) {
    return { success: false, error: 'Une invitation est déjà en cours pour cet email' }
  }

  const token = generateSecureToken(32)
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days

  const { error } = await admin
    .from('user_invitations')
    .insert({
      email: data.email,
      role: data.role,
      permissions: data.permissions || {},
      invited_by: data.invitedBy,
      token,
      expires_at: expiresAt,
    })

  if (error) {
    console.error('Create invitation error:', error)
    return { success: false, error: ERROR_CODES.DATABASE_ERROR }
  }

  // Send invitation email (async, don't wait)
  sendInvitationEmail(data.email, token, data.message).catch(console.error)

  await logActivity({
    user_id: data.invitedBy,
    actor_id: data.invitedBy,
    action: 'INVITATION_CREATED',
    resource_type: 'user_invitation',
    resource_id: data.email,
    metadata: { email: data.email, role: data.role },
  })

  return { success: true, token }
}

export async function acceptInvitation(token: string): Promise<{ success: boolean; error?: string; userId?: string }> {
  const admin = createAdminClient()

  const { data: invitation, error: inviteError } = await admin
    .from('user_invitations')
    .select('*')
    .eq('token', token)
    .is('accepted_at', null)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (inviteError || !invitation) {
    return { success: false, error: 'Invitation invalide ou expirée' }
  }

  // Check if registration is allowed
  const { data: settings } = await admin
    .from('owner_settings')
    .select('allow_registration, require_approval')
    .single()

  if (settings && !settings.allow_registration) {
    return { success: false, error: 'Les inscriptions sont actuellement fermées' }
  }

  // The actual user creation happens in the auth callback
  // This just marks the invitation as accepted
  const { error: updateError } = await admin
    .from('user_invitations')
    .update({ accepted_at: new Date().toISOString() })
    .eq('id', invitation.id)

  if (updateError) {
    return { success: false, error: ERROR_CODES.DATABASE_ERROR }
  }

  return { success: true }
}

export async function getInvitationByToken(token: string) {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('user_invitations')
    .select('*, invited_by_profile:profiles!invited_by(full_name, email)')
    .eq('token', token)
    .single()

  if (error || !data) return null
  return data
}

// =============================================================================
// SESSION & TOKEN MANAGEMENT
// =============================================================================

export async function revokeAllSessions(userId: string): Promise<boolean> {
  const admin = createAdminClient()
  // Note: revokeRefreshTokens may not be available in all Supabase versions
  // Using signOut with scope 'global' as alternative
  const { error } = await admin.auth.admin.signOut(userId, 'global')
  return !error
}

export async function revokeUserSession(userId: string, sessionId: string): Promise<boolean> {
  const admin = createAdminClient()
  // Note: Supabase doesn't directly support revoking specific sessions via admin API
  // This would require custom implementation or revoking all sessions
  return false
}

// =============================================================================
// ACTIVITY LOGGING
// =============================================================================

export interface LogActivityParams {
  user_id: string
  actor_id?: string
  action: string
  resource_type: string
  resource_id?: string
  metadata?: Record<string, unknown>
  ip_address?: string
  user_agent?: string
}

export async function logActivity(params: LogActivityParams): Promise<void> {
  try {
    const admin = createAdminClient()
    await admin.from('activity_logs').insert({
      user_id: params.user_id,
      actor_id: params.actor_id || params.user_id,
      action: params.action,
      resource_type: params.resource_type,
      resource_id: params.resource_id,
      metadata: params.metadata || {},
      ip_address: params.ip_address,
      user_agent: params.user_agent,
    })
  } catch (error) {
    // Don't throw - logging should never break the main flow
    console.error('Activity log error:', error)
  }
}

export async function getActivityLogs(
  userId: string,
  options: { limit?: number; offset?: number; action?: string } = {}
): Promise<any[]> {
  const admin = createAdminClient()
  let query = admin
    .from('activity_logs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (options.action) {
    query = query.eq('action', options.action)
  }
  if (options.limit) {
    query = query.limit(options.limit)
  }
  if (options.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 50) - 1)
  }

  const { data } = await query
  return data || []
}

// =============================================================================
// ENCRYPTION HELPERS FOR TOKENS
// =============================================================================

export function encryptToken(token: string): string {
  return encrypt(token)
}

export function decryptToken(encryptedToken: string): string {
  return decrypt(encryptedToken)
}

export function hashAccessToken(token: string): string {
  return hashToken(token)
}

// =============================================================================
// AI QUOTA MANAGEMENT
// =============================================================================

export async function checkAIQuota(userId: string): Promise<{ allowed: boolean; remaining: number; resetAt: string }> {
  const profile = await getProfile(userId)
  if (!profile) {
    return { allowed: false, remaining: 0, resetAt: new Date().toISOString() }
  }

  const now = new Date()
  const resetAt = new Date(profile.limits.ai_requests_reset_at)

  // Reset if new day
  if (now >= resetAt) {
    const admin = createAdminClient()
    await admin
      .from('profiles')
      .update({
        limits: {
          ...profile.limits,
          ai_requests_today: 0,
          ai_requests_reset_at: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
        }
      })
      .eq('user_id', userId)

    return {
      allowed: true,
      remaining: profile.permissions.max_ai_requests_per_day,
      resetAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
    }
  }

  const remaining = Math.max(0, profile.permissions.max_ai_requests_per_day - profile.limits.ai_requests_today)
  return {
    allowed: remaining > 0,
    remaining,
    resetAt: profile.limits.ai_requests_reset_at,
  }
}

export async function incrementAIQuota(userId: string): Promise<void> {
  const profile = await getProfile(userId)
  if (!profile) return

  const admin = createAdminClient()
  await admin
    .from('profiles')
    .update({
      limits: {
        ...profile.limits,
        ai_requests_today: profile.limits.ai_requests_today + 1,
      }
    })
    .eq('user_id', userId)
}

// =============================================================================
// ACCOUNT LIMITS
// =============================================================================

export async function checkAccountLimit(
  userId: string,
  platform: 'FACEBOOK' | 'INSTAGRAM'
): Promise<{ allowed: boolean; current: number; max: number }> {
  const profile = await getProfile(userId)
  if (!profile) {
    return { allowed: false, current: 0, max: 0 }
  }

  const admin = createAdminClient()
  const table = platform === 'FACEBOOK' ? 'facebook_pages' : 'instagram_accounts'
  const maxField = platform === 'FACEBOOK' ? 'max_facebook_accounts' : 'max_instagram_accounts'

  const { count } = await admin
    .from(table)
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_active', true)

  const current = count || 0
  const max = profile.permissions[maxField as keyof UserPermissions] as number

  return { allowed: current < max, current, max }
}

// =============================================================================
// UTILITY
// =============================================================================

function generateSecureToken(length: number): string {
  const crypto = require('crypto')
  return crypto.randomBytes(length).toString('hex')
}

async function sendInvitationEmail(email: string, token: string, message?: string): Promise<void> {
  // TODO: Implement email sending with nodemailer
  console.log(`Invitation email would be sent to ${email} with token ${token}`)
}