import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { encrypt, decrypt } from '@/lib/crypto'
import { getMetaAppConfig } from '@/lib/meta/config'

const META_GRAPH_URL = 'https://graph.facebook.com/v19.0'

export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  switch (action) {
    case 'connections': {
      const { data: connections, error } = await supabase
        .from('instagram_connections')
        .select(`
          *,
          instagram_accounts (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ connections })
    }

    case 'accounts': {
      const connectionId = searchParams.get('connection_id')
      let query = supabase
        .from('instagram_accounts')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)

      if (connectionId) {
        query = query.eq('connection_id', connectionId)
      }

      const { data: accounts, error } = await query.order('username')
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ accounts })
    }

    case 'account-insights': {
      const accountId = searchParams.get('account_id')
      const metric = searchParams.get('metric') || 'impressions,reach,engagement,profile_views,website_clicks,follower_count'
      const period = searchParams.get('period') || 'day'
      const since = searchParams.get('since')
      const until = searchParams.get('until')

      if (!accountId) {
        return NextResponse.json({ error: 'Account ID requis' }, { status: 400 })
      }

      const { data: account } = await supabase
        .from('instagram_accounts')
        .select('access_token_encrypted, instagram_id')
        .eq('id', accountId)
        .eq('user_id', user.id)
        .single()

      if (!account) {
        return NextResponse.json({ error: 'Compte non trouvé' }, { status: 404 })
      }

      const accessToken = decrypt(account.access_token_encrypted)

      let url = `${META_GRAPH_URL}/${account.instagram_id}/insights?metric=${metric}&period=${period}&access_token=${accessToken}`
      if (since) url += `&since=${since}`
      if (until) url += `&until=${until}`

      const response = await fetch(url)
      const data = await response.json()

      if (data.error) {
        return NextResponse.json({ error: data.error.message }, { status: 400 })
      }

      return NextResponse.json({ insights: data.data })
    }

    case 'oauth-url': {
      const config = getMetaAppConfig()
      if (!config.appId) {
        return NextResponse.json({ error: 'Configuration Meta manquante' }, { status: 500 })
      }

      const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/instagram/callback`
      const scopes = [
        'instagram_basic',
        'instagram_manage_insights',
        'instagram_manage_comments',
        'instagram_content_publish',
      ].join(',')

      const oauthUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${config.appId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scopes}&response_type=code&state=${crypto.randomUUID()}`

      return NextResponse.json({ url: oauthUrl })
    }

    case 'connection-methods': {
      return NextResponse.json({
        methods: [
          {
            id: 'facebook_login',
            name: 'Via Facebook Login (Recommandé)',
            description: 'Connectez-vous via Facebook pour accéder aux comptes Instagram Business/Creator liés à vos pages Facebook',
            steps: [
              'Cliquez sur "Connecter via Facebook"',
              'Autorisez l\'accès à vos pages Facebook',
              'Sélectionnez les comptes Instagram à connecter',
            ],
            requires: 'Page Facebook liée au compte Instagram',
          },
          {
            id: 'instagram_basic',
            name: 'Instagram Basic Display (Comptes personnels)',
            description: 'Pour les comptes personnels Instagram (accès limité aux médias publics)',
            steps: [
              'Configuration dans Meta Developer Console',
              'Ajout de l\'URI de redirection',
              'Révision de l\'application requise',
            ],
            requires: 'Révision Meta pour production',
            limitations: [
              'Comptes personnels uniquement',
              'Pas de publication',
              'Pas de gestion des commentaires',
              'Médias publics uniquement',
            ],
          },
        ],
      })
    }

    default:
      return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
  }
}

export async function POST(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { action } = body

    switch (action) {
      case 'exchange-code': {
        const { code } = body
        if (!code) {
          return NextResponse.json({ error: 'Code requis' }, { status: 400 })
        }

        const config = getMetaAppConfig()
        const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/instagram/callback`

        // Exchange code for user access token
        const tokenResponse = await fetch(
          `${META_GRAPH_URL}/oauth/access_token?client_id=${config.appId}&client_secret=${config.appSecret}&redirect_uri=${encodeURIComponent(redirectUri)}&code=${code}`
        )
        const tokenData = await tokenResponse.json()

        if (tokenData.error) {
          return NextResponse.json({ error: tokenData.error.message }, { status: 400 })
        }

        const userAccessToken = tokenData.access_token

        // Get long-lived token
        const longLivedResponse = await fetch(
          `${META_GRAPH_URL}/oauth/access_token?grant_type=fb_exchange_token&client_id=${config.appId}&client_secret=${config.appSecret}&fb_exchange_token=${userAccessToken}`
        )
        const longLivedData = await longLivedResponse.json()

        const longLivedToken = longLivedData.access_token || userAccessToken
        const expiresIn = longLivedData.expires_in || 5184000

        // Get user's Instagram accounts via Facebook pages
        const pagesResponse = await fetch(
          `${META_GRAPH_URL}/me/accounts?fields=id,name,instagram_business_account{id,username,name,profile_picture_url,biography,media_count,followers_count,follows_count,account_type}&access_token=${longLivedToken}`
        )
        const pagesData = await pagesResponse.json()

        if (pagesData.error) {
          return NextResponse.json({ error: pagesData.error.message }, { status: 400 })
        }

        // Get user info
        const meResponse = await fetch(
          `${META_GRAPH_URL}/me?fields=id,name&access_token=${longLivedToken}`
        )
        const meData = await meResponse.json()

        // Save connection
        const encryptedToken = encrypt(longLivedToken)
        const expiresAt = new Date()
        expiresAt.setSeconds(expiresAt.getSeconds() + expiresIn)

        const { data: connection, error: connError } = await supabase
          .from('instagram_connections')
          .upsert({
            user_id: user.id,
            instagram_user_id: meData.id,
            username: meData.name,
            account_type: 'BUSINESS',
            access_token_encrypted: encryptedToken,
            token_expires_at: expiresAt.toISOString(),
            scopes: ['instagram_basic', 'instagram_manage_insights', 'instagram_manage_comments', 'instagram_content_publish'],
            is_valid: true,
          }, {
            onConflict: 'user_id,instagram_user_id'
          })
          .select()
          .single()

        if (connError) {
          return NextResponse.json({ error: connError.message }, { status: 400 })
        }

        // Save Instagram accounts
        const instagramAccounts = []
        if (pagesData.data) {
          for (const page of pagesData.data) {
            if (page.instagram_business_account) {
              const ig = page.instagram_business_account
              instagramAccounts.push({
                connection_id: connection.id,
                user_id: user.id,
                instagram_id: ig.id,
                username: ig.username,
                name: ig.name,
                biography: ig.biography,
                profile_picture_url: ig.profile_picture_url,
                account_type: ig.account_type || 'BUSINESS',
                media_count: ig.media_count || 0,
                followers_count: ig.followers_count || 0,
                follows_count: ig.follows_count || 0,
                is_active: true,
              })
            }
          }
        }

        if (instagramAccounts.length > 0) {
          await supabase.from('instagram_accounts').upsert(instagramAccounts, {
            onConflict: 'connection_id,instagram_id'
          })

          // Also create social_accounts entries
          const socialAccounts = instagramAccounts.map(acc => ({
            user_id: user.id,
            platform: 'INSTAGRAM',
            platform_account_id: acc.instagram_id,
            name: acc.name,
            username: acc.username,
            avatar_url: acc.profile_picture_url,
            access_token_encrypted: encryptedToken,
            token_expires_at: expiresAt.toISOString(),
            status: 'ACTIVE',
            is_default: false,
            metadata: { account_type: acc.account_type },
          }))

          await supabase.from('social_accounts').upsert(socialAccounts, {
            onConflict: 'user_id,platform,platform_account_id'
          })
        }

        return NextResponse.json({ connection, accounts: instagramAccounts })
      }

      case 'disconnect': {
        const { connection_id } = body
        if (!connection_id) {
          return NextResponse.json({ error: 'Connection ID requis' }, { status: 400 })
        }

        await supabase.from('instagram_accounts').delete().eq('connection_id', connection_id)
        await supabase.from('social_accounts').delete().eq('user_id', user.id).eq('platform', 'INSTAGRAM')

        const { error } = await supabase
          .from('instagram_connections')
          .delete()
          .eq('id', connection_id)
          .eq('user_id', user.id)

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })

        return NextResponse.json({ success: true })
      }

      case 'refresh-token': {
        const { connection_id } = body
        if (!connection_id) {
          return NextResponse.json({ error: 'Connection ID requis' }, { status: 400 })
        }

        const { data: connection } = await supabase
          .from('instagram_connections')
          .select('*')
          .eq('id', connection_id)
          .eq('user_id', user.id)
          .single()

        if (!connection) {
          return NextResponse.json({ error: 'Connexion non trouvée' }, { status: 404 })
        }

        const config = getMetaAppConfig()
        const currentToken = decrypt(connection.access_token_encrypted)

        const response = await fetch(
          `${META_GRAPH_URL}/oauth/access_token?grant_type=fb_exchange_token&client_id=${config.appId}&client_secret=${config.appSecret}&fb_exchange_token=${currentToken}`
        )
        const data = await response.json()

        if (data.error) {
          await supabase
            .from('instagram_connections')
            .update({ is_valid: false, error_message: data.error.message })
            .eq('id', connection_id)

          return NextResponse.json({ error: data.error.message }, { status: 400 })
        }

        const newToken = data.access_token
        const expiresIn = data.expires_in || 5184000
        const expiresAt = new Date()
        expiresAt.setSeconds(expiresAt.getSeconds() + expiresIn)

        const encryptedToken = encrypt(newToken)

        await supabase
          .from('instagram_connections')
          .update({
            access_token_encrypted: encryptedToken,
            token_expires_at: expiresAt.toISOString(),
            is_valid: true,
            error_message: null,
            last_checked_at: new Date().toISOString(),
          })
          .eq('id', connection_id)

        // Update accounts tokens
        await supabase
          .from('instagram_accounts')
          .update({ access_token_encrypted: encryptedToken, token_expires_at: expiresAt.toISOString() })
          .eq('connection_id', connection_id)

        await supabase
          .from('social_accounts')
          .update({ access_token_encrypted: encryptedToken, token_expires_at: expiresAt.toISOString() })
          .eq('user_id', user.id)
          .eq('platform', 'INSTAGRAM')

        return NextResponse.json({ success: true })
      }

      default:
        return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
    }
  } catch (error) {
    console.error('Instagram API error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}