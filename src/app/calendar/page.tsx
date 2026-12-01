'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui'
import { Button } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import {
  Calendar,
  Plus,
  ChevronLeft,
  ChevronRight,
  Facebook,
  Instagram,
  MoreVertical,
  Edit,
  Trash2,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Eye,
  ExternalLink,
  FileText,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { cn, formatDate, formatRelativeTime } from '@/lib/utils'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui'
import Link from 'next/link'
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isSameDay, format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

const mockScheduledPosts = [
  {
    id: '1',
    platform: 'BOTH',
    status: 'SCHEDULED',
    content: { facebookText: 'Conseils marketing de la semaine...', instagramText: 'Conseils marketing 📈 #marketing #tips' },
    media: [{ type: 'IMAGE', url: 'https://via.placeholder.com/400' }],
    scheduledAt: '2024-01-20T09:00:00Z',
    accounts: { facebook: 'Ma Page Entreprise', instagram: 'Mon Compte Pro' },
  },
  {
    id: '2',
    platform: 'FACEBOOK',
    status: 'SCHEDULED',
    content: { facebookText: 'Lancement de notre nouvelle fonctionnalité !' },
    media: [],
    scheduledAt: '2024-01-22T14:00:00Z',
    accounts: { facebook: 'Page Secondaire' },
  },
  {
    id: '3',
    platform: 'INSTAGRAM',
    status: 'PUBLISHED',
    content: { instagramText: 'Behind the scenes 📸' },
    media: [{ type: 'CAROUSEL', url: 'https://via.placeholder.com/400' }],
    scheduledAt: '2024-01-15T10:00:00Z',
    publishedAt: '2024-01-15T10:05:00Z',
    accounts: { instagram: 'Ma Marque' },
  },
  {
    id: '4',
    platform: 'BOTH',
    status: 'SCHEDULED',
    content: { facebookText: 'Témoignage client', instagramText: 'Témoignage client ⭐' },
    media: [{ type: 'VIDEO', url: 'https://via.placeholder.com/400' }],
    scheduledAt: '2024-01-25T11:00:00Z',
    accounts: { facebook: 'Ma Page Entreprise', instagram: 'Mon Compte Pro' },
  },
]

export default function CalendarPage() {
  const { profile } = useAuth()
  const [currentDate, setCurrentDate] = React.useState(new Date())
  const [view, setView] = React.useState<'month' | 'week' | 'day'>('month')
  const [platformFilter, setPlatformFilter] = React.useState<'all' | 'facebook' | 'instagram' | 'both'>('all')
  const [statusFilter, setStatusFilter] = React.useState<'all' | 'scheduled' | 'published' | 'draft' | 'failed'>('all')

  const filteredPosts = mockScheduledPosts.filter(post => {
    const postDate = new Date(post.scheduledAt || post.publishedAt || '')
    const matchesPlatform = platformFilter === 'all' ||
      (platformFilter === 'facebook' && (post.platform === 'FACEBOOK' || post.platform === 'BOTH')) ||
      (platformFilter === 'instagram' && (post.platform === 'INSTAGRAM' || post.platform === 'BOTH')) ||
      (platformFilter === 'both' && post.platform === 'BOTH')
    const matchesStatus = statusFilter === 'all' || post.status.toLowerCase() === statusFilter

    if (view === 'month') {
      return matchesPlatform && matchesStatus && isSameMonth(postDate, currentDate)
    } else if (view === 'week') {
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 })
      const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 })
      return matchesPlatform && matchesStatus && postDate >= weekStart && postDate <= weekEnd
    } else {
      return matchesPlatform && matchesStatus && isSameDay(postDate, currentDate)
    }
  })

  const getPostsForDay = (date: Date) => {
    return filteredPosts.filter(post => {
      const postDate = new Date(post.scheduledAt || post.publishedAt || '')
      return isSameDay(postDate, date)
    })
  }

  const getDaysInMonth = (date: Date) => {
    const start = startOfWeek(startOfMonth(date), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(date), { weekStartsOn: 1 })
    const days: Date[] = []
    let current = start
    while (current <= end) {
      days.push(current)
      current = addDays(current, 1)
    }
    return days
  }

  const getWeekDays = (date: Date) => {
    const start = startOfWeek(date, { weekStartsOn: 1 })
    return Array.from({ length: 7 }, (_, i) => addDays(start, i))
  }

  const navigateMonth = (direction: number) => {
    setCurrentDate(addMonths(currentDate, direction))
  }

  const navigateWeek = (direction: number) => {
    setCurrentDate(addDays(currentDate, direction * 7))
  }

  const navigateDay = (direction: number) => {
    setCurrentDate(addDays(currentDate, direction))
  }

  const today = new Date()
  const isCurrentMonth = isSameMonth(currentDate, today)
  const isCurrentWeek = today >= startOfWeek(currentDate, { weekStartsOn: 1 }) && today <= endOfWeek(currentDate, { weekStartsOn: 1 })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Calendrier</h1>
            <p className="text-muted-foreground">Planifiez et visualisez vos publications</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/posts/new">
                <Plus className="h-4 w-4 mr-2" />
                Nouvelle publication
              </Link>
            </Button>
          </div>
        </div>

        {/* Toolbar */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {/* Navigation */}
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={() => view === 'month' ? navigateMonth(-1) : view === 'week' ? navigateWeek(-1) : navigateDay(-1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="px-4 text-center min-w-[150px]">
                  {view === 'month' && format(currentDate, 'MMMM yyyy', { locale: fr })}
                  {view === 'week' && `${format(startOfWeek(currentDate, { weekStartsOn: 1 }), 'dd MMM', { locale: fr })} - ${format(endOfWeek(currentDate, { weekStartsOn: 1 }), 'dd MMM yyyy', { locale: fr })}`}
                  {view === 'day' && format(currentDate, 'EEEE dd MMMM yyyy', { locale: fr })}
                </div>
                <Button variant="outline" size="icon" onClick={() => view === 'month' ? navigateMonth(1) : view === 'week' ? navigateWeek(1) : navigateDay(1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
                  <Calendar className="h-4 w-4 mr-1" />
                  Aujourd'hui
                </Button>
              </div>

              {/* View Selector */}
              <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
                {(['month', 'week', 'day'] as const).map(v => (
                  <Button
                    key={v}
                    variant={view === v ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setView(v)}
                    className="gap-1"
                  >
                    {v === 'month' && <Calendar className="h-3 w-3" />}
                    {v === 'week' && <Calendar className="h-3 w-3" />}
                    {v === 'day' && <Clock className="h-3 w-3" />}
                    <span className="hidden sm:inline">{v === 'month' ? 'Mois' : v === 'week' ? 'Semaine' : 'Jour'}</span>
                  </Button>
                ))}
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-2">
                <Select value={platformFilter} onValueChange={v => setPlatformFilter(v as 'all' | 'facebook' | 'instagram' | 'both')}>
                  <SelectTrigger className="w-[140px]"><SelectValue placeholder="Plateforme" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    <SelectItem value="facebook"><Facebook className="h-3 w-3 mr-2 text-blue-600" /> Facebook</SelectItem>
                    <SelectItem value="instagram"><Instagram className="h-3 w-3 mr-2 text-pink-600" /> Instagram</SelectItem>
                    <SelectItem value="both"><Facebook className="h-3 w-3 mr-1 text-blue-600" /><Instagram className="h-3 w-3 ml-1 text-pink-600" /> Les deux</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={v => setStatusFilter(v as 'all' | 'scheduled' | 'published' | 'draft' | 'failed')}>
                  <SelectTrigger className="w-[140px]"><SelectValue placeholder="Statut" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="scheduled">Programmées</SelectItem>
                    <SelectItem value="published">Publiées</SelectItem>
                    <SelectItem value="draft">Brouillons</SelectItem>
                    <SelectItem value="failed">Échecs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Calendar View */}
        {view === 'month' && (
          <Card>
            <CardContent className="p-0">
              <div className="grid grid-cols-7 border-t border-l">
                {/* Weekday Headers */}
                {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day, i) => (
                  <div key={i} className="p-2 text-center text-sm font-medium text-muted-foreground bg-muted/50 border-b border-r">
                    {day}
                  </div>
                ))}
                {/* Days */}
                {getDaysInMonth(currentDate).map((day, index) => {
                  const posts = getPostsForDay(day)
                  const isCurrent = isSameMonth(day, currentDate)
                  const isToday = isSameDay(day, today)
                  return (
                    <div
                      key={index}
                      className={cn(
                        'min-h-[120px] p-2 border-b border-r relative',
                        !isCurrent && 'bg-muted/30 text-muted-foreground',
                        isToday && 'bg-primary/10'
                      )}
                    >
                      <div className={cn('text-sm font-medium', isToday && 'text-primary')}>
                        {format(day, 'd')}
                      </div>
                      <div className="mt-1 space-y-1 max-h-[90px] overflow-y-auto">
                        {posts.slice(0, 3).map(post => (
                          <div
                            key={post.id}
                            className={cn(
                              'px-1.5 py-1 rounded text-xs truncate cursor-pointer hover:opacity-80',
                              post.status === 'PUBLISHED' && 'bg-green-100 text-green-800',
                              post.status === 'SCHEDULED' && 'bg-blue-100 text-blue-800',
                              post.status === 'DRAFT' && 'bg-gray-100 text-gray-800',
                              post.status === 'FAILED' && 'bg-red-100 text-red-800'
                            )}
                          >
                            {post.platform === 'BOTH' ? '📘📷' : post.platform === 'FACEBOOK' ? '📘' : '📷'}
                            {post.content.facebookText?.slice(0, 20) || post.content.instagramText?.slice(0, 20)}
                          </div>
                        ))}
                        {posts.length > 3 && (
                          <div className="px-1.5 py-0.5 text-xs text-muted-foreground text-center">
                            +{posts.length - 3} autre(s)
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {view === 'week' && (
          <Card>
            <CardContent className="p-0">
              <div className="grid grid-cols-7 border-t border-l">
                {getWeekDays(currentDate).map((day, index) => {
                  const posts = getPostsForDay(day)
                  const isToday = isSameDay(day, today)
                  return (
                    <div
                      key={index}
                      className={cn(
                        'min-h-[600px] p-2 border-b border-r relative',
                        isToday && 'bg-primary/5'
                      )}
                    >
                      <div className={cn('flex items-center justify-between mb-2', isToday && 'text-primary font-medium')}>
                        <span>{format(day, 'EEE dd', { locale: fr })}</span>
                        {isToday && <span className="text-xs bg-primary text-primary-foreground px-1.5 py-0.5 rounded">Aujourd'hui</span>}
                      </div>
                      <div className="space-y-1 max-h-[520px] overflow-y-auto">
                        {posts.map(post => (
                          <CalendarPostCard key={post.id} post={post} compact />
                        ))}
                        {posts.length === 0 && (
                          <div className="text-center text-muted-foreground py-8 text-sm">
                            Aucune publication
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {view === 'day' && (
          <Card>
            <CardContent className="p-6">
              <div className="max-w-2xl mx-auto">
                <div className="text-center mb-6">
                  <p className="text-sm text-muted-foreground">{format(currentDate, 'EEEE dd MMMM yyyy', { locale: fr })}</p>
                  {isSameDay(currentDate, today) && <Badge variant="secondary" className="mt-2">Aujourd'hui</Badge>}
                </div>
                <div className="space-y-4">
                  {filteredPosts.map(post => (
                    <CalendarPostCard key={post.id} post={post} />
                  ))}
                  {filteredPosts.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg">Aucune publication ce jour</p>
                      <Button variant="outline" asChild className="mt-4">
                        <Link href="/posts/new">
                          <Plus className="h-4 w-4 mr-2" />
                          Créer une publication
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Upcoming List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Prochaines publications
              <Button variant="ghost" size="sm" asChild>
                <Link href="/posts?status=scheduled">Voir tout</Link>
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockScheduledPosts
                .filter(p => p.status === 'SCHEDULED')
                .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime())
                .slice(0, 5)
                .map(post => (
                  <div key={post.id} className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {post.content.facebookText || post.content.instagramText}
                      </p>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          {post.platform === 'BOTH' && (<><Facebook className="h-3 w-3" /><Instagram className="h-3 w-3 ml-1" /></>)}
                          {post.platform === 'FACEBOOK' && <Facebook className="h-3 w-3" />}
                          {post.platform === 'INSTAGRAM' && <Instagram className="h-3 w-3" />}
                        </span>
                        <span>{formatDate(post.scheduledAt!, 'datetime')}</span>
                        <Badge variant="outline">Programmée</Badge>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              {mockScheduledPosts.filter(p => p.status === 'SCHEDULED').length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  Aucune publication programmée
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

function CalendarPostCard({ post, compact }: { post: typeof mockScheduledPosts[0]; compact?: boolean }) {
  const statusConfig = {
    SCHEDULED: { label: 'Programmée', variant: 'outline' as const, icon: Clock },
    PUBLISHED: { label: 'Publiée', variant: 'success' as const, icon: CheckCircle },
    FAILED: { label: 'Échec', variant: 'destructive' as const, icon: XCircle },
    DRAFT: { label: 'Brouillon', variant: 'secondary' as const, icon: FileText },
  }

  const config = statusConfig[post.status as keyof typeof statusConfig] || statusConfig.SCHEDULED

  return (
    <div className={cn('p-2 rounded border cursor-pointer transition-colors hover:bg-muted/50', compact && 'py-1')}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 mb-1">
            {post.platform === 'BOTH' && (
              <>
                <Facebook className="h-3 w-3 text-blue-600" />
                <Instagram className="h-3 w-3 text-pink-600 ml-1" />
              </>
            )}
            {post.platform === 'FACEBOOK' && <Facebook className="h-3 w-3 text-blue-600" />}
            {post.platform === 'INSTAGRAM' && <Instagram className="h-3 w-3 text-pink-600" />}
            <span className="text-xs font-medium truncate">
              {post.content.facebookText?.slice(0, 30) || post.content.instagramText?.slice(0, 30)}
            </span>
          </div>
          {post.scheduledAt && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {formatDate(post.scheduledAt, 'time')}
            </div>
          )}
        </div>
        <Badge variant={config.variant} className="gap-1 shrink-0">
          <config.icon className="h-2.5 w-2.5" />
          {!compact && config.label}
        </Badge>
      </div>
    </div>
  )
}