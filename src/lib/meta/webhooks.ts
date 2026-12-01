// Meta Webhook Handlers

import { createClient } from '@supabase/supabase-js'
import { decrypt } from '@/lib/crypto'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Handle Facebook webhook events
export async function handleFacebookWebhook(change: any, supabase: any) {
  const { field, value } = change

  try {
    switch (field) {
      case 'feed':
        await handleFeedChange(value, supabase)
        break
      case 'comments':
        await handleCommentChange(value, supabase)
        break
      case 'messages':
        await handleMessageChange(value, supabase)
        break
      case 'leadgen':
        await handleLeadgenChange(value, supabase)
        break
      case 'page_fans':
        await handlePageFansChange(value, supabase)
        break
      case 'conversations':
        await handleConversationsChange(value, supabase)
        break
      default:
        console.log('Unhandled Facebook webhook field:', field)
    }
  } catch (error) {
    console.error(`Error handling Facebook webhook ${field}:`, error)
  }
}

// Handle Instagram webhook events
export async function handleInstagramWebhook(change: any, supabase: any) {
  const { field, value } = change

  try {
    switch (field) {
      case 'comments':
        await handleInstagramCommentChange(value, supabase)
        break
      case 'messages':
        await handleInstagramMessageChange(value, supabase)
        break
      case 'mentions':
        await handleInstagramMentionChange(value, supabase)
        break
      case 'story_insights':
        await handleStoryInsightsChange(value, supabase)
        break
      default:
        console.log('Unhandled Instagram webhook field:', field)
    }
  } catch (error) {
    console.error(`Error handling Instagram webhook ${field}:`, error)
  }
}

// Facebook feed changes (new posts)
async function handleFeedChange(value: any, supabase: any) {
  if (value.item === 'post' && value.post_id) {
    console.log('New Facebook post:', value.post_id)

    // Find the social account
    const { data: account } = await supabase
      .from('social_accounts')
      .select('id, user_id')
      .eq('platform', 'FACEBOOK')
      .contains('metadata', { page_id: value.post_id.split('_')[0] })
      .limit(1)
      .single()

    if (account) {
      // Could update post status if it was scheduled
      await supabase
        .from('posts')
        .update({
          status: 'PUBLISHED',
          published_at: new Date().toISOString(),
          external_ids: { facebook: value.post_id },
        })
        .eq('user_id', account.user_id)
        .contains('external_ids', { facebook: value.post_id })

      // Log activity
      await supabase.from('activity_logs').insert({
        user_id: account.user_id,
        actor_id: account.user_id,
        action: 'POST_PUBLISHED_WEBHOOK',
        resource_type: 'post',
        metadata: { post_id: value.post_id, platform: 'FACEBOOK' },
      })
    }
  }
}

// Facebook comments
async function handleCommentChange(value: any, supabase: any) {
  if (value.comment_id && value.item === 'comment') {
    console.log('New Facebook comment:', value.comment_id)

    // Find account
    const postId = value.post_id || value.parent_id
    const { data: account } = await supabase
      .from('social_accounts')
      .select('id, user_id')
      .eq('platform', 'FACEBOOK')
      .contains('metadata', { page_id: postId?.split('_')[0] })
      .limit(1)
      .single()

    if (account) {
      // Store comment in messages/conversations
      // Check for automation triggers
      await checkCommentAutomations(supabase, account, value, 'FACEBOOK')
    }
  }
}

// Instagram comments
async function handleInstagramCommentChange(value: any, supabase: any) {
  if (value.comment_id) {
    console.log('New Instagram comment:', value.comment_id)

    const { data: account } = await supabase
      .from('social_accounts')
      .select('id, user_id')
      .eq('platform', 'INSTAGRAM')
      .contains('metadata', { instagram_id: value.media_id })
      .limit(1)
      .single()

    if (account) {
      await checkCommentAutomations(supabase, account, value, 'INSTAGRAM')
    }
  }
}

// Facebook messages
async function handleMessageChange(value: any, supabase: any) {
  if (value.message_id) {
    console.log('New Facebook message:', value.message_id)

    const { data: account } = await supabase
      .from('social_accounts')
      .select('id, user_id')
      .eq('platform', 'FACEBOOK')
      .contains('metadata', { page_id: value.sender_id || value.recipient_id })
      .limit(1)
      .single()

    if (account) {
      await processIncomingMessage(supabase, account, value, 'FACEBOOK')
    }
  }
}

// Instagram messages
async function handleInstagramMessageChange(value: any, supabase: any) {
  if (value.message_id) {
    console.log('New Instagram message:', value.message_id)

    const { data: account } = await supabase
      .from('social_accounts')
      .select('id, user_id')
      .eq('platform', 'INSTAGRAM')
      .contains('metadata', { instagram_id: value.sender_id || value.recipient_id })
      .limit(1)
      .single()

    if (account) {
      await processIncomingMessage(supabase, account, value, 'INSTAGRAM')
    }
  }
}

