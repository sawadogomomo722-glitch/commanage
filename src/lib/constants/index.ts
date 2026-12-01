// =============================================================================
// APPLICATION CONSTANTS - ComManage
// =============================================================================

export const APP_NAME = 'ComManage'
export const APP_DESCRIPTION = 'Gérez Facebook et Instagram avec notre plateforme professionnelle'
export const APP_VERSION = '1.0.0'
export const APP_URL = 'https://commanage.fr'

// =============================================================================
// ROLES & PERMISSIONS
// =============================================================================

export const USER_ROLES = ['OWNER', 'ADMIN', 'USER', 'PENDING', 'SUSPENDED', 'REJECTED'] as const
export type UserRole = typeof USER_ROLES[number]

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  OWNER: 100,
  ADMIN: 80,
  USER: 50,
  PENDING: 10,
  SUSPENDED: 5,
  REJECTED: 0,
}

export const DEFAULT_PERMISSIONS = {
  canConnectFacebook: false,
  canConnectInstagram: false,
  canCreatePosts: false,
  canSchedulePosts: false,
  canPublishPosts: false,
  canUseChat: false,
  canSearchGroups: false,
  canManageProspects: false,
  canViewComments: false,
  canReplyComments: false,
  canViewStatistics: false,
  canCreateAutomations: false,
  canManageUsers: false,
  canManageSettings: false,
  canViewLogs: false,
  canExportData: false,
  maxFacebookAccounts: 3,
  maxInstagramAccounts: 3,
  maxScheduledPosts: 50,
  maxChatRequestsPerDay: 100,
  maxAutomations: 5,
}

export const OWNER_PERMISSIONS = {
  canConnectFacebook: true,
  canConnectInstagram: true,
  canCreatePosts: true,
  canSchedulePosts: true,
  canPublishPosts: true,
  canUseChat: true,
  canSearchGroups: true,
  canManageProspects: true,
  canViewComments: true,
  canReplyComments: true,
  canViewStatistics: true,
  canCreateAutomations: true,
  canManageUsers: true,
  canManageSettings: true,
  canViewLogs: true,
  canExportData: true,
  maxFacebookAccounts: 20,
  maxInstagramAccounts: 20,
  maxScheduledPosts: 500,
  maxChatRequestsPerDay: 2000,
  maxAutomations: 50,
}

export const ADMIN_DEFAULT_PERMISSIONS = {
  canConnectFacebook: true,
  canConnectInstagram: true,
  canCreatePosts: true,
  canSchedulePosts: true,
  canPublishPosts: true,
  canUseChat: true,
  canSearchGroups: true,
  canManageProspects: true,
  canViewComments: true,
  canReplyComments: true,
  canViewStatistics: true,
  canCreateAutomations: true,
  canManageUsers: true,
  canManageSettings: false,
  canViewLogs: true,
  canExportData: true,
  maxFacebookAccounts: 10,
  maxInstagramAccounts: 10,
  maxScheduledPosts: 200,
  maxChatRequestsPerDay: 500,
  maxAutomations: 20,
}

export const USER_DEFAULT_PERMISSIONS = {
  canConnectFacebook: true,
  canConnectInstagram: true,
  canCreatePosts: true,
  canSchedulePosts: true,
  canPublishPosts: false,
  canUseChat: true,
  canSearchGroups: true,
  canManageProspects: true,
  canViewComments: true,
  canReplyComments: false,
  canViewStatistics: true,
  canCreateAutomations: false,
  canManageUsers: false,
  canManageSettings: false,
  canViewLogs: false,
  canExportData: false,
  maxFacebookAccounts: 5,
  maxInstagramAccounts: 5,
  maxScheduledPosts: 100,
  maxChatRequestsPerDay: 200,
  maxAutomations: 10,
}

// =============================================================================
// PLATFORMS
// =============================================================================

export const SOCIAL_PLATFORMS = ['FACEBOOK', 'INSTAGRAM', 'TIKTOK', 'CONTACT'] as const
export type SocialPlatform = typeof SOCIAL_PLATFORMS[number]

export const POST_PLATFORMS = ['FACEBOOK', 'INSTAGRAM', 'BOTH'] as const
export type PostPlatform = typeof POST_PLATFORMS[number]

