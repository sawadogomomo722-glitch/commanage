'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, UserRole } from '@/types'
import { USER_ROLES } from '@/lib/constants'

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'

interface AuthContextType {
  user: any | null
  profile: Profile | null
  loading: boolean
  isOwner: boolean
  isAdmin: boolean
  isPending: boolean
  isSuspended: boolean
  isRejected: boolean
  hasRole: (roles: UserRole[]) => boolean
  hasPermission: (permission: keyof Profile['permissions']) => boolean
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Demo mode: mock profile creation
function createDemoProfile(user: any): Profile {
  const now = new Date().toISOString()
  const isOwner = user?.role === 'OWNER' || user?.email === process.env.NEXT_PUBLIC_OWNER_EMAIL
  const role = user?.role || 'USER'

  // Import permissions dynamically to avoid circular deps
  const DEFAULT_PERMISSIONS = {
    canConnectFacebook: false,
    canConnectInstagram: false,
    canCreatePosts: false,
    canSchedulePosts: false,
    canPublishPosts: false,
    canUseAiChat: false,
    canSearchGroups: false,
    canManageProspects: false,
    canViewComments: false,
    canReplyComments: false,
    canViewStatistics: false,
    canCreateAutomations: false,
    canManageUsers: false,
    canManageSettings: false,
    canViewLogs: false,
    canExportData: false,
    maxFacebookAccounts: 3,
    maxInstagramAccounts: 3,
    maxScheduledPosts: 50,
    maxAiRequestsPerDay: 100,
    maxAutomations: 5,
  }

  const USER_DEFAULT_PERMISSIONS = {
    canConnectFacebook: true,
    canConnectInstagram: true,
    canCreatePosts: true,
    canSchedulePosts: true,
    canPublishPosts: false,
    canUseAiChat: true,
    canSearchGroups: true,
    canManageProspects: true,
    canViewComments: true,
    canReplyComments: false,
    canViewStatistics: true,
    canCreateAutomations: false,
    canManageUsers: false,
    canManageSettings: false,
    canViewLogs: false,
    canExportData: false,
    maxFacebookAccounts: 5,
    maxInstagramAccounts: 5,
    maxScheduledPosts: 100,
    maxAiRequestsPerDay: 200,
    maxAutomations: 10,
  }

  const ADMIN_DEFAULT_PERMISSIONS = {
    canConnectFacebook: true,
    canConnectInstagram: true,
    canCreatePosts: true,
    canSchedulePosts: true,
    canPublishPosts: true,
    canUseAiChat: true,
    canSearchGroups: true,
    canManageProspects: true,
    canViewComments: true,
    canReplyComments: true,
    canViewStatistics: true,
    canCreateAutomations: true,
    canManageUsers: true,
    canManageSettings: false,
    canViewLogs: true,
    canExportData: true,
    maxFacebookAccounts: 10,
    maxInstagramAccounts: 10,
    maxScheduledPosts: 200,
    maxAiRequestsPerDay: 500,
    maxAutomations: 20,
  }

  const OWNER_PERMISSIONS = {
    canConnectFacebook: true,
    canConnectInstagram: true,
    canCreatePosts: true,
    canSchedulePosts: true,
    canPublishPosts: true,
    canUseAiChat: true,
    canSearchGroups: true,
    canManageProspects: true,
    canViewComments: true,
    canReplyComments: true,
    canViewStatistics: true,
    canCreateAutomations: true,
    canManageUsers: true,
    canManageSettings: true,
    canViewLogs: true,
    canExportData: true,
    maxFacebookAccounts: 20,
    maxInstagramAccounts: 20,
    maxScheduledPosts: 500,
    maxAiRequestsPerDay: 2000,
    maxAutomations: 50,
  }

  const permSource = isOwner ? OWNER_PERMISSIONS :
    role === 'ADMIN' ? ADMIN_DEFAULT_PERMISSIONS :
    role === 'USER' ? USER_DEFAULT_PERMISSIONS : DEFAULT_PERMISSIONS

  return {
    id: user?.id || 'demo-user-id',
    user_id: user?.id || 'demo-user-id',
    email: user?.email || 'demo@example.com',
    full_name: user?.user_metadata?.full_name || user?.fullName || 'Demo User',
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
      can_use_ai_chat: permSource.canUseAiChat,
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
      max_ai_requests_per_day: permSource.maxAiRequestsPerDay,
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
    created_at: user?.created_at || now,
    updated_at: now,
  }
}

async function fetchDemoProfile(user: any): Promise<Profile> {
  // In demo mode, get profile from the API
  try {
    const res = await fetch('/api/auth')
    if (res.ok) {
      const data = await res.json()
      return data.profile
    }
  } catch (error) {
    console.error('Error fetching demo profile:', error)
  }
  return createDemoProfile(user)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchProfile = async (userId: string) => {
    if (DEMO_MODE) {
      // In demo mode, fetch from API
      const demoProfile = await fetchDemoProfile({ id: userId })
      setProfile(demoProfile)
    } else {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .single()

        if (error) throw error
        setProfile(data)
      } catch (error) {
        console.error('Error fetching profile:', error)
        setProfile(null)
      }
    }
  }

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id)
    }
  }

  const signOut = async () => {
    if (DEMO_MODE) {
      try {
        await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'logout' })
        })
      } catch (error) {
        console.error('Demo logout error:', error)
      }
    } else {
      await supabase.auth.signOut()
    }
    setUser(null)
    setProfile(null)
  }

  useEffect(() => {
    let mounted = true

    const initAuth = async () => {
      if (DEMO_MODE) {
        // In demo mode, check session via API
        try {
          const res = await fetch('/api/auth')
          if (res.ok) {
            const data = await res.json()
            if (data.user && mounted) {
              setUser(data.user)
              setProfile(data.profile)
            }
          }
        } catch (error) {
          console.error('Demo auth init error:', error)
        }
        if (mounted) setLoading(false)
      } else {
        // Production mode: use Supabase
        const { data: { session } } = await supabase.auth.getSession()
        if (mounted) {
          setUser(session?.user ?? null)
          if (session?.user) {
            fetchProfile(session.user.id)
          } else {
            setLoading(false)
          }
        }

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: string, session: any) => {
          if (!mounted) return
          setUser(session?.user ?? null)
          if (session?.user) {
            fetchProfile(session.user.id)
          } else {
            setProfile(null)
            setLoading(false)
          }
        })

        return () => subscription.unsubscribe()
      }
    }

    initAuth()

    return () => { mounted = false }
  }, [])

  const isOwner = profile?.is_owner === true || profile?.role === 'OWNER'
  const isAdmin = profile?.role === 'ADMIN' || isOwner
  const isPending = profile?.status === 'PENDING'
  const isSuspended = profile?.status === 'SUSPENDED'
  const isRejected = profile?.status === 'REJECTED'

  const hasRole = (roles: UserRole[]) => {
    if (!profile) return false
    return roles.includes(profile.role as UserRole)
  }

  const hasPermission = (permission: keyof Profile['permissions']) => {
    if (!profile) return false
    if (isOwner) return true
    return profile.permissions?.[permission] === true
  }

  const value: AuthContextType = {
    user,
    profile,
    loading,
    isOwner,
    isAdmin,
    isPending,
    isSuspended,
    isRejected,
    hasRole,
    hasPermission,
    refreshProfile,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}