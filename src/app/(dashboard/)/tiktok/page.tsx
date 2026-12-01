'use client'

import * as React from 'react'
import { useState, useEffect } from 'react'
import { Card } from '@/components/ui'
import { Button } from '@/components/ui'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui'
import { Badge } from '@/components/ui'
import { TikTokConnect } from '@/components/tiktok/TikTokConnect'
import { TikTokPostComposer } from '@/components/tiktok/TikTokPostComposer'
import { Loader2, Video, Sparkles, Plus, BarChart2, Settings, CheckCircle, AlertCircle, X } from 'lucide-react'
import { toast } from 'sonner'
import { TikTokAccount, TikTokPost } from '@/types'

export default function TikTokPage() {
  const [accounts, setAccounts] = useState<TikTokAccount[]>([])
  const [posts, setPosts] = useState<TikTokPost[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<string>('overview')
  const [showComposer, setShowComposer] = useState(false)
  const [editingPost, setEditingPost] = useState<TikTokPost | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [accountsRes, postsRes] = await Promise.all([
        fetch('/api/tiktok?type=accounts'),
        fetch('/api/tiktok?type=posts&limit=50'),
      ])

      const accountsData = await accountsRes.json()
      const postsData = await postsRes.json()

      if (accountsData.success) setAccounts(accountsData.data)
      if (postsData.success) setPosts(postsData.data)
    } catch (error) {
      console.error('Fetch TikTok data error:', error)
      toast.error('Erreur de chargement')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePublish = async (postData: Partial<TikTokPost>) => {
    const res = await fetch('/api/tiktok?action=post', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(postData),
    })
    const data = await res.json()
    if (!data.success) throw new Error(data.error)
    toast.success('Vidéo publiée !')
    fetchData()
  }

  const handleSchedule = async (postData: Partial<TikTokPost>, scheduledAt: Date) => {
    const res = await fetch('/api/tiktok?action=post', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(postData),
    })
    const data = await res.json()
    if (!data.success) throw new Error(data.error)
    toast.success(`Programmé pour le ${scheduledAt.toLocaleDateString('fr-FR')}`)
    fetchData()
  }

  const handleDeletePost = async (postId: string) => {
    if (!confirm('Supprimer cette vidéo ?')) return
    const res = await fetch(`/api/tiktok?type=post&id=${postId}`, { method: 'DELETE' })
    const data = await res.json()
    if (data.success) {
      toast.success('Vidéo supprimée')
      fetchData()
    } else {
      toast.error('Erreur')
    }
  }

  const handleSync = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/tiktok?action=sync', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        toast.success('Synchronisation terminée')
        fetchData()
      }
    } catch (error) {
      toast.error('Erreur de synchronisation')
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success'> = {
      DRAFT: 'secondary',
      SCHEDULED: 'default',
      PUBLISHING: 'default',
      PUBLISHED: 'success',
      FAILED: 'destructive',
      CANCELLED: 'outline',
    }
    const labels: Record<string, string> = {
      DRAFT: 'Brouillon',
      SCHEDULED: 'Programmé',
      PUBLISHING: 'Publication...',
      PUBLISHED: 'Publié',
      FAILED: 'Échec',
      CANCELLED: 'Annulé',
    }
    return <Badge variant={variants[status] || 'default'}>{labels[status] || status}</Badge>
  }

  if (accounts.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-pink-500 to-blue-500 flex items-center justify-center">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">TikTok</h1>
              <p className="text-muted-foreground">Connectez votre compte pour gérer vos vidéos</p>
            </div>
          </div>
          <Button onClick={handleSync} disabled={isLoading} loading={isLoading}>
            <Loader2 className="h-4 w-4 mr-2" /> Synchroniser
          </Button>
        </div>

        <Card className="max-w-md mx-auto">
          <TikTokConnect onConnected={fetchData} />
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-pink-500 to-blue-500 flex items-center justify-center">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">TikTok</h1>
            <p className="text-muted-foreground">{accounts.length} compte(s) connecté(s)</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSync} disabled={isLoading} loading={isLoading}>
            <Loader2 className="h-4 w-4 mr-2" /> Sync
          </Button>
          <Button onClick={() => { setShowComposer(true); setEditingPost(null); }}>
            <Plus className="h-4 w-4 mr-2" /> Créer une vidéo
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
          <TabsTrigger value="posts">Vidéos ({posts.length})</TabsTrigger>
          <TabsTrigger value="accounts">Comptes ({accounts.length})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {accounts.map(acc => (
              <Card key={acc.id} className="p-4">
                <div className="flex items-start gap-3">
                  <img src={acc.avatar_url || '/default-avatar.png'} alt="" className="h-12 w-12 rounded-lg" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">@{acc.username}</p>
                      {acc.is_verified && <CheckCircle className="h-4 w-4 text-blue-500" aria-label="Vérifié" />}
                      {acc.is_business && <Badge variant="secondary" className="text-xs">Pro</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{acc.display_name}</p>
                    <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                      <span><Video className="h-3 w-3 inline mr-1" /> {acc.video_count.toLocaleString()}</span>
                      <span><Sparkles className="h-3 w-3 inline mr-1" /> {acc.follower_count.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card>
            <div className="p-4">
              <h3 className="font-semibold mb-4">Dernières vidéos</h3>
              {posts.slice(0, 5).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Video className="h-12 w-12 mx-auto mb-2 text-muted-foreground/30" />
                  <p>Aucune vidéo pour le moment</p>
                  <Button className="mt-4" onClick={() => setShowComposer(true)}>Créer la première</Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {posts.slice(0, 5).map(post => (
                    <div key={post.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                          <Video className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium truncate max-w-xs">
                            {post.content?.caption?.slice(0, 50) || 'Sans légende'}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {post.account_id ? `@${accounts.find(a => a.id === post.account_id)?.username}` : 'Compte inconnu'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(post.status)}
                        <span className="text-sm text-muted-foreground">
                          {post.scheduled_at ? `Prévu: ${new Date(post.scheduled_at).toLocaleDateString('fr-FR')}` :
                            post.published_at ? `Publié: ${new Date(post.published_at).toLocaleDateString('fr-FR')}` :
                            'Brouillon'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Posts Tab */}
        <TabsContent value="posts" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Toutes les vidéos</h2>
            <Button onClick={() => { setShowComposer(true); setEditingPost(null); }}>
              <Plus className="h-4 w-4 mr-2" /> Nouvelle vidéo
            </Button>
          </div>

          {isLoading ? (
            <Card className="p-8 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" /></Card>
          ) : posts.length === 0 ? (
            <Card className="p-8 text-center text-muted-foreground">
              <Video className="h-16 w-16 mx-auto mb-4 text-muted-foreground/30" />
              <p className="mb-2">Aucune vidéo</p>
              <Button onClick={() => setShowComposer(true)}>Créer votre première vidéo</Button>
            </Card>
          ) : (
            <Card>
              <div className="divide-y">
                {posts.map(post => {
                  const account = accounts.find(a => a.id === post.account_id)
                  return (
                    <div key={post.id} className="p-4 flex items-center justify-between hover:bg-muted/30">
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <Video className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium truncate">{post.content?.caption?.slice(0, 60) || 'Sans légende'}</p>
                            {getStatusBadge(post.status)}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {account ? `@${account.username}` : 'Compte inconnu'} •
                            {post.scheduled_at ? `Programmé: ${new Date(post.scheduled_at).toLocaleString('fr-FR')}` :
                              post.published_at ? `Publié: ${new Date(post.published_at).toLocaleString('fr-FR')}` :
                              'Brouillon'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => { setEditingPost(post); setShowComposer(true); }}>
                          <Settings className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeletePost(post.id)}>
                          <AlertCircle className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          )}
        </TabsContent>

        {/* Accounts Tab */}
        <TabsContent value="accounts" className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {accounts.map(acc => (
              <Card key={acc.id} className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <img src={acc.avatar_url || '/default-avatar.png'} alt="" className="h-14 w-14 rounded-lg" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold truncate">@{acc.username}</p>
                      {acc.is_verified && <CheckCircle className="h-4 w-4 text-blue-500" />}
                      {acc.is_business && <Badge variant="secondary" className="text-xs">Pro</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{acc.display_name}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-muted/50">
                    <p className="text-2xl font-bold">{acc.video_count.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Vidéos</p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted/50">
                    <p className="text-2xl font-bold">{acc.follower_count.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Abonnés</p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted/50">
                    <p className="text-2xl font-bold">{acc.likes_count.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">J'aime</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <div className="p-4">
              <h3 className="font-semibold mb-4">Statistiques TikTok</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
                {accounts.map(acc => (
                  <Button
                    key={acc.id}
                    variant="outline"
                    className="w-full justify-start gap-2"
                    onClick={() => loadAnalytics(acc.id)}
                  >
                    <img src={acc.avatar_url || '/default-avatar.png'} alt="" className="h-6 w-6 rounded" />
                    <span className="truncate">@{acc.username}</span>
                  </Button>
                ))}
              </div>
              <div className="text-center py-8 text-muted-foreground">
                <BarChart2 className="h-16 w-16 mx-auto mb-4 text-muted-foreground/30" />
                <p>Sélectionnez un compte pour voir ses analytics</p>
                <p className="text-sm">(Vues, engagement, croissance, meilleurs horaires, etc.)</p>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Post Composer Modal */}
      {showComposer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in"
             onClick={() => { setShowComposer(false); setEditingPost(null); }}>
          <div className="bg-card rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden animate-slide-up"
               onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-semibold">
                {editingPost ? 'Modifier la vidéo' : 'Nouvelle vidéo TikTok'}
              </h2>
              <Button variant="ghost" size="icon" onClick={() => { setShowComposer(false); setEditingPost(null); }}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[calc(90vh-80px)]">
              <TikTokPostComposer
                accounts={accounts}
                onPublish={handlePublish}
                onSchedule={handleSchedule}
                initialPost={editingPost || undefined}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

async function loadAnalytics(accountId: string) {
  // Navigate to analytics view for specific account
  console.log('Load analytics for', accountId)
}