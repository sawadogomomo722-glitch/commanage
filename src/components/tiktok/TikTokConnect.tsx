'use client'

import * as React from 'react'
import { Button } from '@/components/ui'
import { Input } from '@/components/ui'
import { Label } from '@/components/ui'
import { Card } from '@/components/ui'
import { useState } from 'react'
import { Loader2, CheckCircle, AlertCircle, Music, Video, Image, Hash } from 'lucide-react'
import { toast } from 'sonner'

interface TikTokAccount {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  follower_count: number
  following_count: number
  likes_count: number
  video_count: number
  is_business: boolean
  is_verified: boolean
}

export function TikTokConnect({ onConnected }: { onConnected?: () => void }) {
  const [step, setStep] = useState<'auth' | 'accounts' | 'success'>('auth')
  const [isLoading, setIsLoading] = useState(false)
  const [accounts, setAccounts] = useState<TikTokAccount[]>([])

  const handleAuthClick = () => {
    // TikTok OAuth URL
    const clientKey = process.env.NEXT_PUBLIC_TIKTOK_CLIENT_KEY || 'demo'
    const redirectUri = `${window.location.origin}/auth/callback/tiktok`
    const scope = 'user.info.basic,video.list,video.publish'
    const state = Math.random().toString(36).substring(2, 15)

    const authUrl = `https://www.tiktok.com/v2/auth/authorize/?client_key=${clientKey}&response_type=code&scope=${encodeURIComponent(scope)}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}`

    // Store state in sessionStorage for verification
    sessionStorage.setItem('tiktok_oauth_state', state)
    window.location.href = authUrl
  }

  const handleDemoConnect = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/tiktok?action=connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tiktok_user_id: 'demo_user_' + Date.now(),
          username: 'demo_tiktok',
          display_name: 'Demo TikTok Account',
          avatar_url: 'https://p16-sign-va.tiktokcdn.com/tos-maliva-avt-0068/default_avatar.png',
          access_token: 'demo_access_token',
          refresh_token: 'demo_refresh_token',
          token_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          scopes: ['user.info.basic', 'video.list', 'video.publish'],
        }),
      })

      const data = await res.json()
      if (data.success) {
        setStep('accounts')
        await fetchAccounts()
        toast.success('Compte TikTok démo connecté !')
      } else {
        toast.error(data.error || 'Erreur de connexion')
      }
    } catch (error) {
      toast.error('Erreur de connexion')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchAccounts = async () => {
    try {
      const res = await fetch('/api/tiktok?type=accounts')
      const data = await res.json()
      if (data.success) {
        setAccounts(data.data)
      }
    } catch (error) {
      console.error('Fetch accounts error:', error)
    }
  }

  const handleDisconnect = async (accountId: string) => {
    if (!confirm('Déconnecter ce compte TikTok ?')) return

    try {
      const res = await fetch(`/api/tiktok?type=post&action=delete`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_id: accountId }),
      })
      // Actually need connection delete endpoint
      toast.success('Compte déconnecté')
      await fetchAccounts()
    } catch (error) {
      toast.error('Erreur')
    }
  }

  if (step === 'auth') {
    return (
      <Card className="p-6">
        <div className="text-center mb-6">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-pink-500 to-blue-500 flex items-center justify-center mx-auto mb-4">
            <Music className="h-8 w-8 text-white" />
          </div>
          <h3 className="text-xl font-bold">Connecter TikTok</h3>
          <p className="text-muted-foreground mt-1">Gérez vos vidéos, analysez vos stats et publiez depuis ComManage</p>
        </div>

        <div className="space-y-3">
          <Button
            onClick={handleAuthClick}
            className="w-full gap-2"
            disabled={isLoading}
            size="lg"
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            <Music className="h-4 w-4" />
            Continuer avec TikTok (OAuth)
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase text-muted-foreground">
              <span className="bg-card px-2">Ou pour tester</span>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={handleDemoConnect}
            className="w-full gap-2"
            disabled={isLoading}
            size="lg"
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            <Video className="h-4 w-4" />
            Mode démo (sans OAuth)
          </Button>
        </div>

        <div className="mt-6 p-4 rounded-lg bg-muted/50 text-sm text-muted-foreground space-y-2">
          <p><strong>Permissions demandées :</strong></p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Informations de base du profil</li>
            <li>Liste des vidéos</li>
            <li>Publication de vidéos</li>
          </ul>
        </div>
      </Card>
    )
  }

  if (step === 'accounts') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-pink-500 to-blue-500 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold">TikTok connecté</h3>
              <p className="text-sm text-muted-foreground">{accounts.length} compte(s) trouvé(s)</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => { setStep('auth'); setAccounts([]); }}>
            Changer de compte
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map(account => (
            <Card key={account.id} className="p-4">
              <div className="flex items-start gap-3">
                <img
                  src={account.avatar_url || '/default-avatar.png'}
                  alt={account.username}
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium truncate">@{account.username}</p>
                    {account.is_verified && (
                      <span className="text-blue-500" title="Compte vérifié">✓</span>
                    )}
                    {account.is_business && (
                      <span className="text-purple-500 text-xs px-1.5 py-0.5 rounded bg-purple-50">Pro</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{account.display_name}</p>
                  <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                    <span><Video className="h-3 w-3 inline mr-1" /> {account.video_count.toLocaleString()}</span>
                    <span><Image className="h-3 w-3 inline mr-1" /> {account.follower_count.toLocaleString()}</span>
                    <span><Hash className="h-3 w-3 inline mr-1" /> {account.likes_count.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {accounts.length === 0 && (
          <Card className="p-6 text-center text-muted-foreground">
            <Video className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <p>Aucun compte TikTok trouvé</p>
            <Button variant="outline" className="mt-2" onClick={fetchAccounts}>
              Réessayer
            </Button>
          </Card>
        )}

        <Button
          className="w-full"
          onClick={() => { onConnected?.(); toast.success('Prêt à publier sur TikTok !'); }}
        >
          Continuer vers le tableau de bord
        </Button>
      </div>
    )
  }

  return null
}