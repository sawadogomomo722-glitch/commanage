-- =============================================================================
-- INITIAL SCHEMA - Core tables and enums
-- =============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =============================================================================
-- ENUMS
-- =============================================================================

CREATE TYPE user_role AS ENUM ('OWNER', 'ADMIN', 'USER', 'PENDING', 'SUSPENDED', 'REJECTED');
CREATE TYPE account_status AS ENUM ('ACTIVE', 'INACTIVE', 'EXPIRED', 'ERROR');
CREATE TYPE social_platform AS ENUM ('FACEBOOK', 'INSTAGRAM');
CREATE TYPE post_status AS ENUM ('DRAFT', 'SCHEDULED', 'PUBLISHING', 'PUBLISHED', 'FAILED', 'CANCELLED');
CREATE TYPE post_platform AS ENUM ('FACEBOOK', 'INSTAGRAM', 'BOTH');
CREATE TYPE media_type AS ENUM ('IMAGE', 'VIDEO', 'CAROUSEL', 'REEL', 'STORY', 'LINK');
CREATE TYPE group_status AS ENUM ('ACTIVE', 'ARCHIVED', 'BLOCKED', 'PENDING_REVIEW');
CREATE TYPE group_category AS ENUM ('SALES', 'ENTREPRENEURS', 'LOCAL', 'NICHE', 'NETWORKING', 'SUPPORT', 'OTHER');
CREATE TYPE prospect_status AS ENUM ('NEW', 'TO_CONTACT', 'CONTACTED', 'INTERESTED', 'CLIENT', 'NOT_INTERESTED', 'ARCHIVED');
CREATE TYPE prospect_priority AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
CREATE TYPE prospect_source AS ENUM ('FACEBOOK_GROUP', 'FACEBOOK_COMMENT', 'FACEBOOK_MESSAGE', 'INSTAGRAM_COMMENT', 'INSTAGRAM_DM', 'INSTAGRAM_MENTION', 'REFERRAL', 'MANUAL', 'OTHER');
CREATE TYPE conversation_status AS ENUM ('OPEN', 'CLOSED', 'ARCHIVED');
CREATE TYPE message_type AS ENUM ('TEXT', 'IMAGE', 'VIDEO', 'FILE', 'AUDIO', 'STICKER', 'REPLY');
CREATE TYPE automation_trigger AS ENUM ('SCHEDULE', 'WEBHOOK', 'MANUAL', 'AI_SUGGESTION');
CREATE TYPE automation_status AS ENUM ('ACTIVE', 'PAUSED', 'ERROR', 'DISABLED');
CREATE TYPE automation_log_status AS ENUM ('SUCCESS', 'FAILED', 'PARTIAL');
CREATE TYPE ai_provider AS ENUM ('openai', 'anthropic', 'demo');
CREATE TYPE message_role AS ENUM ('user', 'assistant', 'system', 'tool');

-- =============================================================================
-- PROFILES (User management)
-- =============================================================================

CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    role user_role NOT NULL DEFAULT 'PENDING',
    status user_role NOT NULL DEFAULT 'PENDING',
    is_owner BOOLEAN NOT NULL DEFAULT FALSE,
    permissions JSONB NOT NULL DEFAULT '{
        "can_connect_facebook": true,
        "can_connect_instagram": true,
        "can_create_posts": true,
        "can_schedule_posts": true,
        "can_publish_posts": true,
        "can_use_ai_chat": true,
        "can_search_groups": true,
        "can_manage_prospects": true,
        "can_view_comments": true,
        "can_reply_comments": true,
        "can_view_statistics": true,
        "can_create_automations": true,
        "can_manage_users": false,
        "can_manage_settings": false,
        "can_view_logs": false,
        "can_export_data": true,
        "max_facebook_accounts": 5,
        "max_instagram_accounts": 5,
        "max_scheduled_posts": 100,
        "max_ai_requests_per_day": 200,
        "max_automations": 10
    }'::jsonb,
    limits JSONB NOT NULL DEFAULT '{
        "facebook_accounts": 0,
        "instagram_accounts": 0,
        "scheduled_posts": 0,
        "ai_requests_today": 0,
        "ai_requests_reset_at": NOW(),
        "automations": 0
    }'::jsonb,
    approved_by UUID REFERENCES auth.users(id),
    approved_at TIMESTAMPTZ,
    rejected_by UUID REFERENCES auth.users(id),
    rejected_at TIMESTAMPTZ,
    rejection_reason TEXT,
    suspended_by UUID REFERENCES auth.users(id),
    suspended_at TIMESTAMPTZ,
    suspension_reason TEXT,
    last_login_at TIMESTAMPTZ,
    login_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for profiles
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_status ON profiles(status);
CREATE INDEX idx_profiles_is_owner ON profiles(is_owner);

-- =============================================================================
-- USER INVITATIONS
-- =============================================================================

CREATE TABLE user_invitations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'USER',
    permissions JSONB,
    invited_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
    accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_invitations_email ON user_invitations(email);
CREATE INDEX idx_user_invitations_token ON user_invitations(token);
CREATE INDEX idx_user_invitations_expires_at ON user_invitations(expires_at);

-- =============================================================================
-- FACEBOOK CONNECTIONS
-- =============================================================================

CREATE TABLE facebook_connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    facebook_user_id TEXT NOT NULL,
    access_token_encrypted TEXT NOT NULL,
    token_expires_at TIMESTAMPTZ NOT NULL,
    scopes TEXT[] NOT NULL DEFAULT '{}',
    is_valid BOOLEAN NOT NULL DEFAULT TRUE,
    last_checked_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_facebook_connections_user_facebook ON facebook_connections(user_id, facebook_user_id);
