import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { handleFacebookWebhook, handleInstagramWebhook } from '@/lib/meta/webhooks'

// Supabase service role client for webhooks
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const mode = searchParams.get('hub.mode')
  const challenge = searchParams.get('hub.challenge')
  const verifyToken = searchParams.get('hub.verify_token')

  // Meta webhook verification
  const expectedToken = process.env.META_WEBHOOK_VERIFY_TOKEN

  if (mode === 'subscribe' && challenge) {
    if (verifyToken === expectedToken) {
      return new NextResponse(challenge, { status: 200 })
    }
    return NextResponse.json({ error: 'Token de vérification invalide' }, { status: 403 })
  }

  return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const signature = request.headers.get('x-hub-signature-256')

    // Verify signature
    const appSecret = process.env.META_APP_SECRET
    if (appSecret && signature) {
      const crypto = await import('crypto')
      const expectedSignature = 'sha256=' + crypto.createHmac('sha256', appSecret)
        .update(JSON.stringify(body))
        .digest('hex')

      if (signature !== expectedSignature) {
        console.warn('Invalid webhook signature')
        return NextResponse.json({ error: 'Signature invalide' }, { status: 401 })
      }
    }

    const { object, entry } = body

    if (object === 'page') {
      // Facebook Page webhook
      for (const item of entry) {
        for (const change of item.changes || []) {
          await handleFacebookWebhook(change, supabaseAdmin)
        }
      }
    } else if (object === 'instagram') {
      // Instagram webhook
      for (const item of entry) {
        for (const change of item.changes || []) {
          await handleInstagramWebhook(change, supabaseAdmin)
        }
      }
    } else if (object === 'user') {
      // User-level webhooks (permissions, etc.)
      console.log('User webhook:', entry)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Erreur de traitement' }, { status: 500 })
  }
}