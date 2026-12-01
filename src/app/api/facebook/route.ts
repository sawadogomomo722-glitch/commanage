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
        .from('facebook_connections')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ connections })
    }

    case 'pages': {
      const connectionId = searchParams.get('connection_id')
      let query = supabase
        .from('facebook_pages')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)

      if (connectionId) {
        query = query.eq('connection_id', connectionId)
      }

      const { data: pages, error } = await query.order('name')
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ pages })
    }

    case 'page-insights': {
      const pageId = searchParams.get('page_id')
      const metric = searchParams.get('metric') || 'page_impressions,page_engaged_users,page_fans'
      const period = searchParams.get('period') || 'day'
      const since = searchParams.get('since')
      const until = searchParams.get('until')

      if (!pageId) {
        return NextResponse.json({ error: 'Page ID requis' }, { status: 400 })
      }

      // Get page access token
      const { data: page } = await supabase
        .from('facebook_pages')
        .select('access_token_encrypted')
        .eq('id', pageId)
        .eq('user_id', user.id)
        .single()

      if (!page) {
        return NextResponse.json({ error: 'Page non trouvée' }, { status: 404 })
      }

      const accessToken = decrypt(page.access_token_encrypted)

      let url = `${META_GRAPH_URL}/${pageId}/insights?metric=${metric}&period=${period}&access_token=${accessToken}`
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

      const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/facebook/callback`
      const scopes = [
        'pages_show_list',
        'pages_read_engagement',
        'pages_manage_posts',
        'pages_manage_metadata',
        'pages_read_user_content',
        'instagram_basic',
        'instagram_manage_insights',
        'instagram_manage_comments',
      ].join(',')

      const oauthUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${config.appId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scopes}&response_type=code&state=${crypto.randomUUID()}`

      return NextResponse.json({ url: oauthUrl })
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
        const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/facebook/callback`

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
        const expiresIn = longLivedData.expires_in || 5184000 // 60 days default

        // Get user's pages
        const pagesResponse = await fetch(
          `${META_GRAPH_URL}/me/accounts?access_token=${longLivedToken}`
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
          .from('facebook_connections')
          .upsert({
            user_id: user.id,
            facebook_user_id: meData.id,
            access_token_encrypted: encryptedToken,
            token_expires_at: expiresAt.toISOString(),
            scopes: ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts'],
            is_valid: true,
          }, {
            onConflict: 'user_id,facebook_user_id'
          })
          .select()
          .single()

        if (connError) {
          return NextResponse.json({ error: connError.message }, { status: 400 })
        }

        // Save pages
        if (pagesData.data && pagesData.data.length > 0) {
          const pagesToInsert = pagesData.data.map((page: any) => ({
            connection_id: connection.id,
            user_id: user.id,
            page_id: page.id,
            name: page.name,
            category: page.category,
            picture_url: page.picture?.data?.url,
            access_token_encrypted: encrypt(page.access_token),
            tasks: page.tasks || [],
            is_published: true,
            is_active: true,
            followers_count: page.followers_count,
          }))

          await supabase.from('facebook_pages').upsert(pagesToInsert, {
            onConflict: 'connection_id,page_id'
          })

          // Also create social_accounts entries
          const socialAccounts = pagesData.data.map((page: any) => ({
            user_id: user.id,
            platform: 'FACEBOOK',
            platform_account_id: page.id,
            name: page.name,
            username: page.username,
            avatar_url: page.picture?.data?.url,
            access_token_encrypted: encrypt(page.access_token),
            token_expires_at: expiresAt.toISOString(),
            status: 'ACTIVE',
            is_default: false,
            metadata: { category: page.category, tasks: page.tasks },
          }))

          await supabase.from('social_accounts').upsert(socialAccounts, {
            onConflict: 'user_id,platform,platform_account_id'
          })
        }

        return NextResponse.json({ connection, pages: pagesData.data })
      }

      case 'disconnect': {
        const { connection_id } = body
        if (!connection_id) {
          return NextResponse.json({ error: 'Connection ID requis' }, { status: 400 })
        }

        // Delete pages first (cascade)
        await supabase.from('facebook_pages').delete().eq('connection_id', connection_id)
        await supabase.from('social_accounts').delete().eq('user_id', user.id).eq('platform', 'FACEBOOK')

        // Delete connection
        const { error } = await supabase
          .from('facebook_connections')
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
          .from('facebook_connections')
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
          // Mark as invalid
          await supabase
            .from('facebook_connections')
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
          .from('facebook_connections')
          .update({
            access_token_encrypted: encryptedToken,
            token_expires_at: expiresAt.toISOString(),
            is_valid: true,
            error_message: null,
            last_checked_at: new Date().toISOString(),
          })
          .eq('id', connection_id)

        // Update pages tokens
        const { data: pages } = await supabase
          .from('facebook_pages')
          .select('*')
          .eq('connection_id', connection_id)

        if (pages) {
          for (const page of pages) {
            const pageTokenResponse = await fetch(
              `${META_GRAPH_URL}/${page.page_id}?fields=access_token&access_token=${newToken}`
            )
            const pageTokenData = await pageTokenResponse.json()

            if (pageTokenData.access_token) {
              await supabase
                .from('facebook_pages')
                .update({ access_token_encrypted: encrypt(pageTokenData.access_token) })
                .eq('id', page.id)
            }
          }
        }

        return NextResponse.json({ success: true })
      }

      default:
        return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
    }
  } catch (error) {
    console.error('Facebook API error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}