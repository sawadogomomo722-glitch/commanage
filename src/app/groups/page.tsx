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
  Users,
  Plus,
  Search,
  Filter,
  Star,
  MapPin,
  Tag,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  ExternalLink,
  Loader2,
  Sparkles,
  Brain,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { cn, formatNumber, formatRelativeTime } from '@/lib/utils'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui'

const GROUP_CATEGORIES = ['SALES', 'ENTREPRENEURS', 'LOCAL', 'NICHE', 'NETWORKING', 'SUPPORT', 'OTHER'] as const
const GROUP_CATEGORY_LABELS = {
  SALES: 'Vente & Commerce',
  ENTREPRENEURS: 'Entrepreneurs',
  LOCAL: 'Local / Ville',
  NICHE: 'Niche Spécifique',
  NETWORKING: 'Networking',
  SUPPORT: 'Support & Entraide',
  OTHER: 'Autre',
}

const mockGroups = [
  {
    id: '1',
    name: 'Entrepreneurs Paris',
    description: 'Groupe d\'entraide pour entrepreneurs parisiens',
    url: 'https://facebook.com/groups/entrepreneurs-paris',
    category: 'ENTREPRENEURS' as const,
    status: 'ACTIVE' as const,
    relevanceScore: 92,
    memberCount: 15400,
    isPrivate: true,
    location: 'Paris, France',
    keywords: ['entrepreneuriat', 'startup', 'business', 'paris'],
    notes: 'Très actif, bons contacts',
    lastAnalyzedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Vente Immobilier France',
    description: 'Annonces et conseils pour la vente immobilière',
    url: 'https://facebook.com/groups/vente-immo-france',
    category: 'SALES' as const,
    status: 'ACTIVE' as const,
    relevanceScore: 78,
    memberCount: 45200,
    isPrivate: true,
    location: 'France',
    keywords: ['immobilier', 'vente', 'achat', 'investissement'],
    notes: 'Gros volume, modération stricte',
    lastAnalyzedAt: '2024-01-14T14:00:00Z',
  },
  {
    id: '3',
    name: 'Marketing Digital Lyon',
    description: 'Échange sur le marketing digital à Lyon',
    url: 'https://facebook.com/groups/marketing-lyon',
    category: 'NICHE' as const,
    status: 'PENDING_REVIEW' as const,
    relevanceScore: 85,
    memberCount: 3200,
    isPrivate: true,
    location: 'Lyon, France',
    keywords: ['marketing', 'digital', 'seo', 'lyon'],
    notes: 'En attente d\'acceptation',
    lastAnalyzedAt: '2024-01-13T09:00:00Z',
  },
  {
    id: '4',
    name: 'Freelances Tech France',
    description: 'Communauté de freelances tech en France',
    url: 'https://facebook.com/groups/freelances-tech-france',
    category: 'NETWORKING' as const,
    status: 'ACTIVE' as const,
    relevanceScore: 88,
    memberCount: 8900,
    isPrivate: true,
    location: 'France',
    keywords: ['freelance', 'tech', 'développement', 'remote'],
    notes: 'Beaucoup de missions postées',
    lastAnalyzedAt: '2024-01-12T16:00:00Z',
  },
]

const mockSearches = [
  {
    id: '1',
    query: 'entrepreneurs paris',
    filters: { category: 'ENTREPRENEURS', location: 'Paris' },
    results: 12,
    status: 'COMPLETED',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    query: 'marketing digital',
    filters: { category: 'NICHE' },
    results: 8,
    status: 'COMPLETED',
    createdAt: '2024-01-14T14:00:00Z',
  },
]

