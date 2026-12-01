'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui'
import { Button } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui'
import {
  Facebook,
  Plus,
  Settings,
  RefreshCw,
  Trash2,
  Eye,
  CheckCircle,
  AlertCircle,
  Clock,
  ExternalLink,
  Loader2,
  FileText,
  BarChart3,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { cn, formatNumber } from '@/lib/utils'
import Link from 'next/link'

const mockPages = [
  {
    id: '1',
    name: 'Ma Page Entreprise',
    category: 'Entreprise locale',
    picture: 'https://via.placeholder.com/100',
    followers: 12500,
    tasks: ['MANAGE', 'CREATE_CONTENT', 'MODERATE', 'MESSAGES'],
    isPublished: true,
    accessToken: 'valid',
    connectedAt: '2024-01-15',
  },
  {
    id: '2',
    name: 'Page Secondaire',
    category: 'Marque',
    picture: 'https://via.placeholder.com/100',
    followers: 3100,
    tasks: ['CREATE_CONTENT', 'MODERATE'],
    isPublished: true,
    accessToken: 'expired',
    connectedAt: '2024-02-20',
  },
  {
    id: '3',
    name: 'Mon Blog Personnel',
    category: 'Blogueur',
    picture: 'https://via.placeholder.com/100',
    followers: 850,
    tasks: ['MANAGE', 'CREATE_CONTENT'],
    isPublished: false,
    accessToken: 'valid',
    connectedAt: '2024-03-10',
  },
]

export default function FacebookPage() {
  const { profile } = useAuth()
  const [activeTab, setActiveTab] = React.useState('pages')
  const [isConnecting, setIsConnecting] = React.useState(false)

  const handleConnect = async () => {
    setIsConnecting(true)
    // Redirect to Meta OAuth
    window.location.href = '/api/auth/facebook'
  }

  const handleDisconnect = (pageId: string) => {
    if (confirm('Êtes-vous sûr de vouloir déconnecter cette page ?')) {
      // TODO: Call API to disconnect
      console.log('Disconnect page:', pageId)
    }
  }

  const handleRefreshToken = (pageId: string) => {
    // TODO: Call API to refresh token
    console.log('Refresh token for:', pageId)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center">
              <Facebook className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Facebook</h1>
              <p className="text-muted-foreground">Gérez vos Pages Facebook connectées</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/posts/new?platform=facebook">
                <Plus className="h-4 w-4 mr-2" />
                Nouvelle publication
              </Link>
            </Button>
            <Button onClick={handleConnect} disabled={isConnecting} loading={isConnecting}>
              <Plus className="h-4 w-4 mr-2" />
              Connecter une Page
            </Button>
          </div>
        </div>

        {/* Connection Status */}
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-blue-600 flex items-center justify-center">
                  <Facebook className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="font-medium">Connexion Facebook</p>
                  <p className="text-sm text-muted-foreground">
                    3 Pages connectées • Token principal valide
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="success" className="gap-1">
                  <CheckCircle className="h-3 w-3" />
                  Connecté
                </Badge>
                <Button variant="outline" size="sm" onClick={() => window.location.href = '/api/auth/facebook'}>
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Actualiser
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/settings/facebook">
                    <Settings className="h-4 w-4 mr-1" />
                    Paramètres
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="pages">Pages ({mockPages.length})</TabsTrigger>
            <TabsTrigger value="posts">Publications</TabsTrigger>
            <TabsTrigger value="insights">Statistiques</TabsTrigger>
            <TabsTrigger value="settings">Configuration</TabsTrigger>
          </TabsList>

          {/* Pages Tab */}
          <TabsContent value="pages">
            <div className="space-y-4">
              {mockPages.map((page) => (
                <Card key={page.id} className="card-hover">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <Avatar className="h-16 w-16">
                        <AvatarImage src={page.picture} alt={page.name} />
                        <AvatarFallback>{page.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold truncate">{page.name}</h3>
                          <Badge variant={page.isPublished ? 'success' : 'secondary'}>
                            {page.isPublished ? 'Publiée' : 'Non publiée'}
                          </Badge>
                          <Badge variant={page.accessToken === 'valid' ? 'success' : 'destructive'}>
                            {page.accessToken === 'valid' ? 'Token valide' : 'Token expiré'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{page.category}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <ExternalLink className="h-3 w-3" />
                            {formatNumber(page.followers)} abonnés
                          </span>
                          <span>Connectée le {new Date(page.connectedAt).toLocaleDateString('fr-FR')}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/facebook/page/${page.id}`}>
                            <Eye className="h-4 w-4 mr-1" />
                            Voir
                          </Link>
                        </Button>
                        {page.accessToken === 'expired' && (
                          <Button variant="outline" size="sm" onClick={() => handleRefreshToken(page.id)}>
                            <RefreshCw className="h-4 w-4 mr-1" />
                            Rafraîchir
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => handleDisconnect(page.id)} className="text-destructive hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {mockPages.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                      <Facebook className="h-8 w-8 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-medium mb-2">Aucune Page connectée</h3>
                    <p className="text-muted-foreground mb-6">
                      Connectez votre compte Facebook pour gérer vos Pages, publier du contenu et voir les statistiques.
                    </p>
                    <Button onClick={handleConnect} size="lg">
                      <Facebook className="h-4 w-4 mr-2" />
                      Connecter Facebook
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Posts Tab */}
          <TabsContent value="posts">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">Publications Facebook</h3>
                <p className="text-muted-foreground mb-6">
                  Gérez vos publications, brouillons et programmations depuis la section Publications.
                </p>
                <Button asChild>
                  <Link href="/posts?platform=facebook">
                    Aller aux publications
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">Statistiques Facebook</h3>
                <p className="text-muted-foreground mb-6">
                  Consultez les performances de vos Pages dans la section Statistiques.
                </p>
                <Button asChild>
                  <Link href="/statistics?platform=facebook">
                    Voir les statistiques
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Configuration Facebook</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Permissions requises</h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { name: 'pages_show_list', desc: 'Lister vos Pages', required: true },
                      { name: 'pages_read_engagement', desc: 'Lire l\'engagement', required: true },
                      { name: 'pages_manage_posts', desc: 'Gérer les publications', required: true },
                      { name: 'pages_manage_metadata', desc: 'Gérer les métadonnées', required: false },
                      { name: 'pages_messaging', desc: 'Gérer la messagerie', required: false },
                      { name: 'leads_retrieval', desc: 'Récupérer les leads', required: false },
                    ].map((perm) => (
                      <div key={perm.name} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex items-center gap-3">
                          <Badge variant={perm.required ? 'success' : 'outline'}>{perm.required ? 'Requis' : 'Optionnel'}</Badge>
                          <div>
                            <p className="font-mono text-sm">{perm.name}</p>
                            <p className="text-xs text-muted-foreground">{perm.desc}</p>
                          </div>
                        </div>
                        <Badge variant="success">Accordée</Badge>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">App Meta</h4>
                  <div className="p-3 rounded-lg border bg-muted/50">
                    <p className="text-sm text-muted-foreground">
                      App ID : <span className="font-mono text-foreground">••••••••••••••••</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Statut : <Badge variant="success">En production</Badge>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Révision : <Badge variant="outline">Approuvée</Badge>
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <Button variant="destructive" onClick={() => { /* disconnect all */ }}>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Déconnecter tout Facebook
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}