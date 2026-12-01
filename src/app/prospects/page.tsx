'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui'
import { Button } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Input } from '@/components/ui'
import { Textarea } from '@/components/ui'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import {
  UserPlus,
  Search,
  Filter,
  Star,
  Mail,
  Phone,
  Building,
  Briefcase,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  ExternalLink,
  Loader2,
  Sparkles,
  Brain,
  ArrowUp,
  ArrowDown,
  Calendar,
  MessageSquare,
  PhoneCall,
  Mail as MailIcon,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { cn, formatRelativeTime, formatDate } from '@/lib/utils'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'

const PROSPECT_STATUSES = ['NEW', 'TO_CONTACT', 'CONTACTED', 'INTERESTED', 'CLIENT', 'NOT_INTERESTED', 'ARCHIVED'] as const
const PROSPECT_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const
const PROSPECT_SOURCES = ['FACEBOOK_GROUP', 'FACEBOOK_COMMENT', 'FACEBOOK_MESSAGE', 'INSTAGRAM_COMMENT', 'INSTAGRAM_DM', 'INSTAGRAM_MENTION', 'REFERRAL', 'MANUAL', 'OTHER'] as const

const STATUS_LABELS = {
  NEW: 'Nouveau',
  TO_CONTACT: 'À contacter',
  CONTACTED: 'Contacté',
  INTERESTED: 'Intéressé',
  CLIENT: 'Client',
  NOT_INTERESTED: 'Non intéressé',
  ARCHIVED: 'Archivé',
}

const PRIORITY_LABELS = {
  LOW: 'Faible',
  MEDIUM: 'Moyenne',
  HIGH: 'Élevée',
  URGENT: 'Urgent',
}

const PRIORITY_COLORS = {
  LOW: 'text-gray-600 bg-gray-100',
  MEDIUM: 'text-blue-600 bg-blue-100',
  HIGH: 'text-orange-600 bg-orange-100',
  URGENT: 'text-red-600 bg-red-100',
}

const SOURCE_LABELS = {
  FACEBOOK_GROUP: 'Groupe Facebook',
  FACEBOOK_COMMENT: 'Commentaire Facebook',
  FACEBOOK_MESSAGE: 'Message Facebook',
  INSTAGRAM_COMMENT: 'Commentaire Instagram',
  INSTAGRAM_DM: 'DM Instagram',
  INSTAGRAM_MENTION: 'Mention Instagram',
  REFERRAL: 'Recommandation',
  MANUAL: 'Manuel',
  OTHER: 'Autre',
}

const mockProspects = [
  {
    id: '1',
    source: 'FACEBOOK_GROUP',
    sourceId: 'group_1',
    sourceUrl: 'https://facebook.com/groups/entrepreneurs-paris',
    name: 'Marie Dupont',
    username: 'marie.dupont',
    profileUrl: 'https://facebook.com/marie.dupont',
    avatarUrl: 'https://via.placeholder.com/100',
    email: 'marie@email.com',
    phone: '+33 6 12 34 56 78',
    company: 'StartupTech',
    position: 'CEO',
    description: 'Intéressée par nos services de marketing digital pour son lancement',
    status: 'INTERESTED',
    priority: 'HIGH',
    score: 85,
    tags: ['e-commerce', 'lancement', 'budget-validé'],
    notes: 'A répondu positivement au commentaire. Prête pour un call la semaine prochaine.',
    lastContactedAt: '2024-01-14T10:00:00Z',
    nextFollowUpAt: '2024-01-20T10:00:00Z',
    createdAt: '2024-01-10T14:00:00Z',
  },
  {
    id: '2',
    source: 'INSTAGRAM_COMMENT',
    sourceId: 'comment_123',
    sourceUrl: 'https://instagram.com/p/abc123',
    name: 'Pierre Martin',
    username: 'pierre.martin',
    profileUrl: 'https://instagram.com/pierre.martin',
    avatarUrl: 'https://via.placeholder.com/100',
    email: '',
    phone: '',
    company: 'Freelance',
    position: 'Développeur',
    description: 'A commenté sur notre post pour demander des infos sur nos tarifs',
    status: 'NEW',
    priority: 'MEDIUM',
    score: 60,
    tags: ['dev', 'tarifs'],
    notes: '',
    lastContactedAt: null,
    nextFollowUpAt: '2024-01-18T09:00:00Z',
    createdAt: '2024-01-15T16:00:00Z',
  },
  {
    id: '3',
    source: 'FACEBOOK_MESSAGE',
    sourceId: 'msg_456',
    sourceUrl: 'https://facebook.com/messages/t/789',
    name: 'Sophie Bernard',
    username: 'sophie.bernard',
    profileUrl: 'https://facebook.com/sophie.bernard',
    avatarUrl: 'https://via.placeholder.com/100',
    email: 'sophie@company.fr',
    phone: '+33 1 23 45 67 89',
    company: 'Agence Web',
    position: 'Directrice',
    description: 'Demande de partenariat pour ses clients',
    status: 'CONTACTED',
    priority: 'HIGH',
    score: 90,
    tags: ['partenariat', 'agence', 'b2b'],
    notes: 'Call effectué hier. Envoi proposition commerciale cette semaine.',
    lastContactedAt: '2024-01-15T14:00:00Z',
    nextFollowUpAt: '2024-01-22T10:00:00Z',
    createdAt: '2024-01-12T11:00:00Z',
  },
  {
    id: '4',
    source: 'REFERRAL',
    sourceId: 'ref_1',
    sourceUrl: '',
    name: 'Thomas Petit',
    username: '',
    profileUrl: '',
    avatarUrl: 'https://via.placeholder.com/100',
    email: 'thomas@email.com',
    phone: '',
    company: 'E-commerce',
    position: 'Fondateur',
    description: 'Recommandé par Marie Dupont',
    status: 'TO_CONTACT',
    priority: 'MEDIUM',
    score: 70,
    tags: ['recommandation', 'e-commerce'],
    notes: 'Contacter avant fin de semaine',
    lastContactedAt: null,
    nextFollowUpAt: '2024-01-17T14:00:00Z',
    createdAt: '2024-01-15T09:00:00Z',
  },
  {
    id: '5',
    source: 'INSTAGRAM_DM',
    sourceId: 'dm_789',
    sourceUrl: 'https://instagram.com/direct/t/789',
    name: 'Julie Moreau',
    username: 'julie.moreau',
    profileUrl: 'https://instagram.com/julie.moreau',
    avatarUrl: 'https://via.placeholder.com/100',
    email: '',
    phone: '',
    company: 'Influenceuse',
    position: 'Créatrice de contenu',
    description: 'Demande de collaboration sponsorisée',
    status: 'NOT_INTERESTED',
    priority: 'LOW',
    score: 20,
    tags: ['influence', 'collab'],
    notes: 'Budget trop bas pour nos critères',
    lastContactedAt: '2024-01-13T10:00:00Z',
    nextFollowUpAt: null,
    createdAt: '2024-01-11T15:00:00Z',
  },
]

const mockInteractions = [
  { id: '1', prospectId: '1', type: 'NOTE', content: 'Premier contact via commentaire groupe', createdAt: '2024-01-10T14:00:00Z' },
  { id: '2', prospectId: '1', type: 'MESSAGE', content: 'Réponse positive, demande de call', createdAt: '2024-01-11T10:00:00Z' },
  { id: '3', prospectId: '1', type: 'CALL', content: 'Call de 20min, présentation services', createdAt: '2024-01-14T10:00:00Z' },
  { id: '4', prospectId: '3', type: 'EMAIL', content: 'Envoi proposition commerciale', createdAt: '2024-01-15T16:00:00Z' },
]

export default function ProspectsPage() {
  const { profile } = useAuth()
  const [activeTab, setActiveTab] = React.useState('list')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('all')
  const [priorityFilter, setPriorityFilter] = React.useState('all')
  const [showAddProspect, setShowAddProspect] = React.useState(false)
  const [selectedProspect, setSelectedProspect] = React.useState<typeof mockProspects[0] | null>(null)
  const [newProspect, setNewProspect] = React.useState({
    source: 'MANUAL' as typeof PROSPECT_SOURCES[number],
    sourceUrl: '',
    name: '',
    username: '',
    profileUrl: '',
    email: '',
    phone: '',
    company: '',
    position: '',
    description: '',
    status: 'NEW' as typeof PROSPECT_STATUSES[number],
    priority: 'MEDIUM' as typeof PROSPECT_PRIORITIES[number],
    tags: '',
    notes: '',
  })

  const filteredProspects = mockProspects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter
    const matchesPriority = priorityFilter === 'all' || p.priority === priorityFilter
    return matchesSearch && matchesStatus && matchesPriority
  })

  const getPriorityColor = (priority: string) => PRIORITY_COLORS[priority as keyof typeof PRIORITY_COLORS] || ''

  const handleAddProspect = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Add prospect:', newProspect)
    setShowAddProspect(false)
    setNewProspect({ source: 'MANUAL', sourceUrl: '', name: '', username: '', profileUrl: '', email: '', phone: '', company: '', position: '', description: '', status: 'NEW', priority: 'MEDIUM', tags: '', notes: '' })
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Prospects & CRM</h1>
            <p className="text-muted-foreground">Gérez et qualifiez vos opportunités commerciales</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowAddProspect(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Ajouter un prospect
            </Button>
            <Button>
              <Sparkles className="h-4 w-4 mr-2" />
              Qualifier avec IA
            </Button>
          </div>
        </div>

        {/* Add Prospect Modal */}
        {showAddProspect && (
          <Dialog open={showAddProspect} onOpenChange={setShowAddProspect}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Nouveau prospect</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddProspect} className="space-y-4 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select value={newProspect.source} onValueChange={v => setNewProspect({...newProspect, source: v as any})}>
                    <SelectTrigger><SelectValue placeholder="Source" /></SelectTrigger>
                    <SelectContent>
                      {PROSPECT_SOURCES.map(src => (
                        <SelectItem key={src} value={src}>{SOURCE_LABELS[src]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input label="URL source" value={newProspect.sourceUrl} onChange={e => setNewProspect({...newProspect, sourceUrl: e.target.value})} placeholder="https://..." />
                </div>
                <Input label="Nom *" value={newProspect.name} onChange={e => setNewProspect({...newProspect, name: e.target.value})} required />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Email" value={newProspect.email} onChange={e => setNewProspect({...newProspect, email: e.target.value})} type="email" />
                  <Input label="Téléphone" value={newProspect.phone} onChange={e => setNewProspect({...newProspect, phone: e.target.value})} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Entreprise" value={newProspect.company} onChange={e => setNewProspect({...newProspect, company: e.target.value})} />
                  <Input label="Poste" value={newProspect.position} onChange={e => setNewProspect({...newProspect, position: e.target.value})} />
                </div>
                <Select value={newProspect.status} onValueChange={v => setNewProspect({...newProspect, status: v as any})}>
                  <SelectTrigger><SelectValue placeholder="Statut" /></SelectTrigger>
                  <SelectContent>
                    {PROSPECT_STATUSES.map(s => (
                      <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={newProspect.priority} onValueChange={v => setNewProspect({...newProspect, priority: v as any})}>
                  <SelectTrigger><SelectValue placeholder="Priorité" /></SelectTrigger>
                  <SelectContent>
                    {PROSPECT_PRIORITIES.map(p => (
                      <SelectItem key={p} value={p}>{PRIORITY_LABELS[p]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input label="Tags (séparés par virgules)" value={newProspect.tags} onChange={e => setNewProspect({...newProspect, tags: e.target.value})} />
                <Textarea label="Description" value={newProspect.description} onChange={e => setNewProspect({...newProspect, description: e.target.value})} />
                <Textarea label="Notes" value={newProspect.notes} onChange={e => setNewProspect({...newProspect, notes: e.target.value})} />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setShowAddProspect(false)}>Annuler</Button>
                  <Button type="submit">Créer</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}

        {/* Prospect Detail Modal */}
        {selectedProspect && (
          <Dialog open={!!selectedProspect} onOpenChange={open => !open && setSelectedProspect(null)}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between">
                  <span>{selectedProspect.name}</span>
                  <Badge className={cn('gap-1', getPriorityColor(selectedProspect.priority))}>
                    {PRIORITY_LABELS[selectedProspect.priority as keyof typeof PRIORITY_LABELS]}
                  </Badge>
                </DialogTitle>
              </DialogHeader>
              <div className="p-4 space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Statut</p>
                    <Select value={selectedProspect.status} onValueChange={v => setSelectedProspect({...selectedProspect!, status: v as any})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {PROSPECT_STATUSES.map(s => (
                          <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Priorité</p>
                    <Select value={selectedProspect.priority} onValueChange={v => setSelectedProspect({...selectedProspect!, priority: v as any})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {PROSPECT_PRIORITIES.map(p => (
                          <SelectItem key={p} value={p}>{PRIORITY_LABELS[p]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {selectedProspect.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <a href={`mailto:${selectedProspect.email}`} className="text-primary hover:underline">{selectedProspect.email}</a>
                    </div>
                  )}
                  {selectedProspect.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <a href={`tel:${selectedProspect.phone}`} className="text-primary hover:underline">{selectedProspect.phone}</a>
                    </div>
                  )}
                  {selectedProspect.company && (
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedProspect.company}</span>
                    </div>
                  )}
                  {selectedProspect.position && (
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedProspect.position}</span>
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">Description</p>
                  <p className="text-sm">{selectedProspect.description || '—'}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">Notes</p>
                  <p className="text-sm">{selectedProspect.notes || '—'}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">Tags</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedProspect.tags.map((tag, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{tag}</Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm font-medium mb-3">Interactions récentes</p>
                  <div className="space-y-2">
                    {mockInteractions.filter(i => i.prospectId === selectedProspect.id).map(interaction => (
                      <div key={interaction.id} className="p-3 rounded-lg border bg-muted/50">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-xs">{interaction.type}</Badge>
                          <span className="text-xs text-muted-foreground">{formatRelativeTime(interaction.createdAt)}</span>
                        </div>
                        <p className="text-sm">{interaction.content}</p>
                      </div>
                    ))}
                    {mockInteractions.filter(i => i.prospectId === selectedProspect.id).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">Aucune interaction</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t">
                  <Button variant="outline" size="sm" className="flex-1">
                    <MessageSquare className="h-4 w-4 mr-1" />
                    Message
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <PhoneCall className="h-4 w-4 mr-1" />
                    Appeler
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <MailIcon className="h-4 w-4 mr-1" />
                    Email
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Calendar className="h-4 w-4 mr-1" />
                    RDV
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Stats Row */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'Total', value: mockProspects.length, icon: UserPlus, color: 'text-primary' },
            { label: 'Nouveaux', value: mockProspects.filter(p => p.status === 'NEW').length, icon: UserPlus, color: 'text-blue-600' },
            { label: 'À contacter', value: mockProspects.filter(p => p.status === 'TO_CONTACT').length, icon: MessageSquare, color: 'text-orange-600' },
            { label: 'Intéressés', value: mockProspects.filter(p => p.status === 'INTERESTED').length, icon: Star, color: 'text-green-600' },
            { label: 'Clients', value: mockProspects.filter(p => p.status === 'CLIENT').length, icon: Building, color: 'text-purple-600' },
          ].map((stat, i) => (
            <Card key={i} className="card-hover">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                  <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center', `${stat.color}/10`)}>
                    <stat.icon className={cn('h-5 w-5', stat.color)} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher prospects..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[160px]"><SelectValue placeholder="Statut" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    {PROSPECT_STATUSES.map(s => <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-[160px]"><SelectValue placeholder="Priorité" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    {PROSPECT_PRIORITIES.map(p => <SelectItem key={p} value={p}>{PRIORITY_LABELS[p]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prospects List */}
        <div className="space-y-3">
          {filteredProspects.map(prospect => (
            <ProspectCard key={prospect.id} prospect={prospect} onClick={() => setSelectedProspect(prospect)} />
          ))}
          {filteredProspects.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <UserPlus className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Aucun prospect</h3>
                <p className="text-muted-foreground mb-6">Ajoutez votre premier prospect ou importez depuis vos réseaux sociaux.</p>
                <Button onClick={() => setShowAddProspect(true)}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Ajouter un prospect
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

function ProspectCard({ prospect, onClick }: { prospect: typeof mockProspects[0]; onClick: () => void }) {
  return (
    <Card className="card-hover cursor-pointer" onClick={onClick}>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden">
            {prospect.avatarUrl ? (
              <img src={prospect.avatarUrl} alt={prospect.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-xl font-medium text-muted-foreground">{prospect.name.charAt(0)}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="font-semibold truncate">{prospect.name}</h3>
              <Badge variant="outline" className="gap-1">
                {SOURCE_LABELS[prospect.source as keyof typeof SOURCE_LABELS]}
              </Badge>
              <Badge className={cn('gap-1', getPriorityColor(prospect.priority))}>
                {PRIORITY_LABELS[prospect.priority as keyof typeof PRIORITY_LABELS]}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground truncate">{prospect.company || prospect.position || '—'}</p>
            <p className="text-xs text-muted-foreground truncate mt-1">{prospect.description}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {prospect.tags.slice(0, 3).map((tag, i) => (
                <Badge key={i} variant="outline" className="text-xs">{tag}</Badge>
              ))}
              {prospect.tags.length > 3 && <Badge variant="outline" className="text-xs">+{prospect.tags.length - 3}</Badge>}
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <Badge variant="outline">{STATUS_LABELS[prospect.status as keyof typeof STATUS_LABELS]}</Badge>
            <p className="text-xs text-muted-foreground mt-1">Score: {prospect.score}%</p>
            {prospect.nextFollowUpAt && (
              <p className="text-xs text-orange-600 mt-1">
                <Calendar className="h-3 w-3 inline mr-1" />
                Suivi: {formatDate(prospect.nextFollowUpAt, 'short')}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function getPriorityColor(priority: string) {
  return PRIORITY_COLORS[priority as keyof typeof PRIORITY_COLORS] || ''
}