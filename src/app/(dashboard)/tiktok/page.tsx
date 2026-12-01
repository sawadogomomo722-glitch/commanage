'use client'

import { useEffect, useState } from 'react'
import { TikTokConnect } from '@/components/tiktok/TikTokConnect'
import { TikTokPostComposer } from '@/components/tiktok/TikTokPostComposer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'

export default function TikTokPage() {
  const { profile } = useAuth()
  const [activeTab, setActiveTab] = useState<string>('accounts')
  const [connection, setConnection] = useState<any>(null)
  const [accounts, setAccounts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showConnectFlow, setShowConnectFlow] = useState(false)

  useEffect(() => {
    fetchConnection()
  }, [])

  const fetchConnection = async () => {
    try {
      const res = await fetch('/api/tiktok')
      if (res.ok) {
        const data = await res.json()
        setConnection(data.data?.connection || null)
        setAccounts(data.data?.accounts || [])
      }
    } catch (error) {
      console.error('Failed to fetch TikTok connection:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleConnect = () => {
    setShowConnectFlow(true)
  }

  const handleConnected = async () => {
    setShowConnectFlow(false)
    await fetchConnection()
  }

  const handleDisconnect = async () => {
    try {
      await fetch('/api/tiktok?type=connection', { method: 'DELETE' })
      setConnection(null)
      setAccounts([])
    } catch (error) {
      console.error('Failed to disconnect:', error)
    }
  }

  const handleAccountSelect = (account: any) => {
    setActiveTab('compose')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  // Render connection status content
  const renderConnectionStatus = () => {
    if (connection) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">Utilisateur TikTok</p>
            <p className="font-medium">@{connection.username}</p>
          </div>
          <div className="p-4 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">Nom d'affichage</p>
            <p className="font-medium">{connection.display_name || 'Non défini'}</p>
          </div>
          <div className="p-4 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">Statut</p>
            <p className="font-medium">
              {connection.is_valid ? 'Connecté ✓' : 'Token expiré'}
            </p>
          </div>
          {connection.token_expires_at && (
            <div className="p-4 bg-muted/50 rounded-lg md:col-span-3">
              <p className="text-sm text-muted-foreground">Expire le</p>
              <p className="font-medium">
                {new Date(connection.token_expires_at).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          )}
          <div className="md:col-span-3 flex gap-2">
            <button
              onClick={handleDisconnect}
              className="btn-secondary"
              disabled={!connection.is_valid}
            >
              Déconnecter
            </button>
            {!connection.is_valid && (
              <button
                onClick={handleConnect}
                className="btn-primary"
              >
                Renouveler la connexion
              </button>
            )}
          </div>
        </div>
      )
    }

    if (showConnectFlow) {
      return <TikTokConnect onConnected={handleConnected} />
    }

    return (
      <div className="text-center py-8">
        <Info className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium mb-2">Aucune connexion TikTok</h3>
        <p className="text-muted-foreground mb-4">
          Connectez votre compte TikTok pour accéder à la publication, aux statistiques et à la gestion des vidéos.
        </p>
        <button
          onClick={handleConnect}
          className="btn-primary mx-auto"
        >
          Connecter TikTok
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">TikTok</h1>
          <p className="text-muted-foreground mt-1">
            Gérez vos comptes TikTok, créez et planifiez vos vidéos
          </p>
        </div>
        {!connection && (
          <button
            onClick={handleConnect}
            className="btn-primary flex items-center gap-2"
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
            Connecter TikTok
          </button>
        )}
      </div>

      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Statut de la connexion
            {connection?.is_valid ? (
              <CheckCircle className="h-5 w-5 text-green-500" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-500" />
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {renderConnectionStatus()}
        </CardContent>
      </Card>

      {/* Accounts & Composer */}
      {connection && connection.is_valid && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="accounts">Comptes ({accounts.length})</TabsTrigger>
            <TabsTrigger value="compose">Créer une vidéo</TabsTrigger>
          </TabsList>

          <TabsContent value="accounts">
            {accounts.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Info className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Aucun compte trouvé</h3>
                  <p className="text-muted-foreground">
                    Assurez-vous que votre compte TikTok a des pages/gérés associées.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {accounts.map((account) => (
                  <Card
                    key={account.id}
                    onClick={() => handleAccountSelect(account)}
                    className="cursor-pointer hover:shadow-md transition-shadow"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        {account.avatar_url && (
                          <img
                            src={account.avatar_url}
                            alt={account.username}
                            className="h-16 w-16 rounded-full object-cover"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">@{account.username}</p>
                          {account.display_name && (
                            <p className="text-sm text-muted-foreground truncate">
                              {account.display_name}
                            </p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                            <span>{account.follower_count?.toLocaleString() || 0} abonnés</span>
                            <span>{account.video_count || 0} vidéos</span>
                            {account.is_verified && (
                              <span className="text-blue-500">✓ Vérifié</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="compose">
            <TikTokPostComposer
              accounts={accounts}
              onPublish={async (post) => {
                await fetch('/api/tiktok?action=post', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(post),
                })
                fetchConnection()
              }}
              onSchedule={async (post, scheduledAt) => {
                await fetch('/api/tiktok?action=post', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ...post, scheduled_at: scheduledAt.toISOString() }),
                })
                fetchConnection()
              }}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}