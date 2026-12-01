import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getUserDefaultPermissions, getUserDefaultLimits } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', user.id)
    .single()

  if (!profile || !['OWNER', 'ADMIN'].includes(profile.role)) {
    return NextResponse.json({ error: 'Permissions insuffisantes' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')

  switch (action) {
    case 'list': {
      let query = supabase
        .from('profiles')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      const search = searchParams.get('search')
      const role = searchParams.get('role')
      const status = searchParams.get('status')

      if (search) {
        query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`)
      }
      if (role) query = query.eq('role', role)
      if (status) query = query.eq('status', status)

      const { data, error, count } = await query
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      return NextResponse.json({
        users: data,
        pagination: { page, limit, total: count || 0, totalPages: Math.ceil((count || 0) / limit), hasMore: page * limit < (count || 0) },
      })
    }

    case 'detail': {
      const id = searchParams.get('id')
      if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 })

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single()

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      if (!data) return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 })

      // Get activity logs
      const { data: logs } = await supabase
        .from('activity_logs')
        .select('*')
        .eq('user_id', id)
        .order('created_at', { ascending: false })
        .limit(50)

      // Get connected accounts count
      const { count: fbCount } = await supabase
        .from('facebook_connections')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', id)

      const { count: igCount } = await supabase
        .from('instagram_connections')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', id)

      return NextResponse.json({
        user: data,
        logs: logs || [],
        accounts: { facebook: fbCount || 0, instagram: igCount || 0 },
      })
    }

    case 'stats': {
      const { data, error } = await supabase
        .from('profiles')
        .select('role, status')
        .eq('is_owner', false)

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      const stats = {
        total: data?.length || 0,
        byRole: data?.reduce((acc, u) => {
          acc[u.role] = (acc[u.role] || 0) + 1
          return acc
        }, {} as Record<string, number>) || {},
        byStatus: data?.reduce((acc, u) => {
          acc[u.status] = (acc[u.status] || 0) + 1
          return acc
        }, {} as Record<string, number>) || {},
        active: data?.filter(u => ['USER', 'ADMIN', 'OWNER'].includes(u.status)).length || 0,
        pending: data?.filter(u => u.status === 'PENDING').length || 0,
        suspended: data?.filter(u => u.status === 'SUSPENDED').length || 0,
      }

      return NextResponse.json({ stats })
    }

    case 'invitations': {
      const { data, error } = await supabase
        .from('user_invitations')
        .select('*, profiles:invited_by (full_name, email)')
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ invitations: data })
    }

    default:
      return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
  }
}

export async function POST(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', user.id)
    .single()

  if (!profile || !['OWNER', 'ADMIN'].includes(profile.role)) {
    return NextResponse.json({ error: 'Permissions insuffisantes' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const { action } = body

    switch (action) {
      case 'update-role': {
        const { userId, role, reason } = body
        if (!userId || !role) {
          return NextResponse.json({ error: 'Données manquantes' }, { status: 400 })
        }

        if (userId === user.id) {
          return NextResponse.json({ error: 'Impossible de modifier son propre rôle' }, { status: 400 })
        }

        const { data: targetUser } = await supabase
          .from('profiles')
          .select('role, is_owner')
          .eq('id', userId)
          .single()

        if (!targetUser) return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 })
        if (targetUser.is_owner) return NextResponse.json({ error: 'Impossible de modifier le propriétaire' }, { status: 403 })
        if (targetUser.role === 'OWNER' && profile.role !== 'OWNER') {
          return NextResponse.json({ error: 'Seul le propriétaire peut modifier un autre propriétaire' }, { status: 403 })
        }

        const updates: any = { role, status: role }
        if (role === 'USER' || role === 'ADMIN') {
          updates.approved_by = user.id
          updates.approved_at = new Date().toISOString()
        } else if (role === 'REJECTED') {
          updates.rejected_by = user.id
          updates.rejected_at = new Date().toISOString()
          updates.rejection_reason = reason
        } else if (role === 'SUSPENDED') {
          updates.suspended_by = user.id
          updates.suspended_at = new Date().toISOString()
          updates.suspension_reason = reason
        }

        const { data, error } = await supabase
          .from('profiles')
          .update(updates)
          .eq('id', userId)
          .select()
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })

        // Log activity
        await supabase.from('activity_logs').insert({
          user_id: userId,
          actor_id: user.id,
          action: `USER_${role.toUpperCase()}`,
          resource_type: 'profile',
          resource_id: userId,
          metadata: { reason, previousRole: targetUser.role },
        })

        return NextResponse.json({ user: data })
      }

      case 'update-permissions': {
        const { userId, permissions, limits } = body
        if (!userId) return NextResponse.json({ error: 'User ID requis' }, { status: 400 })

        const updates: any = {}
        if (permissions) updates.permissions = permissions
        if (limits) updates.limits = limits

        const { data, error } = await supabase
          .from('profiles')
          .update(updates)
          .eq('id', userId)
          .select()
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })

        await supabase.from('activity_logs').insert({
          user_id: userId,
          actor_id: user.id,
          action: 'USER_PERMISSIONS_UPDATED',
          resource_type: 'profile',
          resource_id: userId,
          metadata: { permissions, limits },
        })

        return NextResponse.json({ user: data })
      }

      case 'resend-invitation': {
        const { invitationId } = body
        if (!invitationId) return NextResponse.json({ error: 'Invitation ID requis' }, { status: 400 })

        const { data: invitation } = await supabase
          .from('user_invitations')
          .select('*')
          .eq('id', invitationId)
          .single()

        if (!invitation) return NextResponse.json({ error: 'Invitation non trouvée' }, { status: 404 })

        // Extend expiration
        const expiresAt = new Date()
        expiresAt.setDate(expiresAt.getDate() + 7)

        await supabase
          .from('user_invitations')
          .update({ expires_at: expiresAt.toISOString() })
          .eq('id', invitationId)

        // Resend email (implement email sending)
        // await sendInvitationEmail(...)

        return NextResponse.json({ success: true })
      }

      case 'cancel-invitation': {
        const { invitationId } = body
        if (!invitationId) return NextResponse.json({ error: 'Invitation ID requis' }, { status: 400 })

        const { error } = await supabase
          .from('user_invitations')
          .delete()
          .eq('id', invitationId)

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })
        return NextResponse.json({ success: true })
      }

      default:
        return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
    }
  } catch (error) {
    console.error('Users API error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', user.id)
    .single()

  if (!profile || profile.role !== 'OWNER') {
    return NextResponse.json({ error: 'Seul le propriétaire peut supprimer des utilisateurs' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 })
  if (id === user.id) return NextResponse.json({ error: 'Impossible de se supprimer soi-même' }, { status: 400 })

  const { data: targetUser } = await supabase
    .from('profiles')
    .select('is_owner')
    .eq('id', id)
    .single()

  if (targetUser?.is_owner) return NextResponse.json({ error: 'Impossible de supprimer le propriétaire' }, { status: 403 })

  // Delete user (cascades to auth.users via trigger or manual)
  const { error } = await supabase.auth.admin.deleteUser(id)
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  return NextResponse.json({ success: true })
}