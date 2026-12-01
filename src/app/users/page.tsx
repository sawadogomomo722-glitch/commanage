'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui'
import { Button } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Input } from '@/components/ui'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui'
import {
  Users,
  Plus,
  Search,
  Filter,
  Shield,
  UserCheck,
  UserX,
  UserCog,
  Mail,
  Calendar,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  AlertCircle,
  CheckCircle,
  XCircle,
  Loader2,
  Crown,
  Key,
  Clock,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { cn, formatRelativeTime, formatDate } from '@/lib/utils'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui'
import { Switch } from '@/components/ui'
import { InviteUserForm, DEFAULT_PERMISSIONS } from '@/lib/constants'

function renderIcon(icon: React.ComponentType<React.SVGProps<SVGSVGElement>> | undefined) {
  if (!icon) return null
  const Icon = icon
  return <Icon className="h-4 w-4" />
}

const USER_ROLES = ['OWNER', 'ADMIN', 'USER', 'PENDING', 'SUSPENDED', 'REJECTED'] as const
const ROLE_LABELS = {
  OWNER: 'Propriétaire',
  ADMIN: 'Administrateur',
  USER: 'Utilisateur',
  PENDING: 'En attente',
  SUSPENDED: 'Suspendu',
  REJECTED: 'Rejeté',
}

const mockUsers = [
  {
    id: '1',
    email: 'owner@company.com',
    fullName: 'Jean Propriétaire',
    avatarUrl: 'https://via.placeholder.com/100',
    role: 'OWNER',
    status: 'OWNER',
    permissions: { canManageUsers: true, canManageSettings: true },
    limits: { facebookAccounts: 20, instagramAccounts: 20 },
    lastLoginAt: '2024-01-15T10:00:00Z',
    loginCount: 156,
    createdAt: '2024-01-01T00:00:00Z',
    isOwner: true,
  },
  {
    id: '2',
    email: 'admin@company.com',
    fullName: 'Marie Admin',
    avatarUrl: 'https://via.placeholder.com/100',
    role: 'ADMIN',
    status: 'ADMIN',
    permissions: { canManageUsers: true, canManageSettings: false },
    limits: { facebookAccounts: 10, instagramAccounts: 10 },
    lastLoginAt: '2024-01-15T09:30:00Z',
    loginCount: 89,
    createdAt: '2024-01-05T00:00:00Z',
    approvedBy: '1',
    approvedAt: '2024-01-05T10:00:00Z',
    isOwner: false,
  },
  {
    id: '3',
    email: 'user1@company.com',
    fullName: 'Pierre Utilisateur',
    avatarUrl: 'https://via.placeholder.com/100',
    role: 'USER',
    status: 'USER',
    permissions: { canManageUsers: false, canManageSettings: false },
    limits: { facebookAccounts: 5, instagramAccounts: 5 },
    lastLoginAt: '2024-01-14T16:00:00Z',
    loginCount: 45,
    createdAt: '2024-01-10T00:00:00Z',
    approvedBy: '1',
    approvedAt: '2024-01-10T10:00:00Z',
    isOwner: false,
  },
  {
    id: '4',
    email: 'pending@company.com',
    fullName: 'Sophie En Attente',
    avatarUrl: 'https://via.placeholder.com/100',
    role: 'PENDING',
    status: 'PENDING',
    permissions: {},
    limits: { facebookAccounts: 0, instagramAccounts: 0 },
    lastLoginAt: null,
    loginCount: 0,
    createdAt: '2024-01-15T14:00:00Z',
    isOwner: false,
  },
  {
    id: '5',
    email: 'suspended@company.com',
    fullName: 'Thomas Suspendu',
    avatarUrl: 'https://via.placeholder.com/100',
    role: 'SUSPENDED',
    status: 'SUSPENDED',
    permissions: {},
    limits: { facebookAccounts: 0, instagramAccounts: 0 },
    lastLoginAt: '2024-01-10T10:00:00Z',
    loginCount: 12,
    createdAt: '2024-01-08T00:00:00Z',
    suspendedBy: '1',
    suspendedAt: '2024-01-12T10:00:00Z',
    suspensionReason: 'Violation des conditions',
    isOwner: false,
  },
]

const roleConfig = {
  OWNER: { label: 'Propriétaire', variant: 'default' as const, icon: Crown },
  ADMIN: { label: 'Administrateur', variant: 'secondary' as const, icon: Shield },
  USER: { label: 'Utilisateur', variant: 'outline' as const, icon: UserCheck },
  PENDING: { label: 'En attente', variant: 'warning' as const, icon: Clock },
  SUSPENDED: { label: 'Suspendu', variant: 'destructive' as const, icon: UserX },
  REJECTED: { label: 'Rejeté', variant: 'secondary' as const, icon: UserX },
}

const mockInvitations = [
  { id: '1', email: 'invite1@company.com', role: 'USER', invitedBy: 'Jean Propriétaire', createdAt: '2024-01-14T10:00:00Z', expiresAt: '2024-01-21T10:00:00Z', status: 'pending' },
  { id: '2', email: 'invite2@company.com', role: 'ADMIN', invitedBy: 'Jean Propriétaire', createdAt: '2024-01-13T15:00:00Z', expiresAt: '2024-01-20T15:00:00Z', status: 'pending' },
]

export default function UsersPage() {
  const { profile, isOwner } = useAuth()
  const [activeTab, setActiveTab] = React.useState('users')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [roleFilter, setRoleFilter] = React.useState('all')
  const [showInvite, setShowInvite] = React.useState(false)
  const [editingUser, setEditingUser] = React.useState<typeof mockUsers[0] | null>(null)
  const [viewingUser, setViewingUser] = React.useState<typeof mockUsers[0] | null>(null)

  const newInvitation = React.useRef({
    email: '',
    role: 'USER' as 'ADMIN' | 'USER',
    message: '',
  })

  const filteredUsers = mockUsers.filter(user => {
    const matchesSearch = user.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = roleFilter === 'all' || user.role === roleFilter
    return matchesSearch && matchesRole
  })

  if (!isOwner && profile?.role !== 'ADMIN') {
    return (
      <DashboardLayout>
        <Card className="max-w-md mx-auto mt-20 text-center">
          <CardContent className="p-8">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Accès refusé</h2>
            <p className="text-muted-foreground">Cette page est réservée aux administrateurs.</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Gestion des utilisateurs</h1>
            <p className="text-muted-foreground">Administrez les comptes et permissions</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowInvite(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Inviter
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-5">
          {[
            { label: 'Total', value: mockUsers.length, color: 'text-primary', icon: Users },
            { label: 'Actifs', value: mockUsers.filter(u => u.status === 'USER' || u.status === 'ADMIN' || u.status === 'OWNER').length, color: 'text-green-600', icon: UserCheck },
            { label: 'En attente', value: mockUsers.filter(u => u.status === 'PENDING').length, color: 'text-orange-600', icon: Clock },
            { label: 'Suspendus', value: mockUsers.filter(u => u.status === 'SUSPENDED').length, color: 'text-red-600', icon: UserX },
            { label: 'Invitations', value: mockInvitations.length, color: 'text-purple-600', icon: Mail },
          ].map((stat, i) => (
            <Card key={i} className="card-hover">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                  <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center', `${stat.color}/10`)}>
                    {renderIcon(stat.icon)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="users">Utilisateurs ({mockUsers.length})</TabsTrigger>
            <TabsTrigger value="invitations">Invitations ({mockInvitations.length})</TabsTrigger>
            <TabsTrigger value="settings">Paramètres globaux</TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Rechercher..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10" />
                </div>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-[160px]"><SelectValue placeholder="Rôle" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les rôles</SelectItem>
                    {USER_ROLES.map(r => <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                {filteredUsers.map(user => (
                  <UserRow key={user.id} user={user} onEdit={() => setEditingUser(user)} onView={() => setViewingUser(user)} />
                ))}
                {filteredUsers.length === 0 && (
                  <Card>
                    <CardContent className="p-12 text-center">
                      <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Aucun utilisateur trouvé</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Invitations Tab */}
          <TabsContent value="invitations">
            <div className="space-y-4">
              {mockInvitations.map(inv => (
                <Card key={inv.id} className="card-hover">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                          <Mail className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-medium">{inv.email}</p>
                          <p className="text-sm text-muted-foreground">Rôle: {ROLE_LABELS[inv.role as keyof typeof ROLE_LABELS]}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="warning">En attente</Badge>
                        <span className="text-sm text-muted-foreground">Expire le {formatDate(inv.expiresAt, 'short')}</span>
                        <Button variant="ghost" size="sm">Renvoyer</Button>
                        <Button variant="ghost" size="sm" className="text-destructive">Annuler</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {mockInvitations.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">Aucune invitation</h3>
                    <p className="text-muted-foreground mb-4">Invitez de nouveaux utilisateurs à rejoindre la plateforme.</p>
                    <Button onClick={() => setShowInvite(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Inviter
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Permissions par défaut
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">Ces permissions s'appliquent aux nouveaux utilisateurs approuvés.</p>
                  <div className="space-y-3">
                    {Object.entries(DEFAULT_PERMISSIONS).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between">
                        <label className="text-sm">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</label>
                        <Switch checked={value as boolean} onCheckedChange={() => {}} disabled />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    Limites par défaut
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">Limites appliquées aux nouveaux utilisateurs.</p>
                  <div className="space-y-3">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label className="text-sm">Comptes Facebook max</label>
                        <Input type="number" defaultValue={5} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm">Comptes Instagram max</label>
                        <Input type="number" defaultValue={5} />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label className="text-sm">Publications programmées max</label>
                        <Input type="number" defaultValue={100} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm">Requêtes IA/jour max</label>
                        <Input type="number" defaultValue={200} />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm">Automatisations max</label>
                      <Input type="number" defaultValue={10} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Crown className="h-5 w-5" />
                    Inscription
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <label className="flex items-center gap-2">
                      <Switch defaultChecked />
                      <span className="text-sm">Autoriser les inscriptions publiques</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <Switch defaultChecked />
                      <span className="text-sm">Exiger une approbation</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <Switch />
                      <span className="text-sm">Mode maintenance</span>
                    </label>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm">Max utilisateurs (0 = illimité)</label>
                    <Input type="number" defaultValue={0} />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}

function UserRow({ user, onEdit, onView }: { user: typeof mockUsers[0]; onEdit: () => void; onView: () => void }) {
  const config = roleConfig[user.role as keyof typeof roleConfig] || roleConfig.USER

  return (
    <Card className="card-hover">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.fullName || ''} className="h-full w-full object-cover" />
            ) : (
              <span className="text-lg font-medium text-muted-foreground">{user.fullName?.charAt(0) || user.email.charAt(0)}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="font-semibold truncate">{user.fullName || 'Sans nom'}</h3>
              {user.isOwner && <Crown className="h-4 w-4 text-yellow-500" />}
              <Badge variant={config.variant} className="gap-1">
                {renderIcon(config.icon)}
                {config.label}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground truncate">{user.email}</p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
              <span>Inscrit le {formatDate(user.createdAt, 'short')}</span>
              {user.lastLoginAt && <span>Dernière connexion: {formatRelativeTime(user.lastLoginAt)}</span>}
              <span>{user.loginCount} connexions</span>
              <span>FB: {user.limits.facebookAccounts} | IG: {user.limits.instagramAccounts}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onView}>
              <Eye className="h-4 w-4" />
            </Button>
            {user.role !== 'OWNER' && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{user.fullName || user.email}</DropdownMenuLabel>
                  <DropdownMenuItem onClick={onEdit}>
                    <Edit className="h-4 w-4 mr-2" />
                    Modifier rôle/permissions
                  </DropdownMenuItem>
                  {user.status === 'PENDING' && (
                    <>
                      <DropdownMenuItem className="text-green-600" onClick={() => {}}>
                        <UserCheck className="h-4 w-4 mr-2" />
                        Approuver
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600" onClick={() => {}}>
                        <UserX className="h-4 w-4 mr-2" />
                        Rejeter
                      </DropdownMenuItem>
                    </>
                  )}
                  {user.status === 'USER' || user.status === 'ADMIN' ? (
                    <DropdownMenuItem className="text-orange-600" onClick={() => {}}>
                      <UserX className="h-4 w-4 mr-2" />
                      Suspendre
                    </DropdownMenuItem>
                  ) : user.status === 'SUSPENDED' ? (
                    <DropdownMenuItem className="text-green-600" onClick={() => {}}>
                      <UserCheck className="h-4 w-4 mr-2" />
                      Réactiver
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive" onClick={() => {}}>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

