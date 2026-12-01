import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { loginSchema, registerSchema } from '@/lib/validators'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getUserDefaultPermissions, getUserDefaultLimits } from '@/lib/supabase/admin'
import { DEFAULT_PERMISSIONS, USER_DEFAULT_PERMISSIONS, OWNER_PERMISSIONS, ADMIN_DEFAULT_PERMISSIONS, ROLE_HIERARCHY, USER_ROLES } from '@/lib/constants'
import type { Profile, UserRole } from '@/types'

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'
const DEMO_JWT_SECRET = process.env.JWT_SECRET || 'demo-secret-key'

// Demo mode: in-memory user store (resets on server restart)
const demoUsers = new Map<string, {
  id: string
  email: string
  password: string // In demo mode, we store plain text for simplicity
  fullName: string
  role: UserRole
  createdAt: string
}>()

const demoSessions = new Map<string, {
  userId: string
  expiresAt: number
}>()

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

function createDemoSession(userId: string): string {
  const sessionId = generateId()
  demoSessions.set(sessionId, {
    userId,
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
  })
  return sessionId
}

function getDemoSession(sessionId: string) {
  const session = demoSessions.get(sessionId)
  if (!session || session.expiresAt < Date.now()) {
    demoSessions.delete(sessionId)
    return null
  }
  return session
}

function getDemoUser(userId: string) {
  return demoUsers.get(userId)
}

function getDemoUserByEmail(email: string) {
  for (const user of Array.from(demoUsers.values())) {
    if (user.email === email) return user
  }
  return null
}

function createDemoProfile(user: ReturnType<typeof getDemoUser>): Profile {
  const now = new Date().toISOString()
  const isOwner = user?.role === 'OWNER'
  const role = user?.role || 'USER'

  const permSource = isOwner ? OWNER_PERMISSIONS :
    role === 'ADMIN' ? ADMIN_DEFAULT_PERMISSIONS :
    role === 'USER' ? USER_DEFAULT_PERMISSIONS : DEFAULT_PERMISSIONS

  return {
    id: user?.id || generateId(),
    user_id: user?.id || generateId(),
    email: user?.email || 'demo@example.com',
    full_name: user?.fullName || 'Demo User',
    avatar_url: null,
    role,
    status: role,
    is_owner: isOwner,
    permissions: {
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
    },
    limits: {
      facebook_accounts: isOwner ? permSource.maxFacebookAccounts : 0,
      instagram_accounts: isOwner ? permSource.maxInstagramAccounts : 0,
      scheduled_posts: 0,
      ai_requests_today: 0,
      ai_requests_reset_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      automations: isOwner ? permSource.maxAutomations : 0,
    },
    approved_by: isOwner ? user?.id : null,
    approved_at: isOwner ? now : null,
    rejected_by: null,
    rejected_at: null,
    rejection_reason: null,
    suspended_by: null,
    suspended_at: null,
    suspension_reason: null,
    last_login_at: now,
    login_count: 1,
    created_at: user?.createdAt || now,
    updated_at: now,
  }
}

async function demoLogin(email: string, password: string): Promise<{ error: string } | { user: any; session: { access_token: string; refresh_token: string; expires_in: number; user: any }; profile: any }> {
  const user = getDemoUserByEmail(email)
  if (!user || user.password !== password) {
    return { error: 'Email ou mot de passe incorrect' }
  }

  const sessionId = createDemoSession(user.id)
  const profile = createDemoProfile(user)

  return {
    user: {
      id: user.id,
      email: user.email,
      user_metadata: { full_name: user.fullName },
      created_at: user.createdAt,
    },
    session: {
      access_token: sessionId,
      refresh_token: sessionId,
      expires_in: 7 * 24 * 60 * 60,
      user: {
        id: user.id,
        email: user.email,
        user_metadata: { full_name: user.fullName },
        created_at: user.createdAt,
      },
    },
    profile
  }
}

async function demoRegister(email: string, password: string, fullName: string): Promise<{ error: string } | { user: any; session: { access_token: string; refresh_token: string; expires_in: number; user: any }; profile: any; message: string }> {
  // Check if user already exists
  if (getDemoUserByEmail(email)) {
    return { error: 'Un utilisateur avec cet email existe déjà' }
  }

  const userId = generateId()
  const now = new Date().toISOString()

  const user = {
    id: userId,
    email,
    password, // In demo mode, store plain text
    fullName,
    role: 'USER' as UserRole,
    createdAt: now,
  }

  demoUsers.set(userId, user)

  const sessionId = createDemoSession(userId)
  const profile = createDemoProfile(user)

  return {
    user: {
      id: user.id,
      email: user.email,
      user_metadata: { full_name: user.fullName },
      created_at: user.createdAt,
    },
    session: {
      access_token: sessionId,
      refresh_token: sessionId,
      expires_in: 7 * 24 * 60 * 60,
      user: {
        id: user.id,
        email: user.email,
        user_metadata: { full_name: user.fullName },
        created_at: user.createdAt,
      },
    },
    profile,
    message: 'Inscription réussie'
  }
}

