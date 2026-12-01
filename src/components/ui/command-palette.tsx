'use client'

import * as React from 'react'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
} from '@/components/ui/command'
import { Search, Loader2, Keyboard, ChevronRight, ExternalLink } from 'lucide-react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'

interface NavItem {
  title: string
  href: string
  description?: string
  icon?: React.ReactNode
  keywords?: string[]
  roles?: string[]
  external?: boolean
}

interface ActionItem {
  title: string
  description?: string
  icon?: React.ReactNode
  keywords?: string[]
  action: () => void
  roles?: string[]
  shortcut?: string
}

const NAV_ITEMS: NavItem[] = [
  // Dashboard
  { title: 'Tableau de bord', href: '/dashboard', description: 'Vue d\'ensemble de vos réseaux sociaux', keywords: ['dashboard', 'home', 'accueil', 'overview'] },
  { title: 'Calendrier', href: '/calendar', description: 'Planifier et voir vos publications', keywords: ['calendar', 'calendrier', 'schedule', 'planifier'] },
  { title: 'Posts', href: '/posts', description: 'Gérer vos publications', keywords: ['posts', 'publications', 'content', 'contenu'] },
  { title: 'Inbox unifiée', href: '/inbox', description: 'Messages Facebook, Instagram, TikTok', keywords: ['inbox', 'messages', 'conversations', 'dm', 'chat'] },
  { title: 'Prospects', href: '/prospects', description: 'Gérer vos prospects et leads', keywords: ['prospects', 'leads', 'clients', 'crm'] },
  { title: 'Statistiques', href: '/statistics', description: 'Analytiques et rapports', keywords: ['stats', 'statistiques', 'analytics', 'rapports', 'metrics'] },
  { title: 'Automations', href: '/automations', description: 'Créer des automatisations IA', keywords: ['automation', 'automatisation', 'workflow', 'auto-reply'] },

  // Social Accounts
  { title: 'Facebook', href: '/facebook', description: 'Gérer vos pages Facebook', keywords: ['facebook', 'fb', 'pages', 'meta'] },
  { title: 'Instagram', href: '/instagram', description: 'Gérer vos comptes Instagram', keywords: ['instagram', 'ig', 'insta', 'reels'] },
  { title: 'TikTok', href: '/tiktok', description: 'Gérer vos comptes TikTok', keywords: ['tiktok', 'tt', 'videos', 'vidéos'] },

  // Settings (role-based)
  { title: 'Paramètres', href: '/settings', description: 'Configuration de l\'application', keywords: ['settings', 'paramètres', 'config', 'preferences'], roles: ['USER', 'ADMIN', 'OWNER'] },
  { title: 'Utilisateurs', href: '/users', description: 'Gérer les utilisateurs', keywords: ['users', 'utilisateurs', 'team', 'équipe', 'members'], roles: ['ADMIN', 'OWNER'] },
]

const GLOBAL_ACTIONS: ActionItem[] = [
  {
    title: 'Nouvelle publication',
    description: 'Créer un post pour tous vos réseaux',
    keywords: ['new', 'nouveau', 'create', 'créer', 'post', 'publish', 'publier'],
    shortcut: '⌘N',
    action: () => window.location.href = '/posts?new=true',
  },
  {
    title: 'Nouvelle automation',
    description: 'Créer une règle de réponse automatique',
    keywords: ['automation', 'automatisation', 'auto-reply', 'auto-response', 'rule', 'règle'],
    shortcut: '⌘⇧A',
    action: () => window.location.href = '/automations?new=true',
  },
  {
    title: 'Changer de thème',
    description: 'Basculer entre clair/sombre/système',
    keywords: ['theme', 'thème', 'dark', 'light', 'sombre', 'clair'],
    shortcut: '⌘⇧T',
    action: () => {
      const html = document.documentElement
      const current = html.getAttribute('data-theme')
      const next = current === 'dark' ? 'light' : current === 'light' ? 'system' : 'dark'
      html.setAttribute('data-theme', next)
      localStorage.setItem('theme', next)
    },
  },
  {
    title: 'Raccourcis clavier',
    description: 'Afficher tous les raccourcis disponibles',
    keywords: ['shortcut', 'raccourci', 'keyboard', 'clavier', 'keys', 'touches'],
    shortcut: '⌘/',
    action: () => window.location.href = '/shortcuts',
  },
]

