// AI Context Types - Shared types for AI tools and providers

import { SocialAccount, Post, Prospect, Group } from '@/types'

export interface AIContext {
  user_id: string
  connected_accounts: SocialAccount[]
  current_account: SocialAccount | null
  recent_posts: Post[]
  recent_prospects: Prospect[]
  recent_groups: Group[]
}

export interface ToolCall {
  id: string
  name: string
  arguments: Record<string, unknown>
}

export interface ToolResult {
  toolCallId: string
  name: string
  result: any
  error?: string
}

// Tool definitions that match the AI provider expectations
export interface AIToolDefinition {
  name: string
  description: string
  parameters: {
    type: 'object'
    properties: Record<string, any>
    required?: string[]
  }
  required_permissions: string[]
}

// Permission check helper
export function checkToolPermission(
  tool: AIToolDefinition,
  userPermissions: Record<string, any>
): boolean {
  return tool.required_permissions.every(perm => userPermissions[perm] === true)
}

// Build context for AI from database
export async function buildAIContext(
  supabase: any,
  userId: string
): Promise<AIContext> {
  const [
    { data: accounts },
    { data: posts },
    { data: prospects },
    { data: groups },
  ] = await Promise.all([
    supabase
      .from('social_accounts')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'ACTIVE'),
    supabase
      .from('posts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10),
    supabase
      .from('prospects')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10),
    supabase
      .from('groups')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'ACTIVE')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  return {
    user_id: userId,
    connected_accounts: accounts || [],
    current_account: null,
    recent_posts: posts || [],
    recent_prospects: prospects || [],
    recent_groups: groups || [],
  }
}