export default function GroupsPage() {
  const { profile } = useAuth()
  const [activeTab, setActiveTab] = React.useState('saved')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [categoryFilter, setCategoryFilter] = React.useState('all')
  const [showAddGroup, setShowAddGroup] = React.useState(false)
  const [newGroup, setNewGroup] = React.useState({
    name: '',
    url: '',
    category: 'ENTREPRENEURS' as const,
    description: '',
    location: '',
    keywords: '',
    notes: '',
  })

  const filteredGroups = mockGroups.filter(group => {
    const matchesSearch = group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      group.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      group.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = categoryFilter === 'all' || group.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const handleAddGroup = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Call API to add group
    console.log('Add group:', newGroup)
    setShowAddGroup(false)
    setNewGroup({ name: '', url: '', category: 'ENTREPRENEURS', description: '', location: '', keywords: '', notes: '' })
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Groupes Facebook</h1>
            <p className="text-muted-foreground">Recherchez, sauvegardez et analysez des groupes pertinents</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowAddGroup(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un groupe
            </Button>
            <Button variant="secondary" onClick={() => setActiveTab('search')}>
              <Search className="h-4 w-4 mr-2" />
              Rechercher
            </Button>
            <Button>
              <Sparkles className="h-4 w-4 mr-2" />
              Suggestions IA
            </Button>
          </div>
        </div>

        {/* Add Group Modal */}
        {showAddGroup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <CardHeader>
                <CardTitle>Ajouter un groupe Facebook</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddGroup} className="space-y-4">
                  <Input label="Nom du groupe" value={newGroup.name} onChange={e => setNewGroup({...newGroup, name: e.target.value})} required />
                  <Input label="URL du groupe" value={newGroup.url} onChange={e => setNewGroup({...newGroup, url: e.target.value})} placeholder="https://facebook.com/groups/..." required />
                  <Select value={newGroup.category} onValueChange={v => setNewGroup({...newGroup, category: v as any})}>
                    <SelectTrigger><SelectValue placeholder="Catégorie" /></SelectTrigger>
                    <SelectContent>
                      {GROUP_CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{GROUP_CATEGORY_LABELS[cat]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input label="Localisation" value={newGroup.location} onChange={e => setNewGroup({...newGroup, location: e.target.value})} placeholder="Ville, Pays" />
                  <Textarea label="Description" value={newGroup.description} onChange={e => setNewGroup({...newGroup, description: e.target.value})} />
                  <Input label="Mots-clés (séparés par des virgules)" value={newGroup.keywords} onChange={e => setNewGroup({...newGroup, keywords: e.target.value})} />
                  <Textarea label="Notes" value={newGroup.notes} onChange={e => setNewGroup({...newGroup, notes: e.target.value})} />
                  <div className="flex gap-2 justify-end pt-4">
                    <Button type="button" variant="outline" onClick={() => setShowAddGroup(false)}>Annuler</Button>
                    <Button type="submit">Ajouter</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="saved">Mes groupes ({mockGroups.length})</TabsTrigger>
            <TabsTrigger value="search">Recherche assistée</TabsTrigger>
            <TabsTrigger value="history">Historique recherches ({mockSearches.length})</TabsTrigger>
            <TabsTrigger value="opportunities">Opportunités</TabsTrigger>
          </TabsList>

          {/* Saved Groups Tab */}
          <TabsContent value="saved">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher dans mes groupes..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Toutes catégories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes catégories</SelectItem>
                    {GROUP_CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{GROUP_CATEGORY_LABELS[cat]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredGroups.map(group => (
                  <GroupCard key={group.id} group={group} />
                ))}
                {filteredGroups.length === 0 && (
                  <div className="md:col-span-2 lg:col-span-3">
                    <Card>
                      <CardContent className="p-12 text-center">
                        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-medium mb-2">Aucun groupe trouvé</h3>
                        <p className="text-muted-foreground mb-6">Ajoutez votre premier groupe ou lancez une recherche.</p>
                        <Button onClick={() => setShowAddGroup(true)}>
                          <Plus className="h-4 w-4 mr-2" />
                          Ajouter un groupe
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Search Tab */}
          <TabsContent value="search">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-purple-600" />
                  Recherche assistée par IA
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 rounded-lg bg-purple-50 border border-purple-200">
                  <p className="text-sm text-purple-800">
                    <strong>Comment ça marche :</strong> Décrivez ce que vous cherchez en langage naturel.
                    L'IA va suggérer des mots-clés, des catégories et des filtres optimaux pour trouver les meilleurs groupes.
                  </p>
                </div>

                <div className="space-y-4">
                  <Textarea
                    label="Que recherchez-vous ?"
                    placeholder="Ex: Groupes d'entrepreneurs e-commerce à Paris pour trouver des fournisseurs dropshipping"
                    rows={3}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Catégorie suggérée" /></SelectTrigger>
                      <SelectContent>
                        {GROUP_CATEGORIES.map(cat => (
                          <SelectItem key={cat} value={cat}>{GROUP_CATEGORY_LABELS[cat]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input label="Localisation" placeholder="Ville, région, pays" />
                  </div>

                  <div className="flex gap-2">
                    <Button>
                      <Search className="h-4 w-4 mr-2" />
                      Lancer la recherche
                    </Button>
                    <Button variant="outline">
                      <Brain className="h-4 w-4 mr-2" />
                      Suggestions IA
                    </Button>
                  </div>
                </div>

                {/* Search Results Preview */}
                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-3">Résultats récents</h4>
                  <div className="space-y-3">
                    {mockSearches.map(search => (
                      <SearchResultCard key={search.id} search={search} />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <div className="space-y-4">
              {mockSearches.map(search => (
                <SearchResultCard key={search.id} search={search} showDetails />
              ))}
              {mockSearches.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">Aucune recherche</h3>
                    <p className="text-muted-foreground">Vos recherches apparaîtront ici.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Opportunities Tab */}
          <TabsContent value="opportunities">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <Star className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">Opportunités détectées</h3>
                <p className="text-muted-foreground mb-6">
                  L'IA analyse vos groupes sauvegardés pour détecter des opportunités commerciales :
                  demandes de devis, appels d'offres, partenariats, etc.
                </p>
                <Badge variant="outline" className="gap-1">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Analyse en cours...
                </Badge>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}

function GroupCard({ group }: { group: typeof mockGroups[0] }) {
  const statusConfig = {
    ACTIVE: { label: 'Actif', variant: 'success' as const },
    ARCHIVED: { label: 'Archivé', variant: 'secondary' as const },
    BLOCKED: { label: 'Bloqué', variant: 'destructive' as const },
    PENDING_REVIEW: { label: 'En attente', variant: 'warning' as const },
  }

  const config = statusConfig[group.status]

  return (
    <Card className="card-hover h-full flex flex-col">
      <CardContent className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-2">
          <Badge variant={config.variant}>{config.label}</Badge>
          <Badge variant="outline" className="gap-1">
            <Star className="h-3 w-3" />
            {group.relevanceScore}%
          </Badge>
        </div>
        <h3 className="font-semibold mb-1 truncate">{group.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{group.description}</p>

        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
          <span className="flex items-center gap-1">
            <ExternalLink className="h-3 w-3" />
            {formatNumber(group.memberCount)} membres
          </span>
          {group.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {group.location}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Tag className="h-3 w-3" />
            {GROUP_CATEGORY_LABELS[group.category]}
          </span>
        </div>

        <div className="flex flex-wrap gap-1 mb-3">
          {group.keywords.slice(0, 4).map((kw, i) => (
            <Badge key={i} variant="outline" className="text-xs">{kw}</Badge>
          ))}
          {group.keywords.length > 4 && (
            <Badge variant="outline" className="text-xs">+{group.keywords.length - 4}</Badge>
          )}
        </div>

        <div className="mt-auto pt-3 border-t flex gap-2">
          <Button variant="ghost" size="sm" className="flex-1" asChild>
            <a href={group.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-3 w-3 mr-1" />
              Voir
            </a>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem>
                <Edit className="h-4 w-4 mr-2" />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Star className="h-4 w-4 mr-2" />
                Analyser avec l'IA
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  )
}

function SearchResultCard({ search, showDetails }: { search: typeof mockSearches[0]; showDetails?: boolean }) {
  return (
    <Card className="card-hover">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <code className="text-sm bg-muted px-2 py-1 rounded">{search.query}</code>
              <Badge variant={search.status === 'COMPLETED' ? 'success' : 'outline'}>
                {search.results} résultats
              </Badge>
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              {search.filters.category && (
                <Badge variant="outline">{GROUP_CATEGORY_LABELS[search.filters.category as keyof typeof GROUP_CATEGORY_LABELS]}</Badge>
              )}
              {search.filters.location && (
                <Badge variant="outline">
                  <MapPin className="h-3 w-3 mr-1" />
                  {search.filters.location}
                </Badge>
              )}
            </div>
            {showDetails && (
              <p className="text-xs text-muted-foreground mt-2">
                Recherchée le {new Date(search.createdAt).toLocaleString('fr-FR')}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm">Voir résultats</Button>
            <Button variant="ghost" size="sm">Relancer</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}