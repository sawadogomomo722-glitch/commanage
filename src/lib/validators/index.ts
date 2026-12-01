import { z } from 'zod'

// =============================================================================
// AUTH VALIDATORS
// =============================================================================

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  remember: z.boolean().default(false),
})

export const registerSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
    .regex(/[a-z]/, 'Le mot de passe doit contenir au moins une minuscule')
    .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre'),
  confirmPassword: z.string(),
  fullName: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(100),
  acceptTerms: z.boolean().refine((val) => val === true, 'Vous devez accepter les conditions'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
})

export const resetPasswordSchema = z.object({
  email: z.string().email('Email invalide'),
})

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Mot de passe actuel requis'),
  newPassword: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
    .regex(/[a-z]/, 'Le mot de passe doit contenir au moins une minuscule')
    .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
})

// =============================================================================
// USER MANAGEMENT VALIDATORS
// =============================================================================

export const inviteUserSchema = z.object({
  email: z.string().email('Email invalide'),
  role: z.enum(['ADMIN', 'USER']),
  permissions: z.object({
    canConnectFacebook: z.boolean().default(false),
    canConnectInstagram: z.boolean().default(false),
    canCreatePosts: z.boolean().default(false),
    canSchedulePosts: z.boolean().default(false),
    canPublishPosts: z.boolean().default(false),
    canUseAiChat: z.boolean().default(false),
    canSearchGroups: z.boolean().default(false),
    canManageProspects: z.boolean().default(false),
    canViewComments: z.boolean().default(false),
    canReplyComments: z.boolean().default(false),
    canViewStatistics: z.boolean().default(false),
    canCreateAutomations: z.boolean().default(false),
    canManageUsers: z.boolean().default(false),
    canManageSettings: z.boolean().default(false),
    canViewLogs: z.boolean().default(false),
    canExportData: z.boolean().default(false),
    maxFacebookAccounts: z.number().int().min(0).max(20).default(3),
    maxInstagramAccounts: z.number().int().min(0).max(20).default(3),
    maxScheduledPosts: z.number().int().min(0).max(500).default(50),
    maxAiRequestsPerDay: z.number().int().min(0).max(2000).default(100),
    maxAutomations: z.number().int().min(0).max(50).default(5),
  }).optional(),
  message: z.string().max(500).optional(),
})

export const updateUserRoleSchema = z.object({
  userId: z.string().uuid('ID utilisateur invalide'),
  role: z.enum(['ADMIN', 'USER', 'SUSPENDED', 'REJECTED']),
  reason: z.string().max(500).optional(),
})

export const updatePermissionsSchema = z.object({
  userId: z.string().uuid('ID utilisateur invalide'),
  permissions: z.object({
    canConnectFacebook: z.boolean(),
    canConnectInstagram: z.boolean(),
    canCreatePosts: z.boolean(),
    canSchedulePosts: z.boolean(),
    canPublishPosts: z.boolean(),
    canUseAiChat: z.boolean(),
    canSearchGroups: z.boolean(),
    canManageProspects: z.boolean(),
    canViewComments: z.boolean(),
    canReplyComments: z.boolean(),
    canViewStatistics: z.boolean(),
    canCreateAutomations: z.boolean(),
    canManageUsers: z.boolean(),
    canManageSettings: z.boolean(),
    canViewLogs: z.boolean(),
    canExportData: z.boolean(),
    maxFacebookAccounts: z.number().int().min(0).max(20),
    maxInstagramAccounts: z.number().int().min(0).max(20),
    maxScheduledPosts: z.number().int().min(0).max(500),
    maxAiRequestsPerDay: z.number().int().min(0).max(2000),
    maxAutomations: z.number().int().min(0).max(50),
  }),
})

// =============================================================================
// FACEBOOK VALIDATORS
// =============================================================================

export const facebookPageSelectorSchema = z.object({
  pageIds: z.array(z.string()).min(1, 'Sélectionnez au moins une page'),
})

// =============================================================================
// INSTAGRAM VALIDATORS
// =============================================================================

