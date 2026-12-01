import type { User as SupabaseUser } from '@supabase/supabase-js'

// =============================================================================
// USER & AUTHENTICATION
// =============================================================================

export type UserRole = 'OWNER' | 'ADMIN' | 'USER' | 'PENDING' | 'SUSPENDED' | 'REJECTED'

export interface Profile {
  id: string
  user_id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: UserRole
  status: UserRole
  is_owner: boolean
  permissions: UserPermissions
  limits: UserLimits
  approved_by: string | null
  approved_at: string | null
  rejected_by: string | null
  rejected_at: string | null
  rejection_reason: string | null
  suspended_by: string | null
  suspended_at: string | null
  suspension_reason: string | null
  last_login_at: string | null
  login_count: number
  created_at: string
  updated_at: string
}

export interface UserPermissions {
  can_connect_facebook: boolean
  can_connect_instagram: boolean
  can_create_posts: boolean
  can_schedule_posts: boolean
  can_publish_posts: boolean
  can_use_ai_chat: boolean
  can_search_groups: boolean
  can_manage_prospects: boolean
  can_view_comments: boolean
  can_reply_comments: boolean
  can_view_statistics: boolean
  can_create_automations: boolean
  can_manage_users: boolean
  can_manage_settings: boolean
  can_view_logs: boolean
  can_export_data: boolean
  max_facebook_accounts: number
  max_instagram_accounts: number
  max_scheduled_posts: number
  max_ai_requests_per_day: number
  max_automations: number
}

export interface UserLimits {
  facebook_accounts: number
  instagram_accounts: number
  scheduled_posts: number
  ai_requests_today: number
  ai_requests_reset_at: string
  automations: number
}

export interface UserInvitation {
  id: string
  email: string
  role: UserRole
  permissions: Partial<UserPermissions>
  invited_by: string
  token: string
  expires_at: string
  accepted_at: string | null
  created_at: string
}

export interface AuthUser extends SupabaseUser {
  profile?: Profile
}

// =============================================================================
// FACEBOOK
// =============================================================================

export interface FacebookConnection {
  id: string
  user_id: string
  facebook_user_id: string
  access_token_encrypted: string
  token_expires_at: string
  scopes: string[]
  is_valid: boolean
  last_checked_at: string | null
  error_message: string | null
  created_at: string
  updated_at: string
}

export interface FacebookPage {
  id: string
  connection_id: string
  user_id: string
  page_id: string
  name: string
  category: string
  picture_url: string | null
  access_token_encrypted: string
  tasks: string[]
  is_published: boolean
  is_active: boolean
  followers_count: number | null
  created_at: string
  updated_at: string
}

// =============================================================================
// INSTAGRAM
// =============================================================================

export interface InstagramConnection {
  id: string
  user_id: string
  instagram_user_id: string
  username: string
  account_type: 'BUSINESS' | 'CREATOR' | 'PERSONAL'
  access_token_encrypted: string
  token_expires_at: string
  scopes: string[]
  facebook_page_id: string | null
  is_valid: boolean
  last_checked_at: string | null
  error_message: string | null
  created_at: string
  updated_at: string
}

export interface InstagramAccount {
  id: string
  connection_id: string
  user_id: string
  instagram_id: string
  username: string
  name: string
  biography: string | null
  profile_picture_url: string | null
  account_type: 'BUSINESS' | 'CREATOR'
  media_count: number
  followers_count: number
  follows_count: number
  is_active: boolean
  created_at: string
  updated_at: string
}

// =============================================================================
// TIKTOK
// =============================================================================

export interface TikTokConnection {
  id: string
  user_id: string
  tiktok_user_id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  access_token_encrypted: string
  refresh_token_encrypted: string | null
  token_expires_at: string
  scopes: string[]
  is_valid: boolean
  last_checked_at: string | null
  error_message: string | null
  created_at: string
  updated_at: string
}

