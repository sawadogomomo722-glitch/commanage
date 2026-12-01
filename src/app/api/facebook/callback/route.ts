import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getMetaAppConfig } from '@/lib/meta/config'

const META_GRAPH_URL = 'https://graph.facebook.com/v19.0'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const error = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')

  if (error) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/facebook?error=${encodeURIComponent(errorDescription || error)}`
    )
  }

  if (!code) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/facebook?error=${encodeURIComponent('Code d\'autorisation manquant')}`
    )
  }

  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/auth/login?redirect=/facebook`
      )
    }

    const config = getMetaAppConfig()
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/facebook/callback`

    // Exchange code for user access token
    const tokenResponse = await fetch(
      `${META_GRAPH_URL}/oauth/access_token?client_id=${config.appId}&client_secret=${config.appSecret}&redirect_uri=${encodeURIComponent(redirectUri)}&code=${code}`
    )
    const tokenData = await tokenResponse.json()

    if (tokenData.error) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/facebook?error=${encodeURIComponent(tokenData.error.message)}`
      )
    }

    const userAccessToken = tokenData.access_token

    // Get long-lived token
    const longLivedResponse = await fetch(
      `${META_GRAPH_URL}/oauth/access_token?grant_type=fb_exchange_token&client_id=${config.appId}&client_secret=${config.appSecret}&fb_exchange_token=${userAccessToken}`
    )
    const longLivedData = await longLivedResponse.json()

    const longLivedToken = longLivedData.access_token || userAccessToken
    const expiresIn = longLivedData.expires_in || 5184000

    // Get user's pages
    const pagesResponse = await fetch(
      `${META_GRAPH_URL}/me/accounts?access_token=${longLivedToken}`
    )
    const pagesData = await pagesResponse.json()

    if (pagesData.error) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/facebook?error=${encodeURIComponent(pagesData.error.message)}`
      )
    }

    // Get user info
    const meResponse = await fetch(
      `${META_GRAPH_URL}/me?fields=id,name&access_token=${longLivedToken}`
    )
    const meData = await meResponse.json()

    // Import crypto functions
    const { encrypt } = await import('@/lib/crypto')

    // Save connection
    const expiresAt = new Date()
    expiresAt.setSeconds(expiresAt.getSeconds() + expiresIn)

    const { data: connection, error: connError } = await supabase
      .from('facebook_connections')
      .upsert({
        user_id: user.id,
        facebook_user_id: meData.id,
        access_token_encrypted: encrypt(longLivedToken),
        token_expires_at: expiresAt.toISOString(),
        scopes: ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts'],
        is_valid: true,
      }, {
        onConflict: 'user_id,facebook_user_id'
      })
      .select()
      .single()

    if (connError) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/facebook?error=${encodeURIComponent(connError.message)}`
      )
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

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/facebook?success=true`)
  } catch (error) {
    console.error('Facebook callback error:', error)
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/facebook?error=${encodeURIComponent('Erreur lors de la connexion')}`
    )
  }
}