// Check if comment triggers any automations
async function checkCommentAutomations(
  supabase: any,
  account: any,
  commentData: any,
  platform: 'FACEBOOK' | 'INSTAGRAM'
) {
  const { data: automations } = await supabase
    .from('automation_rules')
    .select('*')
    .eq('user_id', account.user_id)
    .eq('status', 'ACTIVE')
    .eq('trigger', 'WEBHOOK')

  if (!automations || automations.length === 0) return

  const commentText = commentData.message || commentData.text || ''

  for (const automation of automations) {
    const matches = automation.conditions.every((cond: any) => {
      if (cond.field === 'comment_text' && cond.operator === 'CONTAINS') {
        return commentText.toLowerCase().includes((cond.value as string).toLowerCase())
      }
      if (cond.field === 'platform' && cond.operator === 'EQUALS') {
        return platform === cond.value
      }
      return true
    })

    if (matches) {
      // Log trigger
      await supabase.from('automation_logs').insert({
        rule_id: automation.id,
        user_id: account.user_id,
        status: 'SUCCESS',
        triggered_by: 'WEBHOOK',
        input: commentData,
        output: { triggered: true },
        duration_ms: 0,
      })

      // Execute actions (would be queued in production)
      console.log(`Automation ${automation.id} triggered by comment ${commentData.comment_id}`)
    }
  }
}

// Process incoming message
async function processIncomingMessage(
  supabase: any,
  account: any,
  messageData: any,
  platform: 'FACEBOOK' | 'INSTAGRAM'
) {
  // Find or create conversation
  const participantId = messageData.sender_id || messageData.from?.id
  const participantName = messageData.sender_name || messageData.from?.name || 'Unknown'

  let { data: conversation } = await supabase
    .from('conversations')
    .select('*')
    .eq('account_id', account.id)
    .eq('participant_id', participantId)
    .single()

  if (!conversation) {
    const { data: newConv } = await supabase
      .from('conversations')
      .insert({
        user_id: account.user_id,
        account_id: account.id,
        platform,
        external_id: `conv_${participantId}`,
        participant_id: participantId,
        participant_name: participantName,
        participant_avatar: messageData.sender_avatar || messageData.from?.profile_pic,
        status: 'OPEN',
        unread_count: 1,
        last_message: messageData.message || messageData.text,
        last_message_at: new Date().toISOString(),
      })
      .select()
      .single()

    conversation = newConv
  } else {
    // Update conversation
    await supabase
      .from('conversations')
      .update({
        last_message: messageData.message || messageData.text,
        last_message_at: new Date().toISOString(),
        unread_count: conversation.unread_count + 1,
        status: 'OPEN',
      })
      .eq('id', conversation.id)
  }

  // Store message
  await supabase.from('messages').insert({
    conversation_id: conversation.id,
    user_id: null, // Not from us
    platform,
    external_id: messageData.message_id,
    sender_id: participantId,
    sender_name: participantName,
    sender_avatar: messageData.sender_avatar || messageData.from?.profile_pic,
    content: messageData.message || messageData.text,
    type: 'TEXT',
    is_from_me: false,
    is_read: false,
  })

  // Check message automations
  await checkMessageAutomations(supabase, account, messageData, platform)
}

// Check message automations
async function checkMessageAutomations(
  supabase: any,
  account: any,
  messageData: any,
  platform: 'FACEBOOK' | 'INSTAGRAM'
) {
  const { data: automations } = await supabase
    .from('automation_rules')
    .select('*')
    .eq('user_id', account.user_id)
    .eq('status', 'ACTIVE')
    .eq('trigger', 'WEBHOOK')

  if (!automations || automations.length === 0) return

  const messageText = messageData.message || messageData.text || ''

  for (const automation of automations) {
    const matches = automation.conditions.every((cond: any) => {
      if (cond.field === 'message_text' && cond.operator === 'CONTAINS') {
        return messageText.toLowerCase().includes((cond.value as string).toLowerCase())
      }
      return true
    })

    if (matches) {
      await supabase.from('automation_logs').insert({
        rule_id: automation.id,
        user_id: account.user_id,
        status: 'SUCCESS',
        triggered_by: 'WEBHOOK',
        input: messageData,
        output: { triggered: true },
        duration_ms: 0,
      })
    }
  }
}

// Lead generation
async function handleLeadgenChange(value: any, supabase: any) {
  console.log('New lead:', value.leadgen_id)
  // Could create prospect automatically
}

// Page fans changes
async function handlePageFansChange(value: any, supabase: any) {
  console.log('Page fans change:', value)
}

// Conversations
async function handleConversationsChange(value: any, supabase: any) {
  console.log('Conversations change:', value)
}

// Instagram mentions
async function handleInstagramMentionChange(value: any, supabase: any) {
  console.log('Instagram mention:', value)
}

// Story insights
async function handleStoryInsightsChange(value: any, supabase: any) {
  console.log('Story insights:', value)
}

// Subscribe to webhooks for a page
export async function subscribePageWebhooks(pageAccessToken: string, pageId: string): Promise<boolean> {
  const config = await import('@/lib/meta/config').then(m => m.getMetaAppConfig())
  const webhookUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks`

  const fields = [
    'feed',
    'comments',
    'messages',
    'leadgen',
    'page_fans',
    'conversations',
  ].join(',')

  const response = await fetch(
    `https://graph.facebook.com/v19.0/${pageId}/subscribed_apps?subscribed_fields=${fields}&access_token=${pageAccessToken}`,
    { method: 'POST' }
  )

  const data = await response.json()
  return data.success === true
}

// Subscribe to Instagram webhooks
export async function subscribeInstagramWebhooks(instagramAccessToken: string, instagramId: string): Promise<boolean> {
  const fields = [
    'comments',
    'messages',
    'mentions',
    'story_insights',
  ].join(',')

  const response = await fetch(
    `https://graph.facebook.com/v19.0/${instagramId}/subscribed_apps?subscribed_fields=${fields}&access_token=${instagramAccessToken}`,
    { method: 'POST' }
  )

  const data = await response.json()
  return data.success === true
}