export const instagramAccountSelectorSchema = z.object({
  accountIds: z.array(z.string()).min(1, 'Sélectionnez au moins un compte'),
})

// =============================================================================
// POST VALIDATORS
// =============================================================================

export const postContentSchema = z.object({
  facebookText: z.string().max(63206, 'Texte Facebook trop long (max 63206 caractères)').optional(),
  instagramText: z.string().max(2200, 'Texte Instagram trop long (max 2200 caractères)').optional(),
  hashtags: z.array(z.string().max(50)).max(30, 'Maximum 30 hashtags').optional(),
  link: z.string().url('URL invalide').optional().or(z.literal('')),
  linkTitle: z.string().max(100).optional(),
  linkDescription: z.string().max(200).optional(),
  location: z.string().max(100).optional(),
  taggedUsers: z.array(z.string()).optional(),
})

const createPostBaseSchema = z.object({
  platform: z.enum(['FACEBOOK', 'INSTAGRAM', 'BOTH']),
  facebookAccountId: z.string().uuid().nullable(),
  instagramAccountId: z.string().uuid().nullable(),
  content: postContentSchema,
  media: z.array(z.object({
    type: z.enum(['IMAGE', 'VIDEO', 'CAROUSEL', 'REEL']),
    url: z.string().url(),
    thumbnailUrl: z.string().url().optional(),
    altText: z.string().max(100).optional(),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    duration: z.number().int().positive().optional(),
    sortOrder: z.number().int().min(0),
  })).max(10, 'Maximum 10 médias').optional(),
  scheduledAt: z.string().datetime().nullable().optional(),
  isDraft: z.boolean().default(true),
})

export const createPostSchema = createPostBaseSchema
  .refine((data) => {
    if (data.platform === 'FACEBOOK' || data.platform === 'BOTH') {
      return data.facebookAccountId !== null
    }
    return true
  }, {
    message: 'Compte Facebook requis pour publication Facebook',
    path: ['facebookAccountId'],
  })
  .refine((data) => {
    if (data.platform === 'INSTAGRAM' || data.platform === 'BOTH') {
      return data.instagramAccountId !== null
    }
    return true
  }, {
    message: 'Compte Instagram requis pour publication Instagram',
    path: ['instagramAccountId'],
  })
  .refine((data) => {
    if (data.platform === 'FACEBOOK' && (!data.content.facebookText || data.content.facebookText.trim() === '')) {
      return false
    }
    if (data.platform === 'INSTAGRAM' && (!data.content.instagramText || data.content.instagramText.trim() === '')) {
      return false
    }
    if (data.platform === 'BOTH' && (
      (!data.content.facebookText || data.content.facebookText.trim() === '') ||
      (!data.content.instagramText || data.content.instagramText.trim() === '')
    )) {
      return false
    }
    return true
  }, {
    message: 'Le contenu textuel est requis pour la plateforme sélectionnée',
    path: ['content'],
  })

export const updatePostSchema = createPostBaseSchema.partial().extend({
  id: z.string().uuid(),
  status: z.enum(['DRAFT', 'SCHEDULED', 'PUBLISHED', 'CANCELLED']).optional(),
})

// =============================================================================
// GROUP VALIDATORS
// =============================================================================

export const createGroupSchema = z.object({
  name: z.string().min(2).max(200),
  url: z.string().url('URL de groupe invalide'),
  category: z.enum(['SALES', 'ENTREPRENEURS', 'LOCAL', 'NICHE', 'NETWORKING', 'SUPPORT', 'OTHER']),
  description: z.string().max(2000).optional(),
  location: z.string().max(100).optional(),
  keywords: z.array(z.string().max(50)).max(20).optional(),
  notes: z.string().max(2000).optional(),
})

export const updateGroupSchema = createGroupSchema.partial().extend({
  id: z.string().uuid(),
  status: z.enum(['ACTIVE', 'ARCHIVED', 'BLOCKED', 'PENDING_REVIEW']).optional(),
  relevanceScore: z.number().min(0).max(100).optional(),
})

