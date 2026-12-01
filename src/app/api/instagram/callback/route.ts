import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getMetaAppConfig } from '@/lib/meta/config'
import { encrypt } from '@/lib/crypto'

const META_GRAPH_URL = 'https://graph.facebook.com/v19.0'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const error = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')

  if (error) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/instagram?error=${encodeURIComponent(errorDescription || error)}`
    )
  }

  if (!code) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/instagram?error=${encodeURIComponent('Code d\'autorisation manquant')}`
    )
  }

  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/auth/login?redirect=/instagram`
      )
    }

    const config = getMetaAppConfig()
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/instagram/callback`

    // Exchange code for user access token
    const tokenResponse = await fetch(
      `${META_GRAPH_URL}/oauth/access_token?client_id=${config.appId}&client_secret=${config.appSecret}&redirect_uri=${encodeURIComponent(redirectUri)}&code=${code}`
    )
    const tokenData = await tokenResponse.json()

    if (tokenData.error) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/instagram?error=${encodeURIComponent(tokenData.error.message)}`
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

    // Get user's Instagram accounts via Facebook pages
    const pagesResponse = await fetch(
      `${META_GRAPH_URL}/me/accounts?fields=id,name,instagram_business_account{id,username,name,profile_picture_url,biography,media_count,followers_count,follows_count,account_type}&access_token=${longLivedToken}`
    )
    const pagesData = await pagesResponse.json()

    if (pagesData.error) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/instagram?error=${encodeURIComponent(pagesData.error.message)}`
      )
    }

    // Get user info
    const meResponse = await fetch(
      `${META_GRAPH_URL}/me?fields=id,name&access_token=${longLivedToken}`
    )
    const meData = await meResponse.json()

    // Save connection
    const expiresAt = new Date()
    expiresAt.setSeconds(expiresAt.getSeconds() + expiresIn)

    const { data: connection, error: connError } = await supabase
      .from('instagram_connections')
      .upsert({
        user_id: user.id,
        instagram_user_id: meData.id,
        username: meData.name,
        account_type: 'BUSINESS',
        access_token_encrypted: encrypt(longLivedToken),
        token_expires_at: expiresAt.toISOString(),
        scopes: ['instagram_basic', 'instagram_manage_insights', 'instagram_manage_comments', 'instagram_content_publish'],
        is_valid: true,
      }, {
        onConflict: 'user_id,instagram_user_id'
      })
      .select()
      .single()

    if (connError) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/instagram?error=${encodeURIComponent(connError.message)}`
      )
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
        access_token_encrypted: encrypt(longLivedToken),
        token_expires_at: expiresAt.toISOString(),
        status: 'ACTIVE',
        is_default: false,
        metadata: { account_type: acc.account_type },
      }))

      await supabase.from('social_accounts').upsert(socialAccounts, {
        onConflict: 'user_id,platform,platform_account_id'
      })
    }

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/instagram?success=true`)
  } catch (error) {
    console.error('Instagram callback error:', error)
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/instagram?error=${encodeURIComponent('Erreur lors de la connexion')}`
    )
  }
}