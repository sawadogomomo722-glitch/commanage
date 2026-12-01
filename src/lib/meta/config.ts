// Meta (Facebook/Instagram) Configuration

export interface MetaAppConfig {
  appId: string
  appSecret: string
  webhookVerifyToken: string
}

let cachedConfig: MetaAppConfig | null = null

export function getMetaAppConfig(): MetaAppConfig {
  if (cachedConfig) return cachedConfig

  const appId = process.env.META_APP_ID
  const appSecret = process.env.META_APP_SECRET
  const webhookVerifyToken = process.env.META_WEBHOOK_VERIFY_TOKEN

  if (!appId || !appSecret) {
    console.warn('Meta app credentials not configured')
  }

  cachedConfig = {
    appId: appId || '',
    appSecret: appSecret || '',
    webhookVerifyToken: webhookVerifyToken || '',
  }

  return cachedConfig
}

export function getMetaOAuthConfig() {
  const config = getMetaAppConfig()
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/facebook/callback`

  return {
    clientId: config.appId,
    clientSecret: config.appSecret,
    redirectUri,
    scopes: {
      facebook: [
        'pages_show_list',
        'pages_read_engagement',
        'pages_manage_posts',
        'pages_manage_metadata',
        'pages_read_user_content',
        'instagram_basic',
        'instagram_manage_insights',
        'instagram_manage_comments',
      ],
      instagram: [
        'instagram_basic',
        'instagram_manage_insights',
        'instagram_manage_comments',
        'instagram_content_publish',
      ],
    },
  }
}

export const META_GRAPH_URL = 'https://graph.facebook.com/v19.0'
export const META_OAUTH_URL = 'https://www.facebook.com/v19.0/dialog/oauth'

export const FACEBOOK_PERMISSIONS = {
  // Page permissions
  PAGES_SHOW_LIST: 'pages_show_list',
  PAGES_READ_ENGAGEMENT: 'pages_read_engagement',
  PAGES_MANAGE_POSTS: 'pages_manage_posts',
  PAGES_MANAGE_METADATA: 'pages_manage_metadata',
  PAGES_READ_USER_CONTENT: 'pages_read_user_content',
  PAGES_MANAGE_ADS: 'pages_manage_ads',
  PAGES_MANAGE_ENGAGEMENT: 'pages_manage_engagement',
  PAGES_MANAGE_INSTANT_ARTICLES: 'pages_manage_instant_articles',

  // Instagram permissions
  INSTAGRAM_BASIC: 'instagram_basic',
  INSTAGRAM_MANAGE_INSIGHTS: 'instagram_manage_insights',
  INSTAGRAM_MANAGE_COMMENTS: 'instagram_manage_comments',
  INSTAGRAM_CONTENT_PUBLISH: 'instagram_content_publish',
  INSTAGRAM_MANAGE_MESSAGES: 'instagram_manage_messages',

  // Business management
  BUSINESS_MANAGEMENT: 'business_management',
  WHATSAPP_BUSINESS_MANAGEMENT: 'whatsapp_business_management',
} as const

export const REQUIRED_FACEBOOK_SCOPES = [
  FACEBOOK_PERMISSIONS.PAGES_SHOW_LIST,
  FACEBOOK_PERMISSIONS.PAGES_READ_ENGAGEMENT,
  FACEBOOK_PERMISSIONS.PAGES_MANAGE_POSTS,
  FACEBOOK_PERMISSIONS.PAGES_MANAGE_METADATA,
  FACEBOOK_PERMISSIONS.PAGES_READ_USER_CONTENT,
] as const

export const REQUIRED_INSTAGRAM_SCOPES = [
  FACEBOOK_PERMISSIONS.INSTAGRAM_BASIC,
  FACEBOOK_PERMISSIONS.INSTAGRAM_MANAGE_INSIGHTS,
  FACEBOOK_PERMISSIONS.INSTAGRAM_MANAGE_COMMENTS,
  FACEBOOK_PERMISSIONS.INSTAGRAM_CONTENT_PUBLISH,
] as const

// Token management
export async function getLongLivedToken(shortLivedToken: string): Promise<{ access_token: string; expires_in: number }> {
  const config = getMetaAppConfig()
  const response = await fetch(
    `${META_GRAPH_URL}/oauth/access_token?grant_type=fb_exchange_token&client_id=${config.appId}&client_secret=${config.appSecret}&fb_exchange_token=${shortLivedToken}`
  )

  if (!response.ok) {
    throw new Error('Failed to exchange token')
  }

  return response.json()
}

export async function debugToken(accessToken: string): Promise<{ data: { is_valid: boolean; expires_at: number; scopes: string[] } }> {
  const config = getMetaAppConfig()
  const response = await fetch(
    `${META_GRAPH_URL}/debug_token?input_token=${accessToken}&access_token=${config.appId}|${config.appSecret}`
  )

  if (!response.ok) {
    throw new Error('Failed to debug token')
  }

  return response.json()
}

export async function refreshPageToken(pageAccessToken: string): Promise<{ access_token: string }> {
  const config = getMetaAppConfig()
  const response = await fetch(
    `${META_GRAPH_URL}/oauth/access_token?grant_type=fb_exchange_token&client_id=${config.appId}&client_secret=${config.appSecret}&fb_exchange_token=${pageAccessToken}`
  )

  if (!response.ok) {
    throw new Error('Failed to refresh page token')
  }

  return response.json()
}