export function CommandPalette() {
  const [open, setOpen] = React.useState(false)
  const [selectedNav, setSelectedNav] = React.useState<NavItem | null>(null)
  const [selectedAction, setSelectedAction] = React.useState<ActionItem | null>(null)
  const router = useRouter()
  const pathname = usePathname()
  const { profile } = useAuth()
  const userRole = profile?.role || 'USER'

  // Keyboard shortcut to open (Cmd+K / Ctrl+K)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(true)
      }
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  const filteredNav = NAV_ITEMS.filter(item => {
    if (item.roles && !item.roles.includes(userRole)) return false
    return true
  })

  const filteredActions = GLOBAL_ACTIONS.filter(item => {
    if (item.roles && !item.roles.includes(userRole)) return false
    return true
  })

  const handleSelect = (item: NavItem | ActionItem) => {
    if ('href' in item) {
      router.push(item.href)
    } else {
      item.action()
    }
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="btn-ghost h-9 w-9 rounded-lg p-0"
          aria-label="Ouvrir la recherche (⌘K)"
          title="Recherche globale (⌘K)"
        >
          <Search className="h-4 w-4" />
          <span className="sr-only">Recherche</span>
        </button>
      </DialogTrigger>

      <DialogContent className="w-[520px] p-0 overflow-hidden">
        <Command
          onValueChange={(value: string) => {
            // Optional: track search analytics
          }}
        >
          <CommandInput
            placeholder="Rechercher une page, une action, un paramètre... (⌘K)"
            autoFocus
            onValueChange={(value: string) => {
              // Optional: debounced search
            }}
          />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>

            <CommandGroup>
              <CommandSeparator />
              <CommandItem disabled className="text-xs font-medium text-muted-foreground px-2 py-1">
                NAVIGATION
              </CommandItem>
              {filteredNav.map((item) => (
                <CommandItem
                  key={item.href}
                  onSelect={() => handleSelect(item)}
                  className={cn(
                    'relative',
                    pathname === item.href && 'bg-accent font-medium'
                  )}
                >
                  {item.icon}
                  <div className="flex flex-col">
                    <span>{item.title}</span>
                    {item.description && (
                      <span className="text-xs text-muted-foreground">{item.description}</span>
                    )}
                  </div>
                  <CommandShortcut>
                    <ChevronRight className="h-3 w-3" />
                  </CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandGroup>
              <CommandSeparator />
              <CommandItem disabled className="text-xs font-medium text-muted-foreground px-2 py-1">
                ACTIONS RAPIDES
              </CommandItem>
              {filteredActions.map((item) => (
                <CommandItem
                  key={item.title}
                  onSelect={() => handleSelect(item)}
                >
                  {item.icon}
                  <div className="flex flex-col">
                    <span>{item.title}</span>
                    {item.description && (
                      <span className="text-xs text-muted-foreground">{item.description}</span>
                    )}
                  </div>
                  {item.shortcut && <CommandShortcut>{item.shortcut}</CommandShortcut>}
                </CommandItem>
              ))}
            </CommandGroup>

            {/* Current page context actions */}
            <CommandGroup>
              <CommandSeparator />
              <CommandItem disabled className="text-xs font-medium text-muted-foreground px-2 py-1">
                CONTEXTE ACTUEL
              </CommandItem>
              {pathname !== '/' && pathname !== '/dashboard' && (
                <CommandItem
                  onSelect={() => router.push('/dashboard')}
                >
                  <Keyboard className="h-4 w-4 mr-2" />
                  <span>Retour au tableau de bord</span>
                  <CommandShortcut>⌘H</CommandShortcut>
                </CommandItem>
              )}
              <CommandItem
                onSelect={() => window.location.reload()}
              >
                <Loader2 className="h-4 w-4 mr-2" />
                <span>Actualiser la page</span>
                <CommandShortcut>⌘R</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}

export function CommandPaletteTrigger() {
  return <CommandPalette />
}