export interface TikTokAccount {
  id: string
  connection_id: string
  user_id: string
  tiktok_id: string
  username: string
  display_name: string | null
  bio: string | null
  avatar_url: string | null
  follower_count: number
  following_count: number
  likes_count: number
  video_count: number
  is_business: boolean
  is_verified: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface TikTokPost {
  id: string
  user_id: string
  account_id: string | null
  status: PostStatus
  content: TikTokPostContent
  media: PostMedia[]
  scheduled_at: string | null
  published_at: string | null
  external_id: string | null
  error_message: string | null
  retry_count: number
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface TikTokPostContent {
  caption: string
  hashtags: string[]
  mentions: string[]
  location: string | null
  music_id: string | null
  effects: string[]
  privacy_level: 'PUBLIC' | 'FRIENDS' | 'PRIVATE'
  allow_comments: boolean
  allow_duet: boolean
  allow_stitch: boolean
  brand_content_toggle: boolean
}

export interface TikTokStatistics {
  id: string
  account_id: string
  user_id: string
  date: string
  video_views: number
  profile_views: number
  followers_gained: number
  followers_lost: number
  likes: number
  comments: number
  shares: number
  video_count: number
  avg_watch_time: number | null
  engagement_rate: number | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

// =============================================================================
// SOCIAL ACCOUNTS (Unified)
// =============================================================================

export type SocialPlatform = 'FACEBOOK' | 'INSTAGRAM' | 'TIKTOK' | 'CONTACT'
export type AccountStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'ERROR'

export interface SocialAccount {
  id: string
  user_id: string
  platform: SocialPlatform
  platform_account_id: string
  name: string
  username: string | null
  avatar_url: string | null
  access_token_encrypted: string
  token_expires_at: string
  status: AccountStatus
  is_default: boolean
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

// =============================================================================
// CHAT & AI
// =============================================================================

export type MessageRole = 'user' | 'assistant' | 'system' | 'tool'
export type AIProvider = 'openai' | 'anthropic' | 'demo'

export interface Conversation {
  id: string
  user_id: string
  title: string
  model: string
  provider: AIProvider
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface ChatMessage {
  id: string
  conversation_id: string
  role: MessageRole
  content: string
  tool_calls: ToolCall[] | null
  tool_call_id: string | null
  metadata: Record<string, unknown>
  created_at: string
}

export interface ToolCall {
  id: string
  name: string
  arguments: Record<string, unknown>
}

export interface AITool {
  name: string
  description: string
  parameters: Record<string, unknown>
  required_permissions: string[]
  handler: string
}

export interface AIContext {
  user_id: string
  connected_accounts: SocialAccount[]
  current_account: SocialAccount | null
  recent_posts: Post[]
  recent_prospects: Prospect[]
  recent_groups: Group[]
}

// =============================================================================
// POSTS & SCHEDULING
// =============================================================================

export type PostStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED' | 'CANCELLED'
export type PostPlatform = 'FACEBOOK' | 'INSTAGRAM' | 'BOTH'
export type MediaType = 'IMAGE' | 'VIDEO' | 'CAROUSEL' | 'REEL' | 'STORY' | 'LINK'

export interface Post {
  id: string
  user_id: string
  account_id: string | null
  platform: PostPlatform
  facebook_account_id: string | null
  instagram_account_id: string | null
  status: PostStatus
  content: PostContent
  media: PostMedia[]
  scheduled_at: string | null
  published_at: string | null
  external_ids: Record<string, string>
  error_message: string | null
  retry_count: number
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface PostContent {
  facebook_text: string
  instagram_text: string
  hashtags: string[]
  link: string | null
  link_title: string | null
  link_description: string | null
  location: string | null
  tagged_users: string[]
}

export interface PostMedia {
  id: string
  type: MediaType
  url: string
  thumbnail_url: string | null
  alt_text: string | null
  width: number | null
  height: number | null
  duration: number | null
  file_size: number | null
  sort_order: number
}

export interface PostSchedule {
  id: string
  post_id: string
  user_id: string
  scheduled_at: string
  timezone: string
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
  attempts: number
  last_attempt_at: string | null
  error_message: string | null
  created_at: string
  updated_at: string
}

// =============================================================================
// GROUPS
// =============================================================================

export type GroupStatus = 'ACTIVE' | 'ARCHIVED' | 'BLOCKED' | 'PENDING_REVIEW'
export type GroupCategory = 'SALES' | 'ENTREPRENEURS' | 'LOCAL' | 'NICHE' | 'NETWORKING' | 'SUPPORT' | 'OTHER'

export interface Group {
  id: string
  user_id: string
  name: string
  description: string | null
  facebook_group_id: string | null
  url: string
  category: GroupCategory
  status: GroupStatus
  relevance_score: number
  member_count: number | null
  is_private: boolean
  location: string | null
  keywords: string[]
  notes: string | null
  last_analyzed_at: string | null
  created_at: string
  updated_at: string
}

export interface GroupSearch {
  id: string
  user_id: string
  query: string
  filters: GroupSearchFilters
  results: GroupSearchResult[]
  status: 'PENDING' | 'COMPLETED' | 'FAILED'
  created_at: string
}

export interface GroupSearchFilters {
  category?: GroupCategory
  location?: string
  min_members?: number
  max_members?: number
  is_private?: boolean
  keywords?: string[]
}

export interface GroupSearchResult {
  name: string
  url: string
  member_count: number | null
  is_private: boolean
  description: string | null
  relevance_score: number
}

export interface GroupOpportunity {
  id: string
  group_id: string
  user_id: string
  type: 'POST' | 'COMMENT' | 'MEMBER' | 'EVENT'
  title: string
  description: string
  url: string | null
  score: number
  status: 'NEW' | 'REVIEWED' | 'CONTACTED' | 'CONVERTED' | 'DISMISSED'
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

// =============================================================================
// PROSPECTS (CRM)
// =============================================================================

export type ProspectStatus = 'NEW' | 'TO_CONTACT' | 'CONTACTED' | 'INTERESTED' | 'CLIENT' | 'NOT_INTERESTED' | 'ARCHIVED'
export type ProspectPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
export type ProspectSource = 'FACEBOOK_GROUP' | 'FACEBOOK_COMMENT' | 'FACEBOOK_MESSAGE' | 'INSTAGRAM_COMMENT' | 'INSTAGRAM_DM' | 'INSTAGRAM_MENTION' | 'REFERRAL' | 'MANUAL' | 'OTHER'

export interface Prospect {
  id: string
  user_id: string
  source: ProspectSource
  source_id: string | null
  source_url: string | null
  name: string
  username: string | null
  profile_url: string | null
  avatar_url: string | null
  email: string | null
  phone: string | null
  company: string | null
  position: string | null
  description: string | null
  status: ProspectStatus
  priority: ProspectPriority
  score: number
  tags: string[]
  notes: string | null
  last_contacted_at: string | null
  next_follow_up_at: string | null
  converted_at: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface ProspectInteraction {
  id: string
  prospect_id: string
  user_id: string
  type: 'NOTE' | 'CALL' | 'EMAIL' | 'MESSAGE' | 'MEETING' | 'TASK' | 'AI_ANALYSIS'
  content: string
  metadata: Record<string, unknown>
  created_at: string
}

// =============================================================================
// COMMENTS & MESSAGING
// =============================================================================

export interface Conversation {
  id: string
  user_id: string
  account_id: string
  platform: SocialPlatform
  external_id: string
  participant_name: string
  participant_avatar: string | null
  participant_id: string
  last_message: string | null
  last_message_at: string | null
  unread_count: number
  status: 'OPEN' | 'CLOSED' | 'ARCHIVED'
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  conversation_id: string
  user_id: string | null
  platform: SocialPlatform
  external_id: string
  sender_id: string
  sender_name: string
  sender_avatar: string | null
  content: string
  type: 'TEXT' | 'IMAGE' | 'VIDEO' | 'FILE' | 'AUDIO' | 'STICKER' | 'REPLY'
  is_from_me: boolean
  is_read: boolean
  read_at: string | null
  metadata: Record<string, unknown>
  created_at: string
}

// =============================================================================
// AUTOMATIONS
// =============================================================================

export type AutomationTrigger = 'SCHEDULE' | 'WEBHOOK' | 'MANUAL' | 'AI_SUGGESTION'
export type AutomationStatus = 'ACTIVE' | 'PAUSED' | 'ERROR' | 'DISABLED'

export interface AutomationRule {
  id: string
  user_id: string
  name: string
  description: string | null
  trigger: AutomationTrigger
  schedule: string | null
  account_id: string | null
  conditions: AutomationCondition[]
  actions: AutomationAction[]
  status: AutomationStatus
  last_run_at: string | null
  next_run_at: string | null
  run_count: number
  error_count: number
  last_error: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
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

export interface AutomationLog {
  id: string
  rule_id: string
  user_id: string
  status: 'SUCCESS' | 'FAILED' | 'PARTIAL'
  triggered_by: AutomationTrigger
  input: Record<string, unknown>
  output: Record<string, unknown>
  error_message: string | null
  duration_ms: number
  created_at: string
}

// =============================================================================
// STATISTICS
// =============================================================================

export interface SocialStatistics {
  id: string
  account_id: string
  user_id: string
  platform: SocialPlatform
  date: string
  posts_count: number
  impressions: number
  reach: number
  engagement: number
  likes: number
  comments: number
  shares: number
  saves: number
  clicks: number
  video_views: number
  followers_gained: number
  followers_lost: number
  profile_views: number
  website_clicks: number
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface StatisticsSummary {
  period: 'DAY' | 'WEEK' | 'MONTH' | 'QUARTER' | 'YEAR'
  platform: SocialPlatform | 'ALL'
  total_posts: number
  total_impressions: number
  total_reach: number
  total_engagement: number
  engagement_rate: number
  top_posts: PostPerformance[]
  growth: GrowthMetrics
}

export interface PostPerformance {
  post_id: string
  content_preview: string
  platform: SocialPlatform
  published_at: string
  impressions: number
  reach: number
  engagement: number
  engagement_rate: number
}

export interface GrowthMetrics {
  followers_change: number
  impressions_change: number
  engagement_change: number
  posts_change: number
}

// =============================================================================
// ACTIVITY LOGS & SETTINGS
// =============================================================================

export interface ActivityLog {
  id: string
  user_id: string
  actor_id: string | null
  action: string
  resource_type: string
  resource_id: string | null
  metadata: Record<string, unknown>
  ip_address: string | null
  user_agent: string | null
  created_at: string
}

export interface OwnerSettings {
  id: string
  allow_registration: boolean
  require_approval: boolean
  max_users: number | null
  default_permissions: UserPermissions
  default_limits: UserLimits
  ai_provider: AIProvider
  openai_model: string
  anthropic_model: string
  meta_app_id: string
  meta_app_secret: string
  smtp_config: SMTPConfig | null
  backup_enabled: boolean
  backup_frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY'
  maintenance_mode: boolean
  maintenance_message: string | null
  updated_at: string
}

export interface SMTPConfig {
  host: string
  port: number
  user: string
  password: string
  from: string
  secure: boolean
}

export interface AIProviderSettings {
  id: string
  provider: AIProvider
  api_key_encrypted: string
  model: string
  is_active: boolean
  is_default: boolean
  config: Record<string, unknown>
  created_at: string
  updated_at: string
}

// =============================================================================
// AI AUTO-RESPONSE
// =============================================================================

export type AutoResponseTrigger = 'CONTACT_FORM' | 'SUPPORT_KEYWORD' | 'FIRST_MESSAGE' | 'OUT_OF_HOURS' | 'ALL_MESSAGES'

export interface AIAutoResponse {
  id: string
  user_id: string
  name: string
  description: string | null
  trigger_type: AutoResponseTrigger
  conditions: Record<string, unknown>
  response_template: string
  ai_prompt: string | null
  use_ai: boolean
  ai_provider: AIProvider | null
  ai_model: string | null
  max_tokens: number
  temperature: number
  is_active: boolean
  priority: number
  cooldown_minutes: number
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface AIResponseLog {
  id: string
  user_id: string
  auto_response_id: string | null
  conversation_id: string | null
  trigger_type: string
  incoming_message: string
  generated_response: string
  sent: boolean
  sent_at: string | null
  error_message: string | null
  tokens_used: number | null
  cost_cents: number | null
  metadata: Record<string, unknown>
  created_at: string
}

// =============================================================================
// CONTACT SUBMISSIONS
// =============================================================================

export type ContactSubject = 'support' | 'sales' | 'partnership' | 'press' | 'other'
export type ContactStatus = 'NEW' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'SPAM'
export type ContactPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'

export interface ContactSubmission {
  id: string
  user_id: string | null
  first_name: string
  last_name: string
  email: string
  company: string | null
  subject: ContactSubject
  message: string
  status: ContactStatus
  priority: ContactPriority
  assigned_to: string | null
  conversation_id: string | null
  auto_responded: boolean
  source_page: string | null
  user_agent: string | null
  ip_address: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  resolved_at: string | null
}

// =============================================================================
// API RESPONSES
// =============================================================================

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: ApiError
  meta?: Record<string, unknown>
}

export interface ApiError {
  code: string
  message: string
  details?: Record<string, unknown>
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    total_pages: number
    has_more: boolean
  }
}

// =============================================================================
// FORM TYPES
// =============================================================================

export interface LoginForm {
  email: string
  password: string
  remember: boolean
}

export interface RegisterForm {
  email: string
  password: string
  confirm_password: string
  full_name: string
  accept_terms: boolean
}

export interface InviteUserForm {
  email: string
  role: UserRole
  permissions: Partial<UserPermissions>
  message: string
}

export interface CreatePostForm {
  platform: PostPlatform
  facebook_account_id: string | null
  instagram_account_id: string | null
  facebook_text: string
  instagram_text: string
  hashtags: string[]
  link: string
  scheduled_at: string | null
  media: File[]
}

export interface CreateProspectForm {
  source: ProspectSource
  source_url: string
  name: string
  username: string
  profile_url: string
  email: string
  phone: string
  company: string
  position: string
  description: string
  status: ProspectStatus
  priority: ProspectPriority
  tags: string[]
  notes: string
}

export interface CreateGroupForm {
  name: string
  url: string
  category: GroupCategory
  description: string
  location: string
  keywords: string[]
  notes: string
}

export interface CreateAutomationForm {
  name: string
  description: string
  trigger: AutomationTrigger
  schedule: string
  account_id: string
  conditions: AutomationCondition[]
  actions: AutomationAction[]
}