async function demoLogout(sessionId: string) {
  demoSessions.delete(sessionId)
  return { success: true }
}

async function demoGetSession(sessionId: string | undefined) {
  if (!sessionId) return { user: null, profile: null }

  const session = getDemoSession(sessionId)
  if (!session) return { user: null, profile: null }

  const user = getDemoUser(session.userId)
  if (!user) return { user: null, profile: null }

  return {
    user: {
      id: user.id,
      email: user.email,
      user_metadata: { full_name: user.fullName },
      created_at: user.createdAt,
    },
    profile: createDemoProfile(user)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action } = body

    // Demo mode: use in-memory auth
    if (DEMO_MODE) {
      const cookieStore = cookies()
      const sessionId = cookieStore.get('demo_session')?.value

      switch (action) {
        case 'login': {
          const validated = loginSchema.parse(body)
          const result = await demoLogin(validated.email, validated.password)

          if ('error' in result) {
            return NextResponse.json({ error: result.error }, { status: 401 })
          }

          const response = NextResponse.json({
            user: result.user,
            session: result.session,
            profile: result.profile
          })
          response.cookies.set('demo_session', result.session.access_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60,
            path: '/'
          })
          return response
        }

        case 'register': {
          const validated = registerSchema.parse(body)

          // In demo mode, always allow registration
          const result = await demoRegister(validated.email, validated.password, validated.fullName)

          if ('error' in result) {
            return NextResponse.json({ error: result.error }, { status: 400 })
          }

          const response = NextResponse.json({
            user: result.user,
            session: result.session,
            profile: result.profile,
            message: result.message
          })
          response.cookies.set('demo_session', result.session.access_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60,
            path: '/'
          })
          return response
        }

        case 'logout': {
          if (sessionId) await demoLogout(sessionId)
          const response = NextResponse.json({ success: true })
          response.cookies.delete('demo_session')
          return response
        }

        case 'refresh': {
          const result = await demoGetSession(sessionId)
          return NextResponse.json({ session: result.user ? { access_token: sessionId } : null })
        }

        case 'forgot-password': {
          // In demo mode, just return success
          return NextResponse.json({ success: true })
        }

        case 'reset-password': {
          // In demo mode, just return success
          return NextResponse.json({ success: true })
        }

        default:
          return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
      }
    }

    // Production mode: use Supabase
    const supabase = createRouteHandlerClient({ cookies })

    switch (action) {
      case 'login': {
        const validated = loginSchema.parse(body)
        const { data, error } = await supabase.auth.signInWithPassword({
          email: validated.email,
          password: validated.password,
        })

        if (error) {
          return NextResponse.json({ error: error.message }, { status: 401 })
        }

        if (data.user) {
          await supabase.rpc('handle_user_login', { new_user_id: data.user.id })
        }

        return NextResponse.json({ user: data.user, session: data.session })
      }

      case 'register': {
        const validated = registerSchema.parse(body)

        const { data: settings } = await supabase
          .from('owner_settings')
          .select('allow_registration, require_approval')
          .single()

        if (!settings?.allow_registration) {
          return NextResponse.json({ error: 'Les inscriptions ne sont pas autorisées' }, { status: 403 })
        }

        const { data, error } = await supabase.auth.signUp({
          email: validated.email,
          password: validated.password,
          options: {
            data: {
              full_name: validated.fullName,
            },
          },
        })

        if (error) {
          return NextResponse.json({ error: error.message }, { status: 400 })
        }

        return NextResponse.json({
          user: data.user,
          session: data.session,
          message: settings?.require_approval
            ? 'Inscription en attente de validation'
            : 'Inscription réussie'
        })
      }

      case 'logout': {
        const { error } = await supabase.auth.signOut()
        if (error) {
          return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json({ success: true })
      }

      case 'refresh': {
        const { data, error } = await supabase.auth.refreshSession()
        if (error) {
          return NextResponse.json({ error: error.message }, { status: 401 })
        }
        return NextResponse.json({ session: data.session })
      }

      case 'forgot-password': {
        const { email } = body
        if (!email) {
          return NextResponse.json({ error: 'Email requis' }, { status: 400 })
        }

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password`,
        })

        if (error) {
          return NextResponse.json({ error: error.message }, { status: 400 })
        }

        return NextResponse.json({ success: true })
      }

      case 'reset-password': {
        const { password } = body
        if (!password || password.length < 8) {
          return NextResponse.json({ error: 'Mot de passe trop court' }, { status: 400 })
        }

        const { error } = await supabase.auth.updateUser({ password })
        if (error) {
          return NextResponse.json({ error: error.message }, { status: 400 })
        }

        return NextResponse.json({ success: true })
      }

      default:
        return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Auth error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  // Demo mode
  if (DEMO_MODE) {
    const cookieStore = cookies()
    const sessionId = cookieStore.get('demo_session')?.value
    const result = await demoGetSession(sessionId)
    return NextResponse.json(result)
  }

  // Production mode
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    return NextResponse.json({ user: null, profile: null })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', session.user.id)
    .single()

  return NextResponse.json({ user: session.user, profile })
}