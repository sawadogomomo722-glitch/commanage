'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui'
import { Button } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui'
import {
  MessageSquare,
  Facebook,
  Instagram,
  FileText,
  Users,
  UserPlus,
  Calendar,
  Bot,
  BarChart3,
  Settings,
  Shield,
  Plus,
  Clock,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  ExternalLink,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { cn, formatNumber, formatRelativeTime } from '@/lib/utils'
import Link from 'next/link'

const stats = [
  {
    name: 'Publications ce mois',
    value: '24',
    change: '+12%',
    icon: FileText,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    positive: true,
  },
  {
    name: 'Engagement total',
    value: '1.2K',
    change: '+8%',
    icon: MessageSquare,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    positive: true,
  },
  {
    name: 'Nouveaux prospects',
    value: '18',
    change: '+25%',
    icon: UserPlus,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    positive: true,
  },
  {
    name: 'Portée totale',
    value: '45.3K',
    change: '-3%',
    icon: TrendingUp,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    positive: false,
  },
]

const quickActions = [
  { name: 'Nouvelle publication', href: '/posts/new', icon: Plus, color: 'bg-primary', iconColor: 'text-primary-foreground' },
  { name: 'Chat IA', href: '/chat', icon: Bot, color: 'bg-purple-500', iconColor: 'text-white' },
  { name: 'Connecter Facebook', href: '/facebook/connect', icon: Facebook, color: 'bg-blue-600', iconColor: 'text-white' },
  { name: 'Connecter Instagram', href: '/instagram/connect', icon: Instagram, color: 'bg-pink-600', iconColor: 'text-white' },
  { name: 'Rechercher groupes', href: '/groups/search', icon: Users, color: 'bg-green-600', iconColor: 'text-white' },
  { name: 'Voir le calendrier', href: '/calendar', icon: Calendar, color: 'bg-orange-600', iconColor: 'text-white' },
]

const recentActivity = [
  { id: 1, type: 'post_published', message: 'Publication "Lancement produit" publiée sur Facebook', time: 'Il y a 2h', icon: CheckCircle, color: 'text-green-600' },
  { id: 2, type: 'comment_received', message: 'Nouveau commentaire sur votre post Instagram', time: 'Il y a 4h', icon: MessageSquare, color: 'text-blue-600' },
  { id: 3, type: 'prospect_added', message: 'Nouveau prospect ajouté : Marie Dupont', time: 'Il y a 6h', icon: UserPlus, color: 'text-purple-600' },
  { id: 4, type: 'post_scheduled', message: 'Publication programmée pour demain 10h', time: 'Hier', icon: Clock, color: 'text-orange-600' },
  { id: 5, type: 'group_found', message: '3 nouveaux groupes trouvés pour "marketing digital"', time: 'Hier', icon: Users, color: 'text-green-600' },
]

const connectedAccounts = [
  { platform: 'Facebook', name: 'Ma Page Entreprise', handle: '@mapage', followers: '12.5K', status: 'active', icon: Facebook, color: 'text-blue-600' },
  { platform: 'Instagram', name: 'Mon Compte Pro', handle: '@moncompte', followers: '8.2K', status: 'active', icon: Instagram, color: 'text-pink-600' },
  { platform: 'Facebook', name: 'Page Secondaire', handle: '@page2', followers: '3.1K', status: 'pending', icon: Facebook, color: 'text-blue-600' },
]

export default function DashboardPage() {
  const { profile, isOwner, isAdmin } = useAuth()

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Tableau de bord</h1>
            <p className="text-muted-foreground">Vue d'ensemble de votre activité sociale</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/posts/new">
                <Plus className="h-4 w-4 mr-2" />
                Nouvelle publication
              </Link>
            </Button>
            <Button asChild>
              <Link href="/chat">
                <MessageSquare className="h-4 w-4 mr-2" />
                Chat IA
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.name} className="card-hover">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.name}</p>
                    <p className="text-3xl font-bold mt-1">{stat.value}</p>
                    <div className="flex items-center gap-1 mt-2">
                      <span className={cn('text-sm font-medium', stat.positive ? 'text-green-600' : 'text-red-600')}>
                        {stat.positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                        {stat.change}
                      </span>
                      <span className="text-xs text-muted-foreground">vs mois dernier</span>
                    </div>
                  </div>
                  <div className={cn('h-12 w-12 rounded-xl flex items-center justify-center', stat.bgColor)}>
                    <stat.icon className={cn('h-6 w-6', stat.color)} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Quick Actions & Connected Accounts */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Actions rapides
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/posts/new">
                      <Plus className="h-4 w-4 mr-1" />
                      Voir tout
                    </Link>
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {quickActions.map((action) => (
                    <Link
                      key={action.name}
                      href={action.href}
                      className={cn(
                        'flex flex-col items-center gap-3 p-5 rounded-xl border transition-all hover:shadow-lg hover:-translate-y-0.5',
                        action.color
                      )}
                    >
                      <div className="h-12 w-12 rounded-lg flex items-center justify-center bg-white/20">
                        <action.icon className={cn('h-6 w-6', action.iconColor)} />
                      </div>
                      <span className="text-center font-medium text-white">{action.name}</span>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Connected Accounts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Comptes connectés
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/facebook/connect">
                        <Facebook className="h-4 w-4 mr-1 text-blue-600" />
                        Facebook
                      </Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/instagram/connect">
                        <Instagram className="h-4 w-4 mr-1 text-pink-600" />
                        Instagram
                      </Link>
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {connectedAccounts.map((account) => (
                    <div key={account.name} className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                      <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center', `${account.color.replace('text-', 'bg-')}/10`)}>
                        <account.icon className={cn('h-5 w-5', account.color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{account.name}</p>
                        <p className="text-sm text-muted-foreground">{account.handle}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{account.followers}</p>
                        <Badge variant={account.status === 'active' ? 'success' : 'warning'}>
                          {account.status === 'active' ? 'Actif' : 'En attente'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {connectedAccounts.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>Aucun compte connecté</p>
                      <p className="text-sm">Connectez vos comptes Facebook et Instagram pour commencer</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Activity & Upcoming */}
          <div className="space-y-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Activité récente
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/activity">
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0', `${activity.color.replace('text-', 'bg-')}/10`)}>
                        <activity.icon className={cn('h-4 w-4', activity.color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{activity.message}</p>
                        <p className="text-xs text-muted-foreground">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Posts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Publications à venir
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/calendar">
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-lg border">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">Conseils marketing hebdomadaires</p>
                      <p className="text-sm text-muted-foreground">Demain à 10:00 · Facebook + Instagram</p>
                    </div>
                    <Badge variant="outline">Programmée</Badge>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg border">
                    <div className="h-10 w-10 rounded-lg bg-purple/10 flex items-center justify-center flex-shrink-0">
                      <Bot className="h-5 w-5 text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">Analyse concurrentielle (Brouillon IA)</p>
                      <p className="text-sm text-muted-foreground">Prête à être révisée</p>
                    </div>
                    <Badge variant="secondary">Brouillon</Badge>
                  </div>
                  <div className="text-center pt-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/calendar">Voir le calendrier complet</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* AI Suggestions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-purple-600" />
                  Suggestions IA
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start gap-3" asChild>
                    <Link href="/chat?prompt=idees">
                      <MessageSquare className="h-4 w-4" />
                      <span>Générer des idées de publications pour cette semaine</span>
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start gap-3" asChild>
                    <Link href="/chat?prompt=analyse">
                      <BarChart3 className="h-4 w-4" />
                      <span>Analyser les performances de mes derniers posts</span>
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start gap-3" asChild>
                    <Link href="/chat?prompt=groupes">
                      <Users className="h-4 w-4" />
                      <span>Trouver des groupes pertinents pour mon audience</span>
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}