export const MEDIA_TYPES = ['IMAGE', 'VIDEO', 'CAROUSEL', 'REEL', 'STORY', 'LINK'] as const
export type MediaType = typeof MEDIA_TYPES[number]

// =============================================================================
// POST STATUSES
// =============================================================================

export const POST_STATUSES = ['DRAFT', 'SCHEDULED', 'PUBLISHING', 'PUBLISHED', 'FAILED', 'CANCELLED'] as const
export type PostStatus = typeof POST_STATUSES[number]

export const SCHEDULE_STATUSES = ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED'] as const
export type ScheduleStatus = typeof SCHEDULE_STATUSES[number]

// =============================================================================
// GROUPS
// =============================================================================

export const GROUP_CATEGORIES = ['SALES', 'ENTREPRENEURS', 'LOCAL', 'NICHE', 'NETWORKING', 'SUPPORT', 'OTHER'] as const
export type GroupCategory = typeof GROUP_CATEGORIES[number]

export const GROUP_STATUSES = ['ACTIVE', 'ARCHIVED', 'BLOCKED', 'PENDING_REVIEW'] as const
export type GroupStatus = typeof GROUP_STATUSES[number]

export const GROUP_CATEGORY_LABELS: Record<GroupCategory, string> = {
  SALES: 'Vente & Commerce',
  ENTREPRENEURS: 'Entrepreneurs',
  LOCAL: 'Local / Ville',
  NICHE: 'Niche Spécifique',
  NETWORKING: 'Networking',
  SUPPORT: 'Support & Entraide',
  OTHER: 'Autre',
}

export const GROUP_STATUS_LABELS: Record<GroupStatus, string> = {
  ACTIVE: 'Actif',
  ARCHIVED: 'Archivé',
  BLOCKED: 'Bloqué',
  PENDING_REVIEW: 'En attente',
}

// =============================================================================
// PROSPECTS
// =============================================================================

export const PROSPECT_STATUSES = ['NEW', 'TO_CONTACT', 'CONTACTED', 'INTERESTED', 'CLIENT', 'NOT_INTERESTED', 'ARCHIVED'] as const
export type ProspectStatus = typeof PROSPECT_STATUSES[number]

export const PROSPECT_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const
export type ProspectPriority = typeof PROSPECT_PRIORITIES[number]

export const PROSPECT_SOURCES = [
  'FACEBOOK_GROUP',
  'FACEBOOK_COMMENT',
  'FACEBOOK_MESSAGE',
  'INSTAGRAM_COMMENT',
  'INSTAGRAM_DM',
  'INSTAGRAM_MENTION',
  'REFERRAL',
  'MANUAL',
  'OTHER',
] as const
export type ProspectSource = typeof PROSPECT_SOURCES[number]

export const PROSPECT_STATUS_LABELS: Record<ProspectStatus, string> = {
  NEW: 'Nouveau',
  TO_CONTACT: 'À contacter',
  CONTACTED: 'Contacté',
  INTERESTED: 'Intéressé',
  CLIENT: 'Client',
  NOT_INTERESTED: 'Non intéressé',
  ARCHIVED: 'Archivé',
}

export const PROSPECT_PRIORITY_LABELS: Record<ProspectPriority, string> = {
  LOW: 'Faible',
  MEDIUM: 'Moyenne',
  HIGH: 'Élevée',
  URGENT: 'Urgent',
}

export const PROSPECT_PRIORITY_COLORS: Record<ProspectPriority, string> = {
  LOW: 'text-gray-600 bg-gray-100',
  MEDIUM: 'text-blue-600 bg-blue-100',
  HIGH: 'text-orange-600 bg-orange-100',
  URGENT: 'text-red-600 bg-red-100',
}

// =============================================================================
// AUTOMATIONS
// =============================================================================

export const AUTOMATION_TRIGGERS = ['SCHEDULE', 'WEBHOOK', 'MANUAL', 'SUGGESTION'] as const
export type AutomationTrigger = typeof AUTOMATION_TRIGGERS[number]

export const AUTOMATION_STATUSES = ['ACTIVE', 'PAUSED', 'ERROR', 'DISABLED'] as const
export type AutomationStatus = typeof AUTOMATION_STATUSES[number]

