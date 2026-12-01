// AI Tools - Functions that the AI can call to perform actions

import { createClient } from '@supabase/supabase-js'
import { AITool } from '@/lib/ai/providers'
import { AIContext } from '@/lib/ai/context'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Tool definitions
export const TOOL_DEFINITIONS: Record<string, AITool> = {
  create_post: {
    name: 'create_post',
    description: 'Créer une nouvelle publication pour Facebook et/ou Instagram',
    parameters: {
      type: 'object',
      properties: {
        platform: { type: 'string', enum: ['FACEBOOK', 'INSTAGRAM', 'BOTH'], description: 'Plateforme(s) cible' },
        facebook_text: { type: 'string', description: 'Texte pour Facebook' },
        instagram_text: { type: 'string', description: 'Texte pour Instagram' },
        hashtags: { type: 'array', items: { type: 'string' }, description: 'Hashtags à inclure' },
        link: { type: 'string', description: 'Lien à partager' },
        scheduled_at: { type: 'string', description: 'Date de publication programmée (ISO 8601)' },
      },
      required: ['platform'],
    },
    required_permissions: ['can_create_posts'],
  },

  schedule_post: {
    name: 'schedule_post',
    description: 'Programmer une publication existante',
    parameters: {
      type: 'object',
      properties: {
        post_id: { type: 'string', description: 'ID de la publication' },
        scheduled_at: { type: 'string', description: 'Date de publication (ISO 8601)' },
        timezone: { type: 'string', default: 'Europe/Paris' },
      },
      required: ['post_id', 'scheduled_at'],
    },
    required_permissions: ['can_schedule_posts'],
  },

  publish_post: {
    name: 'publish_post',
    description: 'Publier immédiatement une publication programmée ou en brouillon',
    parameters: {
      type: 'object',
      properties: {
        post_id: { type: 'string', description: 'ID de la publication' },
      },
      required: ['post_id'],
    },
    required_permissions: ['can_publish_posts'],
  },

  get_posts: {
    name: 'get_posts',
    description: 'Récupérer la liste des publications',
    parameters: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['DRAFT', 'SCHEDULED', 'PUBLISHED', 'FAILED', 'ALL'], default: 'ALL' },
        platform: { type: 'string', enum: ['FACEBOOK', 'INSTAGRAM', 'BOTH', 'ALL'], default: 'ALL' },
        limit: { type: 'number', default: 20 },
      },
    },
    required_permissions: [],
  },

  search_groups: {
    name: 'search_groups',
    description: 'Rechercher des groupes Facebook pertinents',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Mots-clés de recherche' },
        category: { type: 'string', enum: ['SALES', 'ENTREPRENEURS', 'LOCAL', 'NICHE', 'NETWORKING', 'SUPPORT', 'OTHER'] },
        location: { type: 'string', description: 'Localisation géographique' },
        min_members: { type: 'number' },
        max_members: { type: 'number' },
      },
      required: ['query'],
    },
    required_permissions: ['can_search_groups'],
  },

  save_group: {
    name: 'save_group',
    description: 'Sauvegarder un groupe trouvé',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Nom du groupe' },
        url: { type: 'string', description: 'URL du groupe' },
        category: { type: 'string', enum: ['SALES', 'ENTREPRENEURS', 'LOCAL', 'NICHE', 'NETWORKING', 'SUPPORT', 'OTHER'] },
        description: { type: 'string' },
        member_count: { type: 'number' },
        is_private: { type: 'boolean' },
        keywords: { type: 'array', items: { type: 'string' } },
      },
      required: ['name', 'url'],
    },
    required_permissions: ['can_search_groups'],
  },

  analyze_group: {
    name: 'analyze_group',
    description: 'Analyser un groupe pour trouver des opportunités',
    parameters: {
      type: 'object',
      properties: {
        group_id: { type: 'string', description: 'ID du groupe à analyser' },
      },
      required: ['group_id'],
    },
    required_permissions: ['can_search_groups'],
  },

  create_prospect: {
    name: 'create_prospect',
    description: 'Créer un nouveau prospect dans le CRM',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Nom du prospect' },
        username: { type: 'string' },
        profile_url: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' },
        company: { type: 'string' },
        position: { type: 'string' },
        source: { type: 'string', enum: ['FACEBOOK_GROUP', 'FACEBOOK_COMMENT', 'FACEBOOK_MESSAGE', 'INSTAGRAM_COMMENT', 'INSTAGRAM_DM', 'INSTAGRAM_MENTION', 'REFERRAL', 'MANUAL', 'OTHER'] },
        status: { type: 'string', enum: ['NEW', 'TO_CONTACT', 'CONTACTED', 'INTERESTED', 'CLIENT', 'NOT_INTERESTED', 'ARCHIVED'], default: 'NEW' },
        priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'], default: 'MEDIUM' },
        tags: { type: 'array', items: { type: 'string' } },
        notes: { type: 'string' },
      },
      required: ['name', 'source'],
    },
    required_permissions: ['can_manage_prospects'],
  },

  get_prospects: {
    name: 'get_prospects',
    description: 'Récupérer la liste des prospects',
    parameters: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['NEW', 'TO_CONTACT', 'CONTACTED', 'INTERESTED', 'CLIENT', 'NOT_INTERESTED', 'ARCHIVED', 'ALL'], default: 'ALL' },
        priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT', 'ALL'], default: 'ALL' },
        limit: { type: 'number', default: 20 },
      },
    },
    required_permissions: ['can_manage_prospects'],
  },

  update_prospect: {
    name: 'update_prospect',
    description: 'Mettre à jour un prospect',
    parameters: {
      type: 'object',
      properties: {
        prospect_id: { type: 'string', description: 'ID du prospect' },
        status: { type: 'string', enum: ['NEW', 'TO_CONTACT', 'CONTACTED', 'INTERESTED', 'CLIENT', 'NOT_INTERESTED', 'ARCHIVED'] },
        priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] },
        notes: { type: 'string' },
        next_follow_up_at: { type: 'string', description: 'Prochaine relance (ISO 8601)' },
      },
      required: ['prospect_id'],
    },
    required_permissions: ['can_manage_prospects'],
  },

  add_prospect_interaction: {
    name: 'add_prospect_interaction',
    description: 'Ajouter une interaction avec un prospect',
    parameters: {
      type: 'object',
      properties: {
        prospect_id: { type: 'string', description: 'ID du prospect' },
        type: { type: 'string', enum: ['NOTE', 'CALL', 'EMAIL', 'MESSAGE', 'MEETING', 'TASK', 'AI_ANALYSIS'] },
        content: { type: 'string', description: 'Contenu de l\'interaction' },
      },
      required: ['prospect_id', 'type', 'content'],
    },
    required_permissions: ['can_manage_prospects'],
  },

  get_statistics: {
    name: 'get_statistics',
    description: 'Récupérer les statistiques de performance',
    parameters: {
      type: 'object',
      properties: {
        period: { type: 'string', enum: ['DAY', 'WEEK', 'MONTH', 'QUARTER', 'YEAR'], default: 'MONTH' },
        platform: { type: 'string', enum: ['FACEBOOK', 'INSTAGRAM', 'ALL'], default: 'ALL' },
      },
    },
    required_permissions: ['can_view_statistics'],
  },

  get_account_info: {
    name: 'get_account_info',
    description: 'Obtenir les informations des comptes connectés',
    parameters: {
      type: 'object',
      properties: {
        platform: { type: 'string', enum: ['FACEBOOK', 'INSTAGRAM', 'ALL'], default: 'ALL' },
      },
    },
    required_permissions: [],
  },

  create_automation: {
    name: 'create_automation',
    description: 'Créer une nouvelle règle d\'automatisation',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Nom de l\'automatisation' },
        description: { type: 'string' },
        trigger: { type: 'string', enum: ['SCHEDULE', 'WEBHOOK', 'MANUAL', 'AI_SUGGESTION'] },
        schedule: { type: 'string', description: 'Expression cron (pour trigger SCHEDULE)' },
        conditions: { type: 'array', items: { type: 'object' } },
        actions: { type: 'array', items: { type: 'object' } },
      },
      required: ['name', 'trigger', 'actions'],
    },
    required_permissions: ['can_create_automations'],
  },

  send_message: {
    name: 'send_message',
    description: 'Envoyer un message privé (DM)',
    parameters: {
      type: 'object',
      properties: {
        platform: { type: 'string', enum: ['FACEBOOK', 'INSTAGRAM'] },
        account_id: { type: 'string', description: 'ID du compte expéditeur' },
        recipient_id: { type: 'string', description: 'ID du destinataire' },
        content: { type: 'string', description: 'Contenu du message' },
      },
      required: ['platform', 'account_id', 'recipient_id', 'content'],
    },
    required_permissions: ['can_reply_comments'],
  },

  reply_comment: {
    name: 'reply_comment',
    description: 'Répondre à un commentaire',
    parameters: {
      type: 'object',
      properties: {
        platform: { type: 'string', enum: ['FACEBOOK', 'INSTAGRAM'] },
        account_id: { type: 'string', description: 'ID du compte' },
        comment_id: { type: 'string', description: 'ID du commentaire' },
        content: { type: 'string', description: 'Contenu de la réponse' },
      },
      required: ['platform', 'account_id', 'comment_id', 'content'],
    },
    required_permissions: ['can_reply_comments'],
  },
}

// Check if user has permission for a tool
export function userHasPermission(context: AIContext, tool: AITool): boolean {
  // In a real implementation, check user's permissions from profile
  // For now, return true for demo
  return true
}

// Get available tools based on context and permissions
export function getAvailableTools(context: AIContext): AITool[] {
  const tools: AITool[] = []

  // Always available
  tools.push(TOOL_DEFINITIONS.get_account_info)

  // Add tools based on permissions (simplified)
  const permissions = context.user_id // Would fetch from profile

  // For demo, return all tools
  return Object.values(TOOL_DEFINITIONS)
}

// Execute a tool call
export async function executeTool(
  toolName: string,
  args: Record<string, unknown>,
  context: AIContext
): Promise<any> {
  const supabase = supabaseAdmin
  const userId = context.user_id

  switch (toolName) {
    case 'create_post': {
      const { platform, facebook_text, instagram_text, hashtags, link, scheduled_at } = args

      const { data: post, error } = await supabase
        .from('posts')
        .insert({
          user_id: userId,
          platform: platform as 'FACEBOOK' | 'INSTAGRAM' | 'BOTH',
          status: scheduled_at ? 'SCHEDULED' : 'DRAFT',
          content: {
            facebook_text: facebook_text as string,
            instagram_text: instagram_text as string,
            hashtags: hashtags as string[],
            link: link as string,
          },
          scheduled_at: scheduled_at as string,
        })
        .select()
        .single()

      if (error) throw error

      if (scheduled_at) {
        await supabase.from('post_schedules').insert({
          post_id: post.id,
          user_id: userId,
          scheduled_at: scheduled_at as string,
          timezone: 'Europe/Paris',
          status: 'PENDING',
        })
      }

      return { success: true, post }
    }

    case 'get_posts': {
      const { status, platform, limit } = args

      let query = supabase
        .from('posts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit as number || 20)

      if (status && status !== 'ALL') query = query.eq('status', status)
      if (platform && platform !== 'ALL') query = query.eq('platform', platform)

      const { data, error } = await query
      if (error) throw error

      return { posts: data }
    }

    case 'search_groups': {
      const { query, category, location, min_members, max_members } = args

      // In production, this would call Meta API or a search service
      // For now, return mock results
      const mockResults = [
        {
          name: `${query} - Groupe 1`,
          url: 'https://facebook.com/groups/example1',
          member_count: 5000,
          is_private: true,
          description: `Groupe actif sur ${query}`,
          relevance_score: 0.92,
        },
        {
          name: `Communauté ${query}`,
          url: 'https://facebook.com/groups/example2',
          member_count: 12000,
          is_private: false,
          description: `Grande communauté ${query}`,
          relevance_score: 0.87,
        },
      ]

      // Save search record
      await supabase.from('group_searches').insert({
        user_id: userId,
        query: query as string,
        filters: { category, location, min_members, max_members },
        results: mockResults,
        status: 'COMPLETED',
      })

      return { results: mockResults }
    }

    case 'save_group': {
      const groupData = args

      const { data, error } = await supabase
        .from('groups')
        .insert({
          user_id: userId,
          ...groupData,
          status: 'ACTIVE',
        })
        .select()
        .single()

      if (error) throw error
      return { group: data }
    }

    case 'analyze_group': {
      const { group_id } = args

      const { data: group } = await supabase
        .from('groups')
        .select('*')
        .eq('id', group_id)
        .eq('user_id', userId)
        .single()

      if (!group) throw new Error('Groupe non trouvé')

      // Create mock opportunities
      const opportunities = [
        {
          group_id,
          user_id: userId,
          type: 'POST',
          title: 'Opportunité de publication',
          description: `Le groupe "${group.name}" a une forte activité sur vos sujets`,
          score: 0.85,
          status: 'NEW',
        },
        {
          group_id,
          user_id: userId,
          type: 'MEMBER',
          title: 'Prospects potentiels',
          description: 'Plusieurs membres correspondent à votre cible',
          score: 0.78,
          status: 'NEW',
        },
      ]

      const { data, error } = await supabase
        .from('group_opportunities')
        .insert(opportunities)
        .select()

      if (error) throw error

      await supabase
        .from('groups')
        .update({ last_analyzed_at: new Date().toISOString() })
        .eq('id', group_id)

      return { opportunities: data }
    }

    case 'create_prospect': {
      const prospectData = args

      const { data, error } = await supabase
        .from('prospects')
        .insert({
          user_id: userId,
          ...prospectData,
        })
        .select()
        .single()

      if (error) throw error
      return { prospect: data }
    }

    case 'get_prospects': {
      const { status, priority, limit } = args

      let query = supabase
        .from('prospects')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit as number || 20)

      if (status && status !== 'ALL') query = query.eq('status', status)
      if (priority && priority !== 'ALL') query = query.eq('priority', priority)

      const { data, error } = await query
      if (error) throw error

      return { prospects: data }
    }

    case 'update_prospect': {
      const { prospect_id, ...updates } = args

      const { data, error } = await supabase
        .from('prospects')
        .update(updates)
        .eq('id', prospect_id)
        .eq('user_id', userId)
        .select()
        .single()

      if (error) throw error
      return { prospect: data }
    }

    case 'add_prospect_interaction': {
      const { prospect_id, type, content } = args

      const { data, error } = await supabase
        .from('prospect_interactions')
        .insert({
          prospect_id,
          user_id: userId,
          type,
          content,
        })
        .select()
        .single()

      if (error) throw error

      // Update prospect last_contacted_at
      await supabase
        .from('prospects')
        .update({ last_contacted_at: new Date().toISOString() })
        .eq('id', prospect_id)

      return { interaction: data }
    }

    case 'get_statistics': {
      const { period, platform } = args

      const now = new Date()
      let startDate: Date

      switch (period) {
        case 'DAY':
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000)
          break
        case 'WEEK':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          break
        case 'MONTH':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
          break
        case 'QUARTER':
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
          break
        case 'YEAR':
          startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
          break
        default:
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      }

      const { data: accounts } = await supabase
        .from('social_accounts')
        .select('id')
        .eq('user_id', userId)
        .eq('status', 'ACTIVE')

      if (!accounts || accounts.length === 0) {
        return {
          summary: {
            totalPosts: 0,
            totalImpressions: 0,
            totalReach: 0,
            totalEngagement: 0,
            engagementRate: 0,
            followersChange: 0,
          },
        }
      }

      const accountIds = accounts.map(a => a.id)
      let query = supabase
        .from('social_statistics')
        .select('*')
        .in('account_id', accountIds)
        .gte('date', startDate.toISOString().split('T')[0])

      if (platform && platform !== 'ALL') {
        query = query.eq('platform', platform)
      }

      const { data, error } = await query
      if (error) throw error

      const summary = {
        totalPosts: data?.reduce((sum, s) => sum + (s.posts_count || 0), 0) || 0,
        totalImpressions: data?.reduce((sum, s) => sum + (s.impressions || 0), 0) || 0,
        totalReach: data?.reduce((sum, s) => sum + (s.reach || 0), 0) || 0,
        totalEngagement: data?.reduce((sum, s) => sum + (s.engagement || 0), 0) || 0,
        engagementRate: 0,
        followersChange: data?.reduce((sum, s) => sum + (s.followers_gained || 0) - (s.followers_lost || 0), 0) || 0,
      }

      if (summary.totalReach > 0) {
        summary.engagementRate = (summary.totalEngagement / summary.totalReach) * 100
      }

      return { summary, data }
    }

    case 'get_account_info': {
      const { platform } = args

      let query = supabase
        .from('social_accounts')
        .select('id, name, username, platform, avatar_url, status, metadata')
        .eq('user_id', userId)

      if (platform && platform !== 'ALL') {
        query = query.eq('platform', platform)
      }

      const { data, error } = await query
      if (error) throw error

      return { accounts: data }
    }

    case 'create_automation': {
      const automationData = args

      const { data, error } = await supabase
        .from('automation_rules')
        .insert({
          user_id: userId,
          ...automationData,
          status: 'ACTIVE',
        })
        .select()
        .single()

      if (error) throw error
      return { automation: data }
    }

    default:
      throw new Error(`Unknown tool: ${toolName}`)
  }
}