export const groupSearchSchema = z.object({
  query: z.string().min(2).max(200),
  filters: z.object({
    category: z.enum(['SALES', 'ENTREPRENEURS', 'LOCAL', 'NICHE', 'NETWORKING', 'SUPPORT', 'OTHER']).optional(),
    location: z.string().max(100).optional(),
    minMembers: z.number().int().min(0).optional(),
    maxMembers: z.number().int().min(0).optional(),
    isPrivate: z.boolean().optional(),
    keywords: z.array(z.string().max(50)).optional(),
  }).optional(),
})

// =============================================================================
// PROSPECT VALIDATORS
// =============================================================================

export const createProspectSchema = z.object({
  source: z.enum(['FACEBOOK_GROUP', 'FACEBOOK_COMMENT', 'FACEBOOK_MESSAGE', 'INSTAGRAM_COMMENT', 'INSTAGRAM_DM', 'INSTAGRAM_MENTION', 'REFERRAL', 'MANUAL', 'OTHER']),
  sourceId: z.string().optional(),
  sourceUrl: z.string().url().optional().or(z.literal('')),
  name: z.string().min(1).max(200),
  username: z.string().max(100).optional(),
  profileUrl: z.string().url().optional().or(z.literal('')),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().max(50).optional(),
  company: z.string().max(200).optional(),
  position: z.string().max(100).optional(),
  description: z.string().max(2000).optional(),
  status: z.enum(['NEW', 'TO_CONTACT', 'CONTACTED', 'INTERESTED', 'CLIENT', 'NOT_INTERESTED', 'ARCHIVED']).default('NEW'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  tags: z.array(z.string().max(50)).max(20).optional(),
  notes: z.string().max(5000).optional(),
})

export const updateProspectSchema = createProspectSchema.partial().extend({
  id: z.string().uuid(),
})

export const prospectInteractionSchema = z.object({
  prospectId: z.string().uuid(),
  type: z.enum(['NOTE', 'CALL', 'EMAIL', 'MESSAGE', 'MEETING', 'TASK', 'AI_ANALYSIS']),
  content: z.string().min(1).max(10000),
  metadata: z.record(z.unknown()).optional(),
})

// =============================================================================
// AUTOMATION VALIDATORS
// =============================================================================

export const automationConditionSchema = z.object({
  field: z.string().min(1),
  operator: z.enum(['EQUALS', 'NOT_EQUALS', 'CONTAINS', 'NOT_CONTAINS', 'GREATER_THAN', 'LESS_THAN', 'IN', 'NOT_IN']),
  value: z.unknown(),
})

export const automationActionSchema = z.object({
  type: z.enum(['CREATE_POST', 'SCHEDULE_POST', 'SEND_MESSAGE', 'ADD_PROSPECT', 'UPDATE_PROSPECT', 'ANALYZE_GROUP', 'GENERATE_REPORT', 'SEND_NOTIFICATION']),
  config: z.record(z.unknown()),
})

export const createAutomationSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(2000).optional(),
  trigger: z.enum(['SCHEDULE', 'WEBHOOK', 'MANUAL', 'AI_SUGGESTION']),
  schedule: z.string().optional(),
  accountId: z.string().uuid().nullable().optional(),
  conditions: z.array(automationConditionSchema).max(10).optional(),
  actions: z.array(automationActionSchema).min(1).max(10),
})

export const updateAutomationSchema = createAutomationSchema.partial().extend({
  id: z.string().uuid(),
  status: z.enum(['ACTIVE', 'PAUSED', 'ERROR', 'DISABLED']).optional(),
})

// =============================================================================
// SETTINGS VALIDATORS
// =============================================================================

export const ownerSettingsSchema = z.object({
  allowRegistration: z.boolean(),
  requireApproval: z.boolean(),
  maxUsers: z.number().int().min(1).max(10000).nullable().optional(),
  defaultPermissions: z.object({
    canConnectFacebook: z.boolean(),
    canConnectInstagram: z.boolean(),
    canCreatePosts: z.boolean(),
    canSchedulePosts: z.boolean(),
    canPublishPosts: z.boolean(),
    canUseAiChat: z.boolean(),
    canSearchGroups: z.boolean(),
    canManageProspects: z.boolean(),
    canViewComments: z.boolean(),
    canReplyComments: z.boolean(),
    canViewStatistics: z.boolean(),
    canCreateAutomations: z.boolean(),
    canManageUsers: z.boolean(),
    canManageSettings: z.boolean(),
    canViewLogs: z.boolean(),
    canExportData: z.boolean(),
    maxFacebookAccounts: z.number().int().min(0).max(20),
    maxInstagramAccounts: z.number().int().min(0).max(20),
    maxScheduledPosts: z.number().int().min(0).max(500),
    maxAiRequestsPerDay: z.number().int().min(0).max(2000),
    maxAutomations: z.number().int().min(0).max(50),
  }),
  aiProvider: z.enum(['openai', 'anthropic', 'demo']),
  openaiModel: z.string(),
  anthropicModel: z.string(),
  metaAppId: z.string().optional(),
  metaAppSecret: z.string().optional(),
  smtpConfig: z.object({
    host: z.string(),
    port: z.number().int().min(1).max(65535),
    user: z.string(),
    password: z.string(),
    from: z.string().email(),
    secure: z.boolean(),
  }).nullable().optional(),
  backupEnabled: z.boolean(),
  backupFrequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']),
  maintenanceMode: z.boolean(),
  maintenanceMessage: z.string().max(500).nullable().optional(),
})

export const aiProviderSettingsSchema = z.object({
  provider: z.enum(['openai', 'anthropic']),
  apiKey: z.string().min(1),
  model: z.string(),
  isDefault: z.boolean().optional(),
  config: z.record(z.unknown()).optional(),
})

// =============================================================================
// CHAT/AI VALIDATORS
// =============================================================================

export const chatMessageSchema = z.object({
  conversationId: z.string().uuid().nullable().optional(),
  content: z.string().min(1).max(50000),
  metadata: z.record(z.unknown()).optional(),
})

export const aiToolCallSchema = z.object({
  name: z.string(),
  arguments: z.record(z.unknown()),
})

// =============================================================================
// DEFAULT PERMISSIONS
// =============================================================================

export const defaultPermissions = {
  canConnectFacebook: true,
  canConnectInstagram: true,
  canCreatePosts: true,
  canSchedulePosts: true,
  canPublishPosts: true,
  canUseAiChat: true,
  canSearchGroups: true,
  canManageProspects: true,
  canViewComments: true,
  canReplyComments: true,
  canViewStatistics: true,
  canCreateAutomations: true,
  canManageUsers: false,
  canManageSettings: false,
  canViewLogs: false,
  canExportData: true,
  maxFacebookAccounts: 5,
  maxInstagramAccounts: 5,
  maxScheduledPosts: 100,
  maxAiRequestsPerDay: 200,
  maxAutomations: 10,
}

// =============================================================================
// TYPE EXPORTS
// =============================================================================

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type InviteUserInput = z.infer<typeof inviteUserSchema>
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>
export type UpdatePermissionsInput = z.infer<typeof updatePermissionsSchema>
export type CreatePostInput = z.infer<typeof createPostSchema>
export type UpdatePostInput = z.infer<typeof updatePostSchema>
export type CreateGroupInput = z.infer<typeof createGroupSchema>
export type UpdateGroupInput = z.infer<typeof updateGroupSchema>
export type GroupSearchInput = z.infer<typeof groupSearchSchema>
export type CreateProspectInput = z.infer<typeof createProspectSchema>
export type UpdateProspectInput = z.infer<typeof updateProspectSchema>
export type ProspectInteractionInput = z.infer<typeof prospectInteractionSchema>
export type CreateAutomationInput = z.infer<typeof createAutomationSchema>
export type UpdateAutomationInput = z.infer<typeof updateAutomationSchema>
export type OwnerSettingsInput = z.infer<typeof ownerSettingsSchema>
export type AIProviderSettingsInput = z.infer<typeof aiProviderSettingsSchema>
export type ChatMessageInput = z.infer<typeof chatMessageSchema>