CREATE INDEX idx_facebook_connections_user_id ON facebook_connections(user_id);
CREATE INDEX idx_facebook_connections_token_expires ON facebook_connections(token_expires_at);

-- =============================================================================
-- FACEBOOK PAGES
-- =============================================================================

CREATE TABLE facebook_pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    connection_id UUID NOT NULL REFERENCES facebook_connections(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    page_id TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT,
    picture_url TEXT,
    access_token_encrypted TEXT NOT NULL,
    tasks TEXT[] NOT NULL DEFAULT '{}',
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    followers_count INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_facebook_pages_connection_page ON facebook_pages(connection_id, page_id);
CREATE INDEX idx_facebook_pages_user_id ON facebook_pages(user_id);
CREATE INDEX idx_facebook_pages_is_active ON facebook_pages(is_active);

-- =============================================================================
-- INSTAGRAM CONNECTIONS
-- =============================================================================

CREATE TABLE instagram_connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    instagram_user_id TEXT NOT NULL,
    username TEXT NOT NULL,
    account_type TEXT NOT NULL CHECK (account_type IN ('BUSINESS', 'CREATOR', 'PERSONAL')),
    access_token_encrypted TEXT NOT NULL,
    token_expires_at TIMESTAMPTZ NOT NULL,
    scopes TEXT[] NOT NULL DEFAULT '{}',
    facebook_page_id TEXT,
    is_valid BOOLEAN NOT NULL DEFAULT TRUE,
    last_checked_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_instagram_connections_user_instagram ON instagram_connections(user_id, instagram_user_id);
CREATE INDEX idx_instagram_connections_user_id ON instagram_connections(user_id);
CREATE INDEX idx_instagram_connections_token_expires ON instagram_connections(token_expires_at);

-- =============================================================================
-- INSTAGRAM ACCOUNTS
-- =============================================================================

CREATE TABLE instagram_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    connection_id UUID NOT NULL REFERENCES instagram_connections(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    instagram_id TEXT NOT NULL,
    username TEXT NOT NULL,
    name TEXT,
    biography TEXT,
    profile_picture_url TEXT,
    account_type TEXT NOT NULL CHECK (account_type IN ('BUSINESS', 'CREATOR')),
    media_count INTEGER NOT NULL DEFAULT 0,
    followers_count INTEGER NOT NULL DEFAULT 0,
    follows_count INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_instagram_accounts_connection_instagram ON instagram_accounts(connection_id, instagram_id);
CREATE INDEX idx_instagram_accounts_user_id ON instagram_accounts(user_id);
CREATE INDEX idx_instagram_accounts_is_active ON instagram_accounts(is_active);

-- =============================================================================
-- SOCIAL ACCOUNTS (Unified view)
-- =============================================================================

CREATE TABLE social_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    platform social_platform NOT NULL,
    platform_account_id TEXT NOT NULL,
    name TEXT NOT NULL,
    username TEXT,
    avatar_url TEXT,
    access_token_encrypted TEXT NOT NULL,
    token_expires_at TIMESTAMPTZ NOT NULL,
    status account_status NOT NULL DEFAULT 'ACTIVE',
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_social_accounts_user_platform_account ON social_accounts(user_id, platform, platform_account_id);
CREATE INDEX idx_social_accounts_user_id ON social_accounts(user_id);
CREATE INDEX idx_social_accounts_platform ON social_accounts(platform);
CREATE INDEX idx_social_accounts_status ON social_accounts(status);
CREATE INDEX idx_social_accounts_token_expires ON social_accounts(token_expires_at);

-- =============================================================================
-- RLS POLICIES FOR CORE TABLES
-- =============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE facebook_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE facebook_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE instagram_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE instagram_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_accounts ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read their own profile, admins/owners can read all
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles" ON profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update profiles" ON profiles
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Only owners can insert/delete profiles
CREATE POLICY "Owners can insert profiles" ON profiles
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role = 'OWNER'
        )
    );

CREATE POLICY "Owners can delete profiles" ON profiles
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role = 'OWNER'
        )
    );

-- User invitations: Only owners/admins can manage
CREATE POLICY "Admins can view invitations" ON user_invitations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

CREATE POLICY "Admins can manage invitations" ON user_invitations
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Facebook connections: Users can manage their own
CREATE POLICY "Users can manage own facebook connections" ON facebook_connections
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all facebook connections" ON facebook_connections
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Facebook pages: Users can manage pages from their connections
CREATE POLICY "Users can manage own facebook pages" ON facebook_pages
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM facebook_connections fc
            WHERE fc.id = facebook_pages.connection_id
            AND fc.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM facebook_connections fc
            WHERE fc.id = facebook_pages.connection_id
            AND fc.user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all facebook pages" ON facebook_pages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Instagram connections: Users can manage their own
CREATE POLICY "Users can manage own instagram connections" ON instagram_connections
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all instagram connections" ON instagram_connections
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Instagram accounts: Users can manage accounts from their connections
CREATE POLICY "Users can manage own instagram accounts" ON instagram_accounts
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM instagram_connections ic
            WHERE ic.id = instagram_accounts.connection_id
            AND ic.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM instagram_connections ic
            WHERE ic.id = instagram_accounts.connection_id
            AND ic.user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all instagram accounts" ON instagram_accounts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Social accounts: Users can manage their own
CREATE POLICY "Users can manage own social accounts" ON social_accounts
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all social accounts" ON social_accounts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );