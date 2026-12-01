// Automation Executor - Runs automation rules

import { createClient } from '@supabase/supabase-js'
import { executeTool } from '@/lib/ai/tools'
import { decrypt } from '@/lib/crypto'
import { publishToFacebook, publishToInstagram } from '@/lib/meta/publish'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export interface AutomationRule {
  id: string
  user_id: string
  name: string
  trigger: 'SCHEDULE' | 'WEBHOOK' | 'MANUAL' | 'AI_SUGGESTION'
  schedule: string | null
  account_id: string | null
  conditions: AutomationCondition[]
  actions: AutomationAction[]
  status: 'ACTIVE' | 'PAUSED' | 'ERROR' | 'DISABLED'
}

export interface AutomationCondition {
  field: string
  operator: 'EQUALS' | 'NOT_EQUALS' | 'CONTAINS' | 'NOT_CONTAINS' | 'GREATER_THAN' | 'LESS_THAN' | 'IN' | 'NOT_IN'
  value: unknown
}

export interface AutomationAction {
  type: 'CREATE_POST' | 'SCHEDULE_POST' | 'SEND_MESSAGE' | 'ADD_PROSPECT' | 'UPDATE_PROSPECT' | 'ANALYZE_GROUP' | 'GENERATE_REPORT' | 'SEND_NOTIFICATION'
  config: Record<string, unknown>
}

export interface ExecutionContext {
  user_id: string
  triggered_by: 'SCHEDULE' | 'WEBHOOK' | 'MANUAL' | 'AI_SUGGESTION'
  input?: Record<string, unknown>
}

// Main execution function
export async function executeAutomation(
  rule: AutomationRule,
  userId: string,
  triggeredBy: 'SCHEDULE' | 'WEBHOOK' | 'MANUAL' | 'AI_SUGGESTION',
  input?: Record<string, unknown>
): Promise<{ success: boolean; output: any; error?: string }> {
  const startTime = Date.now()
  const context: ExecutionContext = { user_id: userId, triggered_by: triggeredBy, input }

  try {
    // Check conditions
    const conditionsMet = await checkConditions(rule.conditions, context)
    if (!conditionsMet) {
      return { success: true, output: { skipped: true, reason: 'Conditions not met' } }
    }

    const results: any[] = []

    // Execute each action
    for (const action of rule.actions) {
      const result = await executeAction(action, context)
      results.push({ action: action.type, result })
    }

    const duration = Date.now() - startTime

    // Log success
    await supabaseAdmin.from('automation_logs').insert({
      rule_id: rule.id,
      user_id: userId,
      status: 'SUCCESS',
      triggered_by: triggeredBy,
      input: input || {},
      output: { results },
      duration_ms: duration,
    })

    return { success: true, output: { results } }
  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    // Log failure
    await supabaseAdmin.from('automation_logs').insert({
      rule_id: rule.id,
      user_id: userId,
      status: 'FAILED',
      triggered_by: triggeredBy,
      input: input || {},
      output: {},
      error_message: errorMessage,
      duration_ms: duration,
    })

    return { success: false, output: {}, error: errorMessage }
  }
}

// Check if all conditions are met
async function checkConditions(
  conditions: AutomationCondition[],
  context: ExecutionContext
): Promise<boolean> {
  if (!conditions || conditions.length === 0) return true

  for (const condition of conditions) {
    const fieldValue = getFieldValue(condition.field, context)
    const conditionMet = evaluateCondition(fieldValue, condition.operator, condition.value)

    if (!conditionMet) {
      return false
    }
  }

  return true
}

// Get field value from context
function getFieldValue(field: string, context: ExecutionContext): any {
  const parts = field.split('.')
  let value: any = context

  for (const part of parts) {
    if (value && typeof value === 'object' && part in value) {
      value = value[part]
    } else {
      return undefined
    }
  }

  return value
}

// Evaluate condition
function evaluateCondition(fieldValue: any, operator: string, conditionValue: any): boolean {
  switch (operator) {
    case 'EQUALS':
      return fieldValue === conditionValue
    case 'NOT_EQUALS':
      return fieldValue !== conditionValue
    case 'CONTAINS':
      return String(fieldValue || '').toLowerCase().includes(String(conditionValue).toLowerCase())
    case 'NOT_CONTAINS':
      return !String(fieldValue || '').toLowerCase().includes(String(conditionValue).toLowerCase())
    case 'GREATER_THAN':
      return Number(fieldValue) > Number(conditionValue)
    case 'LESS_THAN':
      return Number(fieldValue) < Number(conditionValue)
    case 'IN':
      return Array.isArray(conditionValue) && conditionValue.includes(fieldValue)
    case 'NOT_IN':
      return Array.isArray(conditionValue) && !conditionValue.includes(fieldValue)
    default:
      return false
  }
}

// Execute individual action
async function executeAction(action: AutomationAction, context: ExecutionContext): Promise<any> {
  const { user_id } = context

  switch (action.type) {
    case 'CREATE_POST': {
      const { useAI, platform, content } = action.config

      let postContent = content as any
      if (useAI) {
        // Generate content using AI
        const { getActiveProvider } = await import('@/lib/ai/providers')
        const supabase = supabaseAdmin
        const { provider } = await getActiveProvider(supabase, user_id)

        const aiResult = await provider.chat({
          messages: [
            { role: 'system', content: 'Génère un post engageant pour les réseaux sociaux.' },
            { role: 'user', content: 'Crée un post marketing pour promouvoir nos services.' },
          ],
          model: 'gpt-4o-mini',
          temperature: 0.7,
          maxTokens: 500,
        })

        postContent = {
          facebook_text: aiResult.content,
          instagram_text: aiResult.content,
          hashtags: ['marketing', 'business', 'growth'],
        }
      }

      const { data: post, error } = await supabaseAdmin
        .from('posts')
        .insert({
          user_id,
          platform: platform || 'BOTH',
          status: 'DRAFT',
          content: postContent,
        })
        .select()
        .single()

      if (error) throw error
      return { postId: post.id }
    }

    case 'SCHEDULE_POST': {
      const { postId, time, timezone } = action.config

      if (!postId) throw new Error('postId required for SCHEDULE_POST')

      const scheduledAt = new Date()
      if (time) {
        const [hours, minutes] = (time as string).split(':').map(Number)
        scheduledAt.setHours(hours, minutes || 0, 0, 0)
      } else {
        scheduledAt.setHours(9, 0, 0, 0) // Default 9 AM
      }

      // If time already passed, schedule for tomorrow
      if (scheduledAt <= new Date()) {
        scheduledAt.setDate(scheduledAt.getDate() + 1)
      }

      await supabaseAdmin.from('post_schedules').upsert({
        post_id: postId,
        user_id,
        scheduled_at: scheduledAt.toISOString(),
        timezone: timezone as string || 'Europe/Paris',
        status: 'PENDING',
      }, { onConflict: 'post_id' })

      await supabaseAdmin
        .from('posts')
        .update({ status: 'SCHEDULED', scheduled_at: scheduledAt.toISOString() })
        .eq('id', postId)

      return { scheduledAt: scheduledAt.toISOString() }
    }

    case 'SEND_MESSAGE': {
      const { platform, accountId, recipientId, template, content } = action.config

      // In production, this would send actual message via Meta API
      console.log(`Sending message via ${platform} to ${recipientId}`)

      // Log as automation action
      await supabaseAdmin.from('activity_logs').insert({
        user_id,
        actor_id: user_id,
        action: 'AUTOMATION_SEND_MESSAGE',
        resource_type: 'message',
        metadata: { platform, accountId, recipientId, template, content },
      })

      return { sent: true }
    }

    case 'ADD_PROSPECT': {
      const { source, priority, name, username, profileUrl, email, phone, company, position, tags } = action.config

      const prospectData: any = {
        user_id,
        source: source || 'MANUAL',
        status: 'NEW',
        priority: priority || 'MEDIUM',
        tags: tags || [],
      }

      if (name) prospectData.name = name
      if (username) prospectData.username = username
      if (profileUrl) prospectData.profile_url = profileUrl
      if (email) prospectData.email = email
      if (phone) prospectData.phone = phone
      if (company) prospectData.company = company
      if (position) prospectData.position = position

      // If triggered by webhook, use input data
      if (context.input) {
        const input = context.input
        if (input.sender_name) prospectData.name = input.sender_name
        if (input.sender_id) prospectData.source_id = input.sender_id
        if (input.message) prospectData.description = input.message
      }

      const { data: prospect, error } = await supabaseAdmin
        .from('prospects')
        .insert(prospectData)
        .select()
        .single()

      if (error) throw error
      return { prospectId: prospect.id }
    }

    case 'UPDATE_PROSPECT': {
      const { prospectId, status, priority, notes } = action.config

      if (!prospectId) throw new Error('prospectId required for UPDATE_PROSPECT')

      const updates: any = {}
      if (status) updates.status = status
      if (priority) updates.priority = priority
      if (notes) updates.notes = notes

      const { data, error } = await supabaseAdmin
        .from('prospects')
        .update(updates)
        .eq('id', prospectId)
        .eq('user_id', user_id)
        .select()
        .single()

      if (error) throw error
      return { prospect: data }
    }

    case 'ANALYZE_GROUP': {
      const { groupId } = action.config

      if (!groupId) throw new Error('groupId required for ANALYZE_GROUP')

      // This would call the AI to analyze group
      // For now, create mock opportunities
      const opportunities = [
        {
          group_id: groupId,
          user_id,
          type: 'POST',
          title: 'Opportunité détectée',
          description: 'Analyse automatique du groupe',
          score: 0.8,
          status: 'NEW',
        },
      ]

      const { data, error } = await supabaseAdmin
        .from('group_opportunities')
        .insert(opportunities)
        .select()

      if (error) throw error
      return { opportunities: data }
    }

    case 'GENERATE_REPORT': {
      const { period, format } = action.config

      // Generate report (in production, create PDF/Excel)
      console.log(`Generating ${period} report in ${format} format`)

      await supabaseAdmin.from('activity_logs').insert({
        user_id,
        actor_id: user_id,
        action: 'REPORT_GENERATED',
        resource_type: 'report',
        metadata: { period, format },
      })

      return { reportGenerated: true, period, format }
    }

    case 'SEND_NOTIFICATION': {
      const { channel, template, recipient } = action.config

      // In production, send email/push notification
      console.log(`Sending notification via ${channel} using template ${template}`)

      return { notificationSent: true }
    }

    default:
      throw new Error(`Unknown action type: ${action.type}`)
  }
}

// Schedule automation execution (for cron)
export async function scheduleAutomationExecution(ruleId: string): Promise<void> {
  const { data: rule } = await supabaseAdmin
    .from('automation_rules')
    .select('*')
    .eq('id', ruleId)
    .single()

  if (!rule) return

  await executeAutomation(rule, rule.user_id, 'SCHEDULE')
}