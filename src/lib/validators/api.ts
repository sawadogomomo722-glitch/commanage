// API Validators - Zod schemas for API routes

import { z } from 'zod'

// Auth validators
export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  remember: z.boolean().optional(),
})

export const registerSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  confirm_password: z.string(),
  full_name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(100),
  accept_terms: z.boolean().refine(val => val === true, 'Vous devez accepter les conditions'),
  invitation_token: z.string().optional(),
}).refine(data => data.password === data.confirm_password, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirm_password'],
})

export const inviteUserSchema = z.object({
  email: z.string().email('Email invalide'),
  role: z.enum(['ADMIN', 'USER']),
  permissions: z.record(z.unknown()).optional(),
  message: z.string().optional(),
})

// Post validators
export const createPostSchema = z.object({
  platform: z.enum(['FACEBOOK', 'INSTAGRAM', 'BOTH']),
  facebook_account_id: z.string().uuid().nullable().optional(),
  instagram_account_id: z.string().uuid().nullable().optional(),
  facebook_text: z.string().max(5000).optional(),
  instagram_text: z.string().max(2200).optional(),
  hashtags: z.array(z.string().max(50)).max(30).optional(),
  link: z.string().url().nullable().optional(),
  scheduled_at: z.string().datetime().nullable().optional(),
  media: z.array(z.object({
    type: z.enum(['IMAGE', 'VIDEO', 'CAROUSEL', 'REEL', 'STORY', 'LINK']),
    url: z.string().url(),
    thumbnail_url: z.string().url().optional(),
    alt_text: z.string().optional(),
  })).max(10).optional(),
  publish_now: z.boolean().optional(),
}).refine(data => {
  if (data.platform === 'FACEBOOK' || data.platform === 'BOTH') {
    return data.facebook_text && data.facebook_text.length > 0
  }
  if (data.platform === 'INSTAGRAM') {
    return data.instagram_text && data.instagram_text.length > 0
  }
  return true
}, {
  message: 'Le texte est requis pour la plateforme sélectionnée',
  path: ['facebook_text'],
})

export const updatePostSchema = z.object({
  id: z.string().uuid(),
  platform: z.enum(['FACEBOOK', 'INSTAGRAM', 'BOTH']).optional(),
  facebook_text: z.string().max(5000).optional(),
  instagram_text: z.string().max(2200).optional(),
  hashtags: z.array(z.string().max(50)).max(30).optional(),
  link: z.string().url().nullable().optional(),
  scheduled_at: z.string().datetime().nullable().optional(),
  status: z.enum(['DRAFT', 'SCHEDULED', 'PUBLISHED', 'FAILED', 'CANCELLED']).optional(),
  media: z.array(z.object({
    type: z.enum(['IMAGE', 'VIDEO', 'CAROUSEL', 'REEL', 'STORY', 'LINK']),
    url: z.string().url(),
    thumbnail_url: z.string().url().optional(),
    alt_text: z.string().optional(),
  })).max(10).optional(),
})

// Group validators
export const createGroupSchema = z.object({
  name: z.string().min(2).max(200),
  url: z.string().url('URL invalide'),
  category: z.enum(['SALES', 'ENTREPRENEURS', 'LOCAL', 'NICHE', 'NETWORKING', 'SUPPORT', 'OTHER']),
  description: z.string().max(2000).optional(),
  location: z.string().max(200).optional(),
  keywords: z.array(z.string().max(50)).max(20).optional(),
  notes: z.string().max(2000).optional(),
})

export const groupSearchSchema = z.object({
  query: z.string().min(2).max(200),
  filters: z.object({
    category: z.enum(['SALES', 'ENTREPRENEURS', 'LOCAL', 'NICHE', 'NETWORKING', 'SUPPORT', 'OTHER']).optional(),
    location: z.string().max(200).optional(),
    min_members: z.number().int().positive().optional(),
    max_members: z.number().int().positive().optional(),
    is_private: z.boolean().optional(),
    keywords: z.array(z.string().max(50)).max(10).optional(),
  }).optional(),
})

