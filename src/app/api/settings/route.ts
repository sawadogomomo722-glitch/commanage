import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getMetaAppConfig } from '@/lib/meta/config'

const ownerSettingsSchema = z.object({
  allow_registration: z.boolean().optional(),
  require_approval: z.boolean().optional(),
  max_users: z.number().int().positive().nullable().optional(),
  default_permissions: z.record(z.unknown()).optional(),
  default_limits: z.record(z.unknown()).optional(),
  ai_provider: z.enum(['openai', 'anthropic', 'demo']).optional(),
  openai_model: z.string().optional(),
  anthropic_model: z.string().optional(),
  meta_app_id: z.string().optional(),
  meta_app_secret: z.string().optional(),
  smtp_config: z.object({
    host: z.string(),
    port: z.number(),
    user: z.string(),
    password: z.string(),
    from: z.string().email(),
    secure: z.boolean(),
  }).nullable().optional(),
  backup_enabled: z.boolean().optional(),
  backup_frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']).optional(),
  maintenance_mode: z.boolean().optional(),
  maintenance_message: z.string().nullable().optional(),
})

export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  // Owner settings - only for owners
  if (action === 'owner' || action === 'ai-providers') {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('user_id', user.id)
      .single()

    if (!profile || profile.role !== 'OWNER') {
      return NextResponse.json({ error: 'Accès réservé au propriétaire' }, { status: 403 })
    }
  }

  switch (action) {
    case 'owner': {
      const { data, error } = await supabase
        .from('owner_settings')
        .select('*')
        .single()

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      // Don't return sensitive data
      const { meta_app_secret, smtp_config, ...safeData } = data
      return NextResponse.json({ settings: safeData, hasMetaSecret: !!meta_app_secret, hasSmtp: !!smtp_config })
    }

    case 'ai-providers': {
      const { data, error } = await supabase
        .from('ai_provider_settings')
        .select('id, provider, model, is_active, is_default, config, created_at')
        .order('created_at', { ascending: false })

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ providers: data })
    }

    case 'meta-config': {
      const config = getMetaAppConfig()
      return NextResponse.json({
        configured: !!(config.appId && config.appSecret),
        appId: config.appId ? config.appId.substring(0, 8) + '...' : null,
      })
    }

    case 'user-preferences': {
      const { data, error } = await supabase
        .from('profiles')
        .select('permissions, limits')
        .eq('user_id', user.id)
        .single()

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ preferences: data })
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

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', user.id)
    .single()

  if (!profile || profile.role !== 'OWNER') {
    return NextResponse.json({ error: 'Accès réservé au propriétaire' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const { action } = body

    switch (action) {
      case 'update-owner-settings': {
        const validated = ownerSettingsSchema.parse(body)

        const { data, error } = await supabase
          .from('owner_settings')
          .update(validated)
          .eq('id', (await supabase.from('owner_settings').select('id').single()).data!.id)
          .select()
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })

        await supabase.from('activity_logs').insert({
          user_id: user.id,
          actor_id: user.id,
          action: 'OWNER_SETTINGS_UPDATED',
          resource_type: 'owner_settings',
          resource_id: data.id,
          metadata: validated,
        })

        return NextResponse.json({ settings: data })
      }

      case 'add-ai-provider': {
        const { provider, apiKey, model, isDefault, config } = body
        if (!provider || !apiKey || !model) {
          return NextResponse.json({ error: 'Données manquantes' }, { status: 400 })
        }

        // If setting as default, unset others
        if (isDefault) {
          await supabase
            .from('ai_provider_settings')
            .update({ is_default: false })
            .eq('is_default', true)
        }

        const { encrypt } = await import('@/lib/crypto')
        const encryptedKey = encrypt(apiKey)

        const { data, error } = await supabase
          .from('ai_provider_settings')
          .insert({
            provider,
            api_key_encrypted: encryptedKey,
            model,
            is_active: true,
            is_default: isDefault || false,
            config: config || {},
          })
          .select('id, provider, model, is_active, is_default, config, created_at')
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })

        await supabase.from('activity_logs').insert({
          user_id: user.id,
          actor_id: user.id,
          action: 'AI_PROVIDER_ADDED',
          resource_type: 'ai_provider_settings',
          resource_id: data.id,
          metadata: { provider, model },
        })

        return NextResponse.json({ provider: data })
      }

      case 'set-default-ai-provider': {
        const { providerId } = body
        if (!providerId) return NextResponse.json({ error: 'Provider ID requis' }, { status: 400 })

        await supabase
          .from('ai_provider_settings')
          .update({ is_default: false })
          .eq('is_default', true)

        const { data, error } = await supabase
          .from('ai_provider_settings')
          .update({ is_default: true })
          .eq('id', providerId)
          .select()
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })

        // Also update owner_settings
        await supabase
          .from('owner_settings')
          .update({ ai_provider: data.provider })
          .eq('id', (await supabase.from('owner_settings').select('id').single()).data!.id)

        return NextResponse.json({ provider: data })
      }

      case 'toggle-ai-provider': {
        const { providerId, isActive } = body
        if (!providerId || typeof isActive !== 'boolean') {
          return NextResponse.json({ error: 'Données manquantes' }, { status: 400 })
        }

        const { data, error } = await supabase
          .from('ai_provider_settings')
          .update({ is_active: isActive })
          .eq('id', providerId)
          .select()
          .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 400 })
        return NextResponse.json({ provider: data })
      }

      case 'test-meta-connection': {
        const config = getMetaAppConfig()
        if (!config.appId || !config.appSecret) {
          return NextResponse.json({ error: 'Configuration Meta incomplète' }, { status: 400 })
        }

        // Test by fetching app info
        const response = await fetch(
          `https://graph.facebook.com/v19.0/${config.appId}?fields=id,name&access_token=${config.appId}|${config.appSecret}`
        )
        const data = await response.json()

        if (data.error) {
          return NextResponse.json({ error: data.error.message }, { status: 400 })
        }

        return NextResponse.json({ success: true, app: data })
      }

      default:
        return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Settings API error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', user.id)
    .single()

  if (!profile || profile.role !== 'OWNER') {
    return NextResponse.json({ error: 'Accès réservé au propriétaire' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const id = searchParams.get('id')

  if (action === 'ai-provider' && id) {
    const { error } = await supabase
      .from('ai_provider_settings')
      .delete()
      .eq('id', id)

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    await supabase.from('activity_logs').insert({
      user_id: user.id,
      actor_id: user.id,
      action: 'AI_PROVIDER_DELETED',
      resource_type: 'ai_provider_settings',
      resource_id: id,
    })

    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
}