export const AUTOMATION_ACTION_TYPES = [
  'CREATE_POST',
  'SCHEDULE_POST',
  'SEND_MESSAGE',
  'ADD_PROSPECT',
  'UPDATE_PROSPECT',
  'ANALYZE_GROUP',
  'GENERATE_REPORT',
  'SEND_NOTIFICATION',
] as const
export type AutomationActionType = typeof AUTOMATION_ACTION_TYPES[number]

// =============================================================================
// CONTACT & SUPPORT
// =============================================================================

export const CONTACT_SUBJECTS = ['support', 'sales', 'partnership', 'press', 'other'] as const
export type ContactSubject = typeof CONTACT_SUBJECTS[number]

export const CONTACT_STATUS = ['NEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'SPAM'] as const
export type ContactStatus = typeof CONTACT_STATUS[number]

export const CONTACT_PRIORITIES = ['LOW', 'NORMAL', 'HIGH', 'URGENT'] as const
export type ContactPriority = typeof CONTACT_PRIORITIES[number]

export const CONTACT_SUBJECT_LABELS: Record<ContactSubject, string> = {
  support: 'Support technique',
  sales: 'Commercial / Devis',
  partnership: 'Partenariat / Intégration',
  press: 'Presse / Médias',
  other: 'Autre',
}

export const CONTACT_STATUS_LABELS: Record<ContactStatus, string> = {
  NEW: 'Nouveau',
  IN_PROGRESS: 'En cours',
  RESOLVED: 'Résolu',
  CLOSED: 'Fermé',
  SPAM: 'Spam',
}

export const CONTACT_PRIORITY_LABELS: Record<ContactPriority, string> = {
  LOW: 'Faible',
  NORMAL: 'Normal',
  HIGH: 'Élevé',
  URGENT: 'Urgent',
}

export const CONTACT_PRIORITY_COLORS: Record<ContactPriority, string> = {
  LOW: 'text-gray-600 bg-gray-100',
  NORMAL: 'text-blue-600 bg-blue-100',
  HIGH: 'text-orange-600 bg-orange-100',
  URGENT: 'text-red-600 bg-red-100',
}

// =============================================================================
// AI AUTO-RESPONSE
// =============================================================================

export const AUTO_RESPONSE_TRIGGERS = ['CONTACT_FORM', 'SUPPORT_KEYWORD', 'FIRST_MESSAGE', 'OUT_OF_HOURS', 'ALL_MESSAGES'] as const
export type AutoResponseTrigger = typeof AUTO_RESPONSE_TRIGGERS[number]

export const AUTO_RESPONSE_TRIGGER_LABELS: Record<AutoResponseTrigger, string> = {
  CONTACT_FORM: 'Formulaire de contact',
  SUPPORT_KEYWORD: 'Mot-clé support',
  FIRST_MESSAGE: 'Premier message',
  OUT_OF_HOURS: 'Hors heures ouvrées',
  ALL_MESSAGES: 'Tous les messages',
}

// =============================================================================
// LIMITS & DEFAULTS
// =============================================================================

export const DEFAULT_LIMITS = {
  maxFacebookAccounts: 5,
  maxInstagramAccounts: 5,
  maxScheduledPosts: 100,
  maxChatRequestsPerDay: 500,
  maxAutomations: 10,
  maxMediaPerPost: 10,
  maxHashtagsPerPost: 30,
  maxProspectTags: 20,
  maxGroupKeywords: 20,
  maxAutomationConditions: 10,
  maxAutomationActions: 10,
}

export const FACEBOOK_LIMITS = {
  maxPostLength: 63206,
  maxCommentLength: 8000,
  maxMediaSize: 100 * 1024 * 1024, // 100MB
  maxVideoLength: 240 * 60, // 240 minutes
}

export const INSTAGRAM_LIMITS = {
  maxCaptionLength: 2200,
  maxHashtags: 30,
  maxMediaSize: 100 * 1024 * 1024, // 100MB
  maxVideoLength: 60 * 60, // 60 minutes
  maxCarouselItems: 10,
}

export const TIKTOK_LIMITS = {
  maxCaptionLength: 2200,
  maxHashtags: 100,
  maxVideoSize: 4 * 1024 * 1024 * 1024, // 4GB
  maxVideoLength: 10 * 60, // 10 minutes
  maxPhotoCount: 35, // carousel
  minVideoLength: 3, // seconds
}

// =============================================================================
// PAGINATION
// =============================================================================

export const DEFAULT_PAGE_SIZE = 20
export const MAX_PAGE_SIZE = 100

// =============================================================================
// CACHE & REVALIDATION
// =============================================================================

export const CACHE_TAGS = {
  USER: 'user',
  PROFILE: 'profile',
  FACEBOOK_PAGES: 'facebook_pages',
  INSTAGRAM_ACCOUNTS: 'instagram_accounts',
  POSTS: 'posts',
  GROUPS: 'groups',
  PROSPECTS: 'prospects',
  CONVERSATIONS: 'conversations',
  AUTOMATIONS: 'automations',
  STATISTICS: 'statistics',
  SETTINGS: 'settings',
} as const

export const REVALIDATE_INTERVALS = {
  SHORT: 60, // 1 minute
  MEDIUM: 300, // 5 minutes
  LONG: 3600, // 1 hour
  DAILY: 86400, // 24 hours
} as const

// =============================================================================
// ERROR CODES
// =============================================================================

export const ERROR_CODES = {
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  RATE_LIMITED: 'RATE_LIMITED',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  ACCOUNT_LIMIT_EXCEEDED: 'ACCOUNT_LIMIT_EXCEEDED',
  CHAT_QUOTA_EXCEEDED: 'CHAT_QUOTA_EXCEEDED',
  META_API_ERROR: 'META_API_ERROR',
  ENCRYPTION_ERROR: 'ENCRYPTION_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
} as const

// =============================================================================
// ROUTES
// =============================================================================

export const PUBLIC_ROUTES = [
  '/',
  '/features',
  '/about',
  '/faq',
  '/contact',
  '/privacy',
  '/terms',
  '/legal',
  '/auth/login',
  '/auth/register',
  '/auth/reset-password',
  '/auth/callback',
  '/auth/pending',
  '/auth/rejected',
  '/invite',
] as const

export const PROTECTED_ROUTES = [
  '/dashboard',
  '/chat',
  '/facebook',
  '/instagram',
  '/tiktok',
  '/posts',
  '/groups',
  '/prospects',
  '/calendar',
  '/automations',
  '/statistics',
  '/settings',
] as const

export const ADMIN_ROUTES = [
  '/users',
  '/settings/admin',
] as const

export const OWNER_ROUTES = [
  '/settings/owner',
] as const

// =============================================================================
// DATE FORMATS
// =============================================================================

export const DATE_FORMATS = {
  SHORT: 'dd/MM/yyyy',
  LONG: 'dd MMMM yyyy',
  TIME: 'HH:mm',
  DATETIME: 'dd/MM/yyyy HH:mm',
  ISO: 'yyyy-MM-dd\'T\'HH:mm:ssXXX',
  ISO_DATE: 'yyyy-MM-dd',
} as const

// =============================================================================
// STORAGE
// =============================================================================

export const STORAGE_BUCKETS = {
  AVATARS: 'avatars',
  POST_MEDIA: 'post-media',
  GROUP_IMAGES: 'group-images',
  DOCUMENTS: 'documents',
  BACKUPS: 'backups',
} as const

export const MAX_FILE_SIZES = {
  AVATAR: 2 * 1024 * 1024, // 2MB
  POST_IMAGE: 10 * 1024 * 1024, // 10MB
  POST_VIDEO: 100 * 1024 * 1024, // 100MB
  DOCUMENT: 20 * 1024 * 1024, // 20MB
} as const

// Type exports for convenience
export type InviteUserForm = {
  email: string
  role: 'ADMIN' | 'USER'
  permissions: Partial<typeof DEFAULT_PERMISSIONS>
  message: string
}

export const ALLOWED_MIME_TYPES = {
  IMAGES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  VIDEOS: ['video/mp4', 'video/quicktime', 'video/x-msvideo'],
  DOCUMENTS: ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
} as const