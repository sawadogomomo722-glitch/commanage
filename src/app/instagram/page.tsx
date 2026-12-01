'use client'

import * as React from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui'
import { Button } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui'
import {
  Instagram,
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
  Image,
  Video,
  Grid,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { cn, formatNumber } from '@/lib/utils'
import Link from 'next/link'

const mockAccounts = [
  {
    id: '1',
    username: 'moncompte_pro',
    name: 'Mon Compte Pro',
    biography: 'Entrepreneur | Marketing Digital | 🇫🇷',
    profilePicture: 'https://via.placeholder.com/100',
    accountType: 'BUSINESS' as const,
    mediaCount: 156,
    followersCount: 8200,
    followsCount: 1200,
    isActive: true,
    connectedAt: '2024-01-20',
  },
  {
    id: '2',
    username: 'ma_marque',
    name: 'Ma Marque',
    biography: 'Produits éco-responsables 🌱',
    profilePicture: 'https://via.placeholder.com/100',
    accountType: 'CREATOR' as const,
    mediaCount: 89,
    followersCount: 24000,
    followsCount: 500,
    isActive: true,
    connectedAt: '2024-02-15',
  },
]

export default function InstagramPage() {
  const { profile } = useAuth()
  const [activeTab, setActiveTab] = React.useState('accounts')
  const [isConnecting, setIsConnecting] = React.useState(false)

  const handleConnect = async () => {
    setIsConnecting(true)
    window.location.href = '/api/auth/instagram'
  }

  const handleDisconnect = (accountId: string) => {
    if (confirm('Êtes-vous sûr de vouloir déconnecter ce compte ?')) {
      console.log('Disconnect account:', accountId)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-yellow-500 via-red-500 to-purple-600 flex items-center justify-center">
              <Instagram className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Instagram</h1>
              <p className="text-muted-foreground">Gérez vos comptes professionnels Instagram</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/posts/new?platform=instagram">
                <Plus className="h-4 w-4 mr-2" />
                Nouvelle publication
              </Link>
            </Button>
            <Button onClick={handleConnect} disabled={isConnecting} loading={isConnecting}>
              <Plus className="h-4 w-4 mr-2" />
              Connecter un compte
            </Button>
          </div>
        </div>

        {/* Connection Status */}
        <Card className="border-pink-200 bg-pink-50/50">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-yellow-500 via-red-500 to-purple-600 flex items-center justify-center">
                  <Instagram className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="font-medium">Connexion Instagram</p>
                  <p className="text-sm text-muted-foreground">
                    2 comptes connectés • Tokens valides
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="success" className="gap-1">
                  <CheckCircle className="h-3 w-3" />
                  Connecté
                </Badge>
                <Button variant="outline" size="sm" onClick={() => window.location.href = '/api/auth/instagram'}>
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Actualiser
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/settings/instagram">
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
            <TabsTrigger value="accounts">Comptes ({mockAccounts.length})</TabsTrigger>
            <TabsTrigger value="posts">Publications</TabsTrigger>
            <TabsTrigger value="insights">Statistiques</TabsTrigger>
            <TabsTrigger value="settings">Configuration</TabsTrigger>
          </TabsList>

          {/* Accounts Tab */}
          <TabsContent value="accounts">
            <div className="space-y-4">
              {mockAccounts.map((account) => (
                <Card key={account.id} className="card-hover">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <Avatar className="h-16 w-16">
                        <AvatarImage src={account.profilePicture} alt={account.username} />
                        <AvatarFallback>{account.username.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold truncate">@{account.username}</h3>
                          <span className="text-sm text-muted-foreground">{account.name}</span>
                          <Badge variant={account.accountType === 'BUSINESS' ? 'success' : 'outline'}>
                            {account.accountType}
                          </Badge>
                          <Badge variant="success">Actif</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-1">{account.biography}</p>
                        <div className="flex items-center gap-6 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Grid className="h-3 w-3" />
                            {formatNumber(account.mediaCount)} publications
                          </span>
                          <span className="flex items-center gap-1">
                            <ExternalLink className="h-3 w-3" />
                            {formatNumber(account.followersCount)} abonnés
                          </span>
                          <span>{formatNumber(account.followsCount)} abonnements</span>
                          <span>Connecté le {new Date(account.connectedAt).toLocaleDateString('fr-FR')}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/instagram/account/${account.id}`}>
                            <Eye className="h-4 w-4 mr-1" />
                            Voir
                          </Link>
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDisconnect(account.id)} className="text-destructive hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {mockAccounts.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <div className="h-16 w-16 rounded-full bg-pink-100 flex items-center justify-center mx-auto mb-4">
                      <Instagram className="h-8 w-8 text-pink-600" />
                    </div>
                    <h3 className="text-lg font-medium mb-2">Aucun compte connecté</h3>
                    <p className="text-muted-foreground mb-6">
                      Connectez votre compte Instagram professionnel (Business ou Creator) pour publier, programmer et analyser.
                    </p>
                    <Button onClick={handleConnect} size="lg">
                      <Instagram className="h-4 w-4 mr-2" />
                      Connecter Instagram
                    </Button>
                    <p className="mt-4 text-sm text-muted-foreground">
                      Nécessite un compte Instagram Business ou Creator lié à une Page Facebook
                    </p>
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
                  <Image className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">Publications Instagram</h3>
                <p className="text-muted-foreground mb-6">
                  Gérez vos posts, Reels, carrousels et stories depuis la section Publications.
                </p>
                <Button asChild>
                  <Link href="/posts?platform=instagram">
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
                <h3 className="text-lg font-medium mb-2">Statistiques Instagram</h3>
                <p className="text-muted-foreground mb-6">
                  Consultez les performances de vos comptes dans la section Statistiques.
                </p>
                <Button asChild>
                  <Link href="/statistics?platform=instagram">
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
                <CardTitle>Configuration Instagram</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Permissions requises</h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { name: 'instagram_business_basic', desc: 'Infos de base du compte', required: true },
                      { name: 'instagram_business_content_publishing', desc: 'Publier du contenu', required: true },
                      { name: 'instagram_business_manage_comments', desc: 'Gérer les commentaires', required: false },
                      { name: 'instagram_business_manage_messages', desc: 'Gérer les messages', required: false },
                      { name: 'instagram_business_manage_insights', desc: 'Voir les insights', required: false },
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
                  <h4 className="font-medium">Méthodes de connexion</h4>
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg border bg-green-50/50 border-green-200">
                      <div className="flex items-center gap-3">
                        <Badge variant="success">Recommandée</Badge>
                        <div>
                          <p className="font-medium">Facebook Login (via Page)</p>
                          <p className="text-sm text-muted-foreground">
                            Connecte le compte Instagram Business/Creator lié à votre Page Facebook.
                            Permet toutes les fonctionnalités.
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline">Alternative</Badge>
                        <div>
                          <p className="font-medium">Instagram Basic Display</p>
                          <p className="text-sm text-muted-foreground">
                            Connexion directe Instagram. Fonctionnalités limitées (pas de publication).
                          </p>
                        </div>
                      </div>
                    </div>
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
                      Révision Instagram : <Badge variant="outline">Approuvée</Badge>
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <Button variant="destructive" onClick={() => { /* disconnect all */ }}>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Déconnecter tout Instagram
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

import { BarChart3 } from 'lucide-react'