// Prospect validators
export const createProspectSchema = z.object({
  source: z.enum(['FACEBOOK_GROUP', 'FACEBOOK_COMMENT', 'FACEBOOK_MESSAGE', 'INSTAGRAM_COMMENT', 'INSTAGRAM_DM', 'INSTAGRAM_MENTION', 'REFERRAL', 'MANUAL', 'OTHER']),
  source_id: z.string().optional(),
  source_url: z.string().url().optional(),
  name: z.string().min(1).max(200),
  username: z.string().max(100).optional(),
  profile_url: z.string().url().optional(),
  avatar_url: z.string().url().optional(),
  email: z.string().email().optional(),
  phone: z.string().max(50).optional(),
  company: z.string().max(200).optional(),
  position: z.string().max(100).optional(),
  description: z.string().max(2000).optional(),
  status: z.enum(['NEW', 'TO_CONTACT', 'CONTACTED', 'INTERESTED', 'CLIENT', 'NOT_INTERESTED', 'ARCHIVED']).default('NEW'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  tags: z.array(z.string().max(50)).max(20).optional(),
  notes: z.string().max(5000).optional(),
})

export const updateProspectSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['NEW', 'TO_CONTACT', 'CONTACTED', 'INTERESTED', 'CLIENT', 'NOT_INTERESTED', 'ARCHIVED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  notes: z.string().max(5000).optional(),
  next_follow_up_at: z.string().datetime().nullable().optional(),
  converted_at: z.string().datetime().nullable().optional(),
})

// Automation validators
export const createAutomationSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  trigger: z.enum(['SCHEDULE', 'WEBHOOK', 'MANUAL', 'AI_SUGGESTION']),
  schedule: z.string().optional(), // Cron expression
  account_id: z.string().uuid().nullable().optional(),
  conditions: z.array(z.object({
    field: z.string(),
    operator: z.enum(['EQUALS', 'NOT_EQUALS', 'CONTAINS', 'NOT_CONTAINS', 'GREATER_THAN', 'LESS_THAN', 'IN', 'NOT_IN']),
    value: z.unknown(),
  })).optional(),
  actions: z.array(z.object({
    type: z.enum(['CREATE_POST', 'SCHEDULE_POST', 'SEND_MESSAGE', 'ADD_PROSPECT', 'UPDATE_PROSPECT', 'ANALYZE_GROUP', 'GENERATE_REPORT', 'SEND_NOTIFICATION']),
    config: z.record(z.unknown()),
  })).min(1, 'Au moins une action est requise'),
})

// Settings validators
export const ownerSettingsSchema = z.object({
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
    port: z.number().int().positive(),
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

// User management validators
export const updateUserRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(['OWNER', 'ADMIN', 'USER', 'PENDING', 'SUSPENDED', 'REJECTED']),
  reason: z.string().optional(),
})

export const updateUserPermissionsSchema = z.object({
  userId: z.string().uuid(),
  permissions: z.record(z.unknown()).optional(),
  limits: z.record(z.unknown()).optional(),
})

// AI validators
export const aiChatSchema = z.object({
  message: z.string().min(1).max(4000),
  conversationId: z.string().uuid().optional(),
  provider: z.enum(['openai', 'anthropic', 'demo']).optional(),
  model: z.string().optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().min(1).max(4096).optional(),
  tools: z.array(z.string()).optional(),
})

// Export validators
export const exportSchema = z.object({
  format: z.enum(['json', 'csv', 'xlsx']).default('json'),
  dataType: z.enum(['posts', 'prospects', 'groups', 'statistics', 'automations', 'profile']),
  filters: z.record(z.unknown()).optional(),
})

// Common query validators
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
})

export const dateRangeSchema = z.object({
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
  period: z.enum(['DAY', 'WEEK', 'MONTH', 'QUARTER', 'YEAR']).optional(),
})

// File upload validators
export const fileUploadSchema = z.object({
  file: z.instanceof(File),
  type: z.enum(['avatar', 'post-media', 'document']),
}).refine(data => {
  const maxSizes = {
    avatar: 5 * 1024 * 1024, // 5MB
    'post-media': 100 * 1024 * 1024, // 100MB
    document: 20 * 1024 * 1024, // 20MB
  }
  return data.file.size <= maxSizes[data.type]
}, 'Fichier trop volumineux').refine(data => {
  const allowedTypes = {
    avatar: ['image/jpeg', 'image/png', 'image/webp'],
    'post-media': ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime'],
    document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  }
  return allowedTypes[data.type].includes(data.file.type)
}, 'Type de fichier non autorisé')

// Validation helper
export function validateSchema<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; error: z.ZodError } {
  const result = schema.safeParse(data)
  if (result.success) {
    return { success: true, data: result.data }
  }
  return { success: false, error: result.error }
}