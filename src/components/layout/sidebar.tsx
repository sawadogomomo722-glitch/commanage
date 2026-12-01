'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  MessageSquare,
  Facebook,
  Instagram,
  FileText,
  Users,
  UserPlus,
  Calendar,
  Zap,
  BarChart3,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Music,
  Mail,
} from 'lucide-react'
import { Button } from '@/components/ui'
import { useAuth } from '@/hooks/use-auth'
import { Separator } from '@/components/ui'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui'

const navigation = [
  { name: 'Tableau de bord', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Boîte de réception', href: '/dashboard/inbox', icon: Mail },
  { name: 'Messagerie IA', href: '/chat', icon: MessageSquare },
  { name: 'Facebook', href: '/facebook', icon: Facebook },
  { name: 'Instagram', href: '/instagram', icon: Instagram },
  { name: 'TikTok', href: '/tiktok', icon: Music },
  { name: 'Publications', href: '/posts', icon: FileText },
  { name: 'Groupes', href: '/groups', icon: Users },
  { name: 'Prospects', href: '/prospects', icon: UserPlus },
  { name: 'Calendrier', href: '/calendar', icon: Calendar },
  { name: 'Automatisations', href: '/automations', icon: Zap },
  { name: 'Statistiques', href: '/statistics', icon: BarChart3 },
  { name: 'Paramètres', href: '/settings', icon: Settings },
] as const

const adminNavigation = [
  { name: 'Utilisateurs', href: '/users', icon: Shield },
] as const

export function Sidebar() {
  const pathname = usePathname()
  const { user, profile, isOwner, isAdmin } = useAuth()
  const [collapsed, setCollapsed] = React.useState(false)

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === href
    return pathname.startsWith(href)
  }

  const showAdminNav = isOwner || isAdmin

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-full border-r bg-card transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex h-full flex-col">
        {/* Logo & Brand */}
        <div className={cn('flex h-16 items-center justify-between border-b px-4', collapsed && 'justify-center')}>
          <Link href="/dashboard" className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <MessageSquare className="h-5 w-5 text-primary-foreground" />
            </div>
            {!collapsed && (
              <span className="font-bold text-xl text-foreground">ComManage</span>
            )}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="h-8 w-8"
            aria-label={collapsed ? 'Étendre la barre latérale' : 'Réduire la barre latérale'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1" role="navigation" aria-label="Navigation principale">
          {navigation.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                  collapsed && 'justify-center'
                )}
                title={collapsed ? item.name : undefined}
                aria-current={active ? 'page' : undefined}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            )
          })}

          {showAdminNav && (
            <>
              <Separator className="my-4" />
              <div className="px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {!collapsed && 'Administration'}
              </div>
              {adminNavigation.map((item) => {
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      active
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                      collapsed && 'justify-center'
                    )}
                    title={collapsed ? item.name : undefined}
                    aria-current={active ? 'page' : undefined}
                  >
                    <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                    {!collapsed && <span>{item.name}</span>}
                  </Link>
                )
              })}
            </>
          )}
        </nav>

        {/* User Section */}
        <div className="border-t p-3">
          {!collapsed && user && (
            <div className="flex items-center gap-3 mb-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={user.user_metadata?.avatar_url || profile?.avatar_url || undefined} alt="" />
                <AvatarFallback name={profile?.full_name || user.email || 'Utilisateur'} />
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{profile?.full_name || user.email}</p>
                <p className="text-xs text-muted-foreground capitalize">{profile?.role?.toLowerCase() || 'utilisateur'}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            {!collapsed ? (
              <>
                <Button variant="ghost" size="sm" className="flex-1 justify-start gap-2" asChild>
                  <Link href="/settings">
                    <Settings className="h-4 w-4" />
                    <span>Paramètres</span>
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" className="flex-1 justify-start gap-2" asChild>
                  <Link href="/auth/logout">
                    <LogOut className="h-4 w-4" />
                    <span>Déconnexion</span>
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="icon" asChild title="Paramètres">
                  <Link href="/settings"><Settings className="h-4 w-4" /></Link>
                </Button>
                <Button variant="ghost" size="icon" asChild title="Déconnexion">
                  <Link href="/auth/logout"><LogOut className="h-4 w-4" /></Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </aside>
  )
}