'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui'
import { Button } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui'
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Facebook,
  Instagram,
  Download,
  Calendar,
  Filter,
  Eye,
  ExternalLink,
  FileText,
  MessageSquare,
  Clock,
} from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/hooks/use-auth'
import { cn, formatNumber, formatDate } from '@/lib/utils'
import {
  Chart,
  ChartConfiguration,
  CategoryScale,
  LinearScale,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  BarElement,
  LineElement,
  ArcElement as ArcElementType,
} from 'chart.js'
import { Doughnut, Bar as BarChart, Line as LineChart, Chart as ChartComponent } from 'react-chartjs-2'

function renderIcon(icon: React.ComponentType<React.SVGProps<SVGSVGElement>> | undefined) {
  if (!icon) return null
  const Icon = icon
  return <Icon className="h-5 w-5" />
}

Chart.register(BarElement, LineElement, ArcElementType, CategoryScale, LinearScale, PointElement, ArcElement, Title, Tooltip, Legend, Filler)

const mockStats = {
  facebook: {
    posts: 24,
    impressions: 45200,
    reach: 38100,
    engagement: 3200,
    likes: 2100,
    comments: 450,
    shares: 650,
    followers: 12500,
    followersChange: 47,
    topPosts: [
      { id: '1', content: 'Lancement produit 🚀', platform: 'FACEBOOK', publishedAt: '2024-01-10', impressions: 12400, engagement: 890, engagementRate: 7.2 },
      { id: '2', content: 'Conseils marketing', platform: 'FACEBOOK', publishedAt: '2024-01-12', impressions: 8900, engagement: 560, engagementRate: 6.3 },
      { id: '3', content: 'Témoignage client', platform: 'FACEBOOK', publishedAt: '2024-01-08', impressions: 7200, engagement: 420, engagementRate: 5.8 },
    ],
  },
  instagram: {
    posts: 18,
    impressions: 32100,
    reach: 28500,
    engagement: 2800,
    likes: 1900,
    comments: 320,
    shares: 580,
    followers: 8200,
    followersChange: 123,
    topPosts: [
      { id: '1', content: 'Behind the scenes 📸', platform: 'INSTAGRAM', publishedAt: '2024-01-14', impressions: 9800, engagement: 1100, engagementRate: 11.2 },
      { id: '2', content: 'Nouvelle collection', platform: 'INSTAGRAM', publishedAt: '2024-01-11', impressions: 7600, engagement: 680, engagementRate: 8.9 },
      { id: '3', content: 'Conseils productivité', platform: 'INSTAGRAM', publishedAt: '2024-01-09', impressions: 6200, engagement: 450, engagementRate: 7.3 },
    ],
  },
}

const chartData = {
  weekly: {
    labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    facebook: { impressions: [5200, 4800, 6100, 5500, 7200, 8100, 6500], engagement: [320, 280, 410, 350, 520, 680, 480] },
    instagram: { impressions: [3200, 3800, 4200, 3900, 5100, 6200, 5500], engagement: [280, 320, 450, 380, 580, 720, 550] },
  },
  monthly: {
    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
    facebook: { impressions: [18200, 21400, 24500, 22100], engagement: [1200, 1450, 1680, 1380] },
    instagram: { impressions: [12500, 14800, 16200, 14900], engagement: [980, 1150, 1320, 1180] },
  },
}

export default function StatisticsPage() {
  const { profile } = useAuth()
  const [activeTab, setActiveTab] = React.useState('overview')
  const [period, setPeriod] = React.useState<'week' | 'month' | 'quarter'>('week')
  const [platform, setPlatform] = React.useState<'all' | 'facebook' | 'instagram'>('all')

  const periodToChartKey = { week: 'weekly', month: 'monthly', quarter: 'monthly' } as const

  const getPlatformData = () => {
    if (platform === 'facebook') return mockStats.facebook
    if (platform === 'instagram') return mockStats.instagram
    return {
      posts: mockStats.facebook.posts + mockStats.instagram.posts,
      impressions: mockStats.facebook.impressions + mockStats.instagram.impressions,
      reach: mockStats.facebook.reach + mockStats.instagram.reach,
      engagement: mockStats.facebook.engagement + mockStats.instagram.engagement,
      likes: mockStats.facebook.likes + mockStats.instagram.likes,
      comments: mockStats.facebook.comments + mockStats.instagram.comments,
      shares: mockStats.facebook.shares + mockStats.instagram.shares,
      followers: mockStats.facebook.followers + mockStats.instagram.followers,
      followersChange: mockStats.facebook.followersChange + mockStats.instagram.followersChange,
      topPosts: [...mockStats.facebook.topPosts, ...mockStats.instagram.topPosts].sort((a, b) => b.engagement - a.engagement),
    }
  }

  const stats = getPlatformData()
  const engagementRate = stats.impressions > 0 ? ((stats.engagement / stats.impressions) * 100).toFixed(1) : '0'

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Statistiques</h1>
            <p className="text-muted-foreground">Analysez les performances de vos comptes sociaux</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exporter CSV
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Rapport PDF
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Select value={period} onValueChange={v => setPeriod(v as 'week' | 'month' | 'quarter')}>
                  <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="week">Cette semaine</SelectItem>
                    <SelectItem value="month">Ce mois</SelectItem>
                    <SelectItem value="quarter">Ce trimestre</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={platform} onValueChange={v => setPlatform(v as 'all' | 'facebook' | 'instagram')}>
                  <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes plateformes</SelectItem>
                    <SelectItem value="facebook"><Facebook className="h-3 w-3 mr-2 text-blue-600" /> Facebook</SelectItem>
                    <SelectItem value="instagram"><Instagram className="h-3 w-3 mr-2 text-pink-600" /> Instagram</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* KPIs */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'Publications', value: stats.posts, icon: FileText, color: 'text-primary' },
            { label: 'Impressions', value: formatNumber(stats.impressions), icon: Eye, color: 'text-blue-600' },
            { label: 'Portée', value: formatNumber(stats.reach), icon: TrendingUp, color: 'text-green-600' },
            { label: 'Engagement', value: formatNumber(stats.engagement), icon: MessageSquare, color: 'text-purple-600' },
            { label: 'Taux engagement', value: `${engagementRate}%`, icon: BarChart3, color: 'text-orange-600' },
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
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="posts">Publications</TabsTrigger>
            <TabsTrigger value="audience">Audience</TabsTrigger>
            <TabsTrigger value="comparison">Comparaison</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Impressions Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Impressions & Engagement</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ChartComponent
                      type="bar"
                      data={{
                        labels: chartData[periodToChartKey[period]].labels,
                        datasets: [
                          {
                            label: 'Impressions Facebook',
                            data: chartData[periodToChartKey[period]].facebook.impressions,
                            backgroundColor: 'rgba(59, 130, 246, 0.8)',
                            borderColor: 'rgb(59, 130, 246)',
                            borderWidth: 1,
                            yAxisID: 'y',
                          },
                          {
                            label: 'Impressions Instagram',
                            data: chartData[periodToChartKey[period]].instagram.impressions,
                            backgroundColor: 'rgba(236, 72, 153, 0.8)',
                            borderColor: 'rgb(236, 72, 153)',
                            borderWidth: 1,
                            yAxisID: 'y',
                          },
                          {
                            label: 'Engagement Facebook',
                            data: chartData[periodToChartKey[period]].facebook.engagement,
                            type: 'line',
                            borderColor: 'rgb(59, 130, 246)',
                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                            borderWidth: 2,
                            fill: false,
                            yAxisID: 'y1',
                            tension: 0.4,
                          },
                          {
                            label: 'Engagement Instagram',
                            data: chartData[periodToChartKey[period]].instagram.engagement,
                            type: 'line',
                            borderColor: 'rgb(236, 72, 153)',
                            backgroundColor: 'rgba(236, 72, 153, 0.1)',
                            borderWidth: 2,
                            fill: false,
                            yAxisID: 'y1',
                            tension: 0.4,
                          },
                        ],
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        interaction: { mode: 'index', intersect: false },
                        scales: {
                          y: { type: 'linear', display: true, position: 'left', title: { display: true, text: 'Impressions' } },
                          y1: { type: 'linear', display: true, position: 'right', title: { display: true, text: 'Engagement' }, grid: { drawOnChartArea: false } },
                        },
                      }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Platform Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Répartition par plateforme</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80 flex items-center justify-center">
                    <Doughnut
                      data={{
                        labels: ['Facebook', 'Instagram'],
                        datasets: [{
                          data: [mockStats.facebook.impressions, mockStats.instagram.impressions],
                          backgroundColor: ['rgb(59, 130, 246)', 'rgb(236, 72, 153)'],
                          borderWidth: 2,
                          borderColor: '#fff',
                        }],
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { position: 'bottom' } },
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div className="p-4 rounded-lg bg-blue-50">
                      <p className="text-sm text-blue-600 font-medium">Facebook</p>
                      <p className="text-2xl font-bold text-blue-800">{formatNumber(mockStats.facebook.impressions)}</p>
                      <p className="text-xs text-blue-500">Impressions</p>
                    </div>
                    <div className="p-4 rounded-lg bg-pink-50">
                      <p className="text-sm text-pink-600 font-medium">Instagram</p>
                      <p className="text-2xl font-bold text-pink-800">{formatNumber(mockStats.instagram.impressions)}</p>
                      <p className="text-xs text-pink-500">Impressions</p>
                    </div>
                    <div className="p-4 rounded-lg bg-blue-50">
                      <p className="text-sm text-blue-600 font-medium">Facebook</p>
                      <p className="text-2xl font-bold text-blue-800">{(mockStats.facebook.impressions > 0 ? ((mockStats.facebook.engagement / mockStats.facebook.impressions) * 100).toFixed(1) : '7.1')}%</p>
                      <p className="text-xs text-blue-500">Taux engagement</p>
                    </div>
                    <div className="p-4 rounded-lg bg-pink-50">
                      <p className="text-sm text-pink-600 font-medium">Instagram</p>
                      <p className="text-2xl font-bold text-pink-800">{(mockStats.instagram.impressions > 0 ? ((mockStats.instagram.engagement / mockStats.instagram.impressions) * 100).toFixed(1) : '8.7')}%</p>
                      <p className="text-xs text-pink-500">Taux engagement</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Posts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Top publications
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/posts?sort=engagement">Voir tout</Link>
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.topPosts.slice(0, 5).map((post, i) => (
                    <div key={post.id} className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50">
                      <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-bold">{i + 1}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{post.content}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <Badge variant={post.platform === 'FACEBOOK' ? 'facebook' : 'instagram'} className="gap-1">
                            {post.platform === 'FACEBOOK' ? <Facebook className="h-3 w-3" /> : <Instagram className="h-3 w-3" />}
                          </Badge>
                          <span>{formatDate(post.publishedAt, 'short')}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-600">{formatNumber(post.engagement)} engagement</p>
                        <p className="text-xs text-muted-foreground">{post.engagementRate}% taux</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Posts Tab */}
          <TabsContent value="posts">
            <Card>
              <CardContent className="p-6">
                <div className="grid gap-6 lg:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-4">Publications par type</h4>
                    <div className="h-64">
                      <Doughnut
                        data={{
                          labels: ['Images', 'Vidéos', 'Carrousels', 'Reels', 'Liens'],
                          datasets: [{ data: [12, 5, 8, 3, 2], backgroundColor: ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'] }],
                        }}
                        options={{ responsive: true, maintainAspectRatio: false }}
                      />
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-4">Meilleurs horaires</h4>
                    <div className="h-64">
                      <BarChart
                        data={{
                          labels: ['6h', '9h', '12h', '15h', '18h', '21h'],
                          datasets: [{ label: 'Engagement moyen', data: [45, 120, 85, 95, 150, 110], backgroundColor: '#3b82f6' }],
                        }}
                        options={{ responsive: true, maintainAspectRatio: false }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Audience Tab */}
          <TabsContent value="audience">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Croissance abonnés</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <LineChart
                      data={{
                        labels: chartData[periodToChartKey[period]].labels,
                        datasets: [
                          { label: 'Facebook', data: [12100, 12200, 12350, 12400, 12450, 12500, 12547], borderColor: '#3b82f6', fill: false },
                          { label: 'Instagram', data: [7900, 7950, 8020, 8080, 8120, 8150, 8200], borderColor: '#ec4899', fill: false },
                        ],
                      }}
                      options={{ responsive: true, maintainAspectRatio: false }}
                    />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Démographie (démo)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="font-medium mb-2">Répartition par âge</p>
                      <div className="h-48">
                        <BarChart
                          data={{
                            labels: ['18-24', '25-34', '35-44', '45-54', '55+'],
                            datasets: [{ data: [15, 35, 28, 15, 7], backgroundColor: '#3b82f6' }],
                          }}
                          options={{ indexAxis: 'y', responsive: true, maintainAspectRatio: false }}
                        />
                      </div>
                    </div>
                    <div>
                      <p className="font-medium mb-2">Top localisations</p>
                      <div className="space-y-2">
                        {['Paris, France (32%)', 'Lyon, France (18%)', 'Marseille, France (12%)', 'Toulouse, France (8%)', 'Autres (30%)'].map((loc, i) => (
                          <div key={i} className="flex justify-between text-sm">
                            <span>{loc.split(' (')[0]}</span>
                            <span className="font-medium">{loc.split(' (')[1].replace(')', '')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Comparison Tab */}
          <TabsContent value="comparison">
            <Card>
              <CardHeader>
                <CardTitle>Comparaison Facebook vs Instagram</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 lg:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-4">Métriques clés</h4>
                    <div className="space-y-3">
                      {[
                        { metric: 'Publications', fb: mockStats.facebook.posts, ig: mockStats.instagram.posts, unit: '' },
                        { metric: 'Impressions', fb: mockStats.facebook.impressions, ig: mockStats.instagram.impressions, unit: '' },
                        { metric: 'Portée', fb: mockStats.facebook.reach, ig: mockStats.instagram.reach, unit: '' },
                        { metric: 'Engagement', fb: mockStats.facebook.engagement, ig: mockStats.instagram.engagement, unit: '' },
                        { metric: 'Taux engagement', fb: '7.1', ig: '8.7', unit: '%' },
                        { metric: 'Abonnés', fb: mockStats.facebook.followers, ig: mockStats.instagram.followers, unit: '' },
                        { metric: 'Croissance abonnés', fb: mockStats.facebook.followersChange, ig: mockStats.instagram.followersChange, unit: '' },
                      ].map(item => (
                        <div key={item.metric} className="flex items-center justify-between p-3 rounded-lg border">
                          <span className="text-sm font-medium">{item.metric}</span>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1 text-blue-600">
                              <Facebook className="h-4 w-4" />
                              <span className="font-medium">{typeof item.fb === 'number' ? formatNumber(item.fb) : item.fb}{item.unit}</span>
                            </div>
                            <div className="flex items-center gap-1 text-pink-600">
                              <Instagram className="h-4 w-4" />
                              <span className="font-medium">{typeof item.ig === 'number' ? formatNumber(item.ig) : item.ig}{item.unit}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-4">Performance relative</h4>
                    <div className="h-64">
                      <BarChart
                        data={{
                          labels: ['Impressions', 'Portée', 'Engagement', 'Taux engag.', 'Abonnés', 'Croissance'],
                          datasets: [
                            { label: 'Facebook', data: [100, 100, 100, 100, 100, 100], backgroundColor: 'rgba(59, 130, 246, 0.8)' },
                            { label: 'Instagram', data: [71, 75, 88, 122, 66, 262], backgroundColor: 'rgba(236, 72, 153, 0.8)' },
                          ],
                        }}
                        options={{ responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, title: { display: true, text: '% vs Facebook' } } } }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}

