'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui'
import { Button } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui'
import { Input } from '@/components/ui'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import {
  FileText,
  Plus,
  Search,
  Filter,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Edit,
  Trash2,
  Copy,
  Eye,
  Facebook,
  Instagram,
  MoreVertical,
  ChevronDown,
  Video,
  Grid,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { cn, formatRelativeTime, formatDate } from '@/lib/utils'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui'
import Link from 'next/link'

const mockPosts = [
  {
    id: '1',
    platform: 'BOTH',
    status: 'PUBLISHED',
    content: { facebookText: 'Nouveau lancement ! 🚀 Notre produit révolutionnaire est enfin disponible...', instagramText: 'Nouveau lancement ! 🚀✨ #lancement #produit #innovation' },
    media: [{ type: 'IMAGE', url: 'https://via.placeholder.com/400' }],
    scheduledAt: null,
    publishedAt: '2024-01-15T10:00:00Z',
    accounts: { facebook: 'Ma Page Entreprise', instagram: 'Mon Compte Pro' },
  },
  {
    id: '2',
    platform: 'FACEBOOK',
    status: 'SCHEDULED',
    content: { facebookText: 'Conseils de la semaine : comment optimiser votre productivité...' },
    media: [],
    scheduledAt: '2024-01-20T09:00:00Z',
    publishedAt: null,
    accounts: { facebook: 'Ma Page Entreprise' },
  },
  {
    id: '3',
    platform: 'INSTAGRAM',
    status: 'DRAFT',
    content: { instagramText: 'Behind the scenes 📸 Voici comment nous créons nos produits...' },
    media: [{ type: 'CAROUSEL', url: 'https://via.placeholder.com/400' }, { type: 'IMAGE', url: 'https://via.placeholder.com/400' }],
    scheduledAt: null,
    publishedAt: null,
    accounts: { instagram: 'Ma Marque' },
  },
  {
    id: '4',
    platform: 'BOTH',
    status: 'FAILED',
    content: { facebookText: 'Test publication...', instagramText: 'Test publication...' },
    media: [],
    scheduledAt: '2024-01-10T14:00:00Z',
    publishedAt: null,
    accounts: { facebook: 'Page Secondaire', instagram: 'Mon Compte Pro' },
    error: 'Token expiré pour la Page Secondaire',
  },
]

const statusConfig = {
  DRAFT: { label: 'Brouillon', variant: 'secondary' as const, icon: FileText },
  SCHEDULED: { label: 'Programmée', variant: 'outline' as const, icon: Clock },
  PUBLISHING: { label: 'Publication...', variant: 'default' as const, icon: Loader2 },
  PUBLISHED: { label: 'Publiée', variant: 'success' as const, icon: CheckCircle },
  FAILED: { label: 'Échec', variant: 'destructive' as const, icon: AlertCircle },
  CANCELLED: { label: 'Annulée', variant: 'secondary' as const, icon: XCircle },
}

const platformIcons = {
  FACEBOOK: Facebook,
  INSTAGRAM: Instagram,
  BOTH: [Facebook, Instagram],
}

const getPlatformIcons = (platform: string) => {
  if (platform === 'BOTH') return [Facebook, Instagram]
  if (platform === 'FACEBOOK') return [Facebook]
  return [Instagram]
}

export default function PostsPage() {
  const { profile } = useAuth()
  const [activeTab, setActiveTab] = React.useState('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('all')
  const [platformFilter, setPlatformFilter] = React.useState('all')

  const filteredPosts = mockPosts.filter(post => {
    const matchesSearch = post.content.facebookText?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.instagramText?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || post.status === statusFilter
    const matchesPlatform = platformFilter === 'all' || post.platform === platformFilter
    return matchesSearch && matchesStatus && matchesPlatform
  })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Publications</h1>
            <p className="text-muted-foreground">Créez, programmez et gérez vos posts Facebook & Instagram</p>
          </div>
          <Button asChild>
            <Link href="/posts/new">
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle publication
            </Link>
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher dans les publications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Tous les statuts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="DRAFT">Brouillon</SelectItem>
                    <SelectItem value="SCHEDULED">Programmée</SelectItem>
                    <SelectItem value="PUBLISHED">Publiée</SelectItem>
                    <SelectItem value="FAILED">Échec</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={platformFilter} onValueChange={setPlatformFilter}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Toutes plateformes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes plateformes</SelectItem>
                    <SelectItem value="FACEBOOK">Facebook</SelectItem>
                    <SelectItem value="INSTAGRAM">Instagram</SelectItem>
                    <SelectItem value="BOTH">Les deux</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">Toutes ({mockPosts.length})</TabsTrigger>
            <TabsTrigger value="draft">Brouillons ({mockPosts.filter(p => p.status === 'DRAFT').length})</TabsTrigger>
            <TabsTrigger value="scheduled">Programmées ({mockPosts.filter(p => p.status === 'SCHEDULED').length})</TabsTrigger>
            <TabsTrigger value="published">Publiées ({mockPosts.filter(p => p.status === 'PUBLISHED').length})</TabsTrigger>
            <TabsTrigger value="failed">Échecs ({mockPosts.filter(p => p.status === 'FAILED').length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <div className="space-y-4">
              {filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
              {filteredPosts.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">Aucune publication trouvée</h3>
                    <p className="text-muted-foreground">Essayez de modifier vos filtres ou créez une nouvelle publication.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="draft">
            <PostList posts={mockPosts.filter(p => p.status === 'DRAFT')} />
          </TabsContent>
          <TabsContent value="scheduled">
            <PostList posts={mockPosts.filter(p => p.status === 'SCHEDULED')} />
          </TabsContent>
          <TabsContent value="published">
            <PostList posts={mockPosts.filter(p => p.status === 'PUBLISHED')} />
          </TabsContent>
          <TabsContent value="failed">
            <PostList posts={mockPosts.filter(p => p.status === 'FAILED')} />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}

function PostCard({ post }: { post: typeof mockPosts[0] }) {
  const config = statusConfig[post.status as keyof typeof statusConfig]
  const PlatformIcons = getPlatformIcons(post.platform)

  return (
    <Card className="card-hover">
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Platform badges */}
          <div className="flex flex-col gap-1 flex-shrink-0">
            {PlatformIcons.map((Icon, i) => (
              <div key={i} className="h-8 w-8 rounded-lg flex items-center justify-center bg-muted">
                <Icon className="h-4 w-4" />
              </div>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <Badge variant={config.variant} className="gap-1">
                    <config.icon className="h-3 w-3" />
                    {config.label}
                  </Badge>
                  {post.platform === 'BOTH' && (
                    <Badge variant="outline" className="gap-1">
                      <Facebook className="h-3 w-3" />
                      <Instagram className="h-3 w-3" />
                    </Badge>
                  )}
                </div>
                <p className="text-sm line-clamp-2 text-foreground">
                  {post.content.facebookText || post.content.instagramText}
                </p>
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    {post.accounts.facebook && (
                      <>
                        <Facebook className="h-3 w-3" />
                        {post.accounts.facebook}
                      </>
                    )}
                    {post.accounts.instagram && (
                      <>
                        <Instagram className="h-3 w-3" />
                        {post.accounts.instagram}
                      </>
                    )}
                  </span>
                  {post.scheduledAt && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Programmée le {formatDate(post.scheduledAt, 'datetime')}
                    </span>
                  )}
                  {post.publishedAt && (
                    <span className="flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Publiée le {formatRelativeTime(post.publishedAt)}
                    </span>
                  )}
                </div>
                {post.error && (
                  <div className="mt-2 p-2 rounded bg-destructive/10 border border-destructive/20">
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {post.error}
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href={`/posts/${post.id}/edit`}>
                      <Edit className="h-4 w-4 mr-2" />
                      Modifier
                    </Link>
                  </DropdownMenuItem>
                  {post.status === 'DRAFT' && (
                    <DropdownMenuItem asChild>
                      <Link href={`/posts/${post.id}/schedule`}>
                        <Clock className="h-4 w-4 mr-2" />
                        Programmer
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {post.status === 'SCHEDULED' && (
                    <DropdownMenuItem className="text-destructive">
                      <XCircle className="h-4 w-4 mr-2" />
                      Annuler la programmation
                    </DropdownMenuItem>
                  )}
                  {post.status === 'PUBLISHED' && (
                    <DropdownMenuItem>
                      <Copy className="h-4 w-4 mr-2" />
                      Dupliquer
                    </DropdownMenuItem>
                  )}
                  {post.status === 'FAILED' && (
                    <DropdownMenuItem>
                      <Loader2 className="h-4 w-4 mr-2" />
                      Réessayer
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Media preview */}
            {post.media && post.media.length > 0 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                {post.media.slice(0, 4).map((media, i) => (
                  <div key={i} className="h-20 w-20 rounded-lg bg-muted flex-shrink-0 relative">
                    {media.type === 'VIDEO' && (
                      <Video className="h-5 w-5 text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    )}
                    {media.type === 'CAROUSEL' && (
                      <Grid className="h-5 w-5 text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    )}
                  </div>
                ))}
                {post.media.length > 4 && (
                  <div className="h-20 w-20 rounded-lg bg-muted flex-shrink-0 flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">+{post.media.length - 4}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function PostList({ posts }: { posts: typeof mockPosts }) {
  if (posts.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Aucune publication</h3>
          <p className="text-muted-foreground">Aucune publication dans cette catégorie.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  )
}