-- =============================================================================
-- CONTACT/SUPPORT CONVERSATIONS + TIKTOK + AI AUTO-RESPONSE
-- =============================================================================

-- Add support/contact conversation type
ALTER TYPE social_platform ADD VALUE IF NOT EXISTS 'TIKTOK';
ALTER TYPE social_platform ADD VALUE IF NOT EXISTS 'CONTACT';

-- Add new conversation sources
ALTER TYPE prospect_source ADD VALUE IF NOT EXISTS 'CONTACT_FORM';
ALTER TYPE prospect_source ADD VALUE IF NOT EXISTS 'SUPPORT_CHAT';

-- =============================================================================
-- TIKTOK TABLES
-- =============================================================================

CREATE TABLE tiktok_connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    tiktok_user_id TEXT NOT NULL,
    username TEXT NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    access_token_encrypted TEXT NOT NULL,
    refresh_token_encrypted TEXT,
    token_expires_at TIMESTAMPTZ NOT NULL,
    scopes TEXT[] NOT NULL DEFAULT '{}',
    is_valid BOOLEAN NOT NULL DEFAULT TRUE,
    last_checked_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_tiktok_connections_user_tiktok ON tiktok_connections(user_id, tiktok_user_id);
CREATE INDEX idx_tiktok_connections_user_id ON tiktok_connections(user_id);
CREATE INDEX idx_tiktok_connections_token_expires ON tiktok_connections(token_expires_at);

CREATE TABLE tiktok_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    connection_id UUID NOT NULL REFERENCES tiktok_connections(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    tiktok_id TEXT NOT NULL,
    username TEXT NOT NULL,
    display_name TEXT,
    bio TEXT,
    avatar_url TEXT,
    follower_count INTEGER NOT NULL DEFAULT 0,
    following_count INTEGER NOT NULL DEFAULT 0,
    likes_count INTEGER NOT NULL DEFAULT 0,
    video_count INTEGER NOT NULL DEFAULT 0,
    is_business BOOLEAN NOT NULL DEFAULT FALSE,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_tiktok_accounts_connection_tiktok ON tiktok_accounts(connection_id, tiktok_id);
CREATE INDEX idx_tiktok_accounts_user_id ON tiktok_accounts(user_id);
CREATE INDEX idx_tiktok_accounts_is_active ON tiktok_accounts(is_active);

-- TikTok Posts (video, photo carousel, story)
CREATE TABLE tiktok_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    account_id UUID REFERENCES tiktok_accounts(id) ON DELETE SET NULL,
    status post_status NOT NULL DEFAULT 'DRAFT',
    content JSONB NOT NULL DEFAULT '{
        "caption": "",
        "hashtags": [],
        "mentions": [],
        "location": null,
        "music_id": null,
        "effects": [],
        "privacy_level": "PUBLIC",
        "allow_comments": true,
        "allow_duet": true,
        "allow_stitch": true,
        "brand_content_toggle": false
    }'::jsonb,
    media JSONB NOT NULL DEFAULT '[]'::jsonb, -- videos, images
    scheduled_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    external_id TEXT,
    error_message TEXT,
    retry_count INTEGER NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tiktok_posts_user_id ON tiktok_posts(user_id);
CREATE INDEX idx_tiktok_posts_status ON tiktok_posts(status);
CREATE INDEX idx_tiktok_posts_scheduled_at ON tiktok_posts(scheduled_at);
CREATE INDEX idx_tiktok_posts_account_id ON tiktok_posts(account_id);

-- TikTok Comments/DMs (unified in conversations table via platform='TIKTOK')
-- Conversations table already supports TIKTOK platform

-- TikTok Statistics
CREATE TABLE tiktok_statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL REFERENCES tiktok_accounts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    video_views BIGINT NOT NULL DEFAULT 0,
    profile_views BIGINT NOT NULL DEFAULT 0,
    followers_gained INTEGER NOT NULL DEFAULT 0,
    followers_lost INTEGER NOT NULL DEFAULT 0,
    likes BIGINT NOT NULL DEFAULT 0,
    comments BIGINT NOT NULL DEFAULT 0,
    shares BIGINT NOT NULL DEFAULT 0,
    video_count INTEGER NOT NULL DEFAULT 0,
    avg_watch_time NUMERIC(10,2),
    engagement_rate NUMERIC(5,2),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_tiktok_statistics_account_date ON tiktok_statistics(account_id, date);
CREATE INDEX idx_tiktok_statistics_user_id ON tiktok_statistics(user_id);
CREATE INDEX idx_tiktok_statistics_date ON tiktok_statistics(date DESC);

-- =============================================================================
-- AI AUTO-RESPONSE CONFIGURATION
-- =============================================================================

CREATE TABLE ai_auto_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    trigger_type TEXT NOT NULL CHECK (trigger_type IN ('CONTACT_FORM', 'SUPPORT_KEYWORD', 'FIRST_MESSAGE', 'OUT_OF_HOURS', 'ALL_MESSAGES')),
    conditions JSONB NOT NULL DEFAULT '{}'::jsonb, -- keywords, platforms, time ranges, etc.
    response_template TEXT NOT NULL,
    ai_prompt TEXT, -- Custom prompt for AI generation
    use_ai BOOLEAN NOT NULL DEFAULT TRUE,
    ai_provider TEXT CHECK (ai_provider IN ('openai', 'anthropic', 'demo')),
    ai_model TEXT,
    max_tokens INTEGER DEFAULT 500,
    temperature NUMERIC(3,2) DEFAULT 0.7,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    priority INTEGER NOT NULL DEFAULT 0,
    cooldown_minutes INTEGER DEFAULT 60, -- Prevent spam
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_auto_responses_user_id ON ai_auto_responses(user_id);
CREATE INDEX idx_ai_auto_responses_trigger ON ai_auto_responses(trigger_type);
CREATE INDEX idx_ai_auto_responses_active ON ai_auto_responses(is_active);

-- AI Response Logs
CREATE TABLE ai_response_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    auto_response_id UUID REFERENCES ai_auto_responses(id) ON DELETE SET NULL,
    conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
    trigger_type TEXT NOT NULL,
    incoming_message TEXT NOT NULL,
    generated_response TEXT NOT NULL,
    sent BOOLEAN NOT NULL DEFAULT FALSE,
    sent_at TIMESTAMPTZ,
    error_message TEXT,
    tokens_used INTEGER,
    cost_cents INTEGER,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_response_logs_user_id ON ai_response_logs(user_id);
CREATE INDEX idx_ai_response_logs_conversation ON ai_response_logs(conversation_id);
CREATE INDEX idx_ai_response_logs_created ON ai_response_logs(created_at DESC);

-- =============================================================================
-- CONTACT FORM SUBMISSIONS (for tracking + analytics)
-- =============================================================================

CREATE TABLE contact_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- null if not logged in
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT,
    subject TEXT NOT NULL CHECK (subject IN ('support', 'sales', 'partnership', 'press', 'other')),
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'SPAM')),
    priority TEXT NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('LOW', 'NORMAL', 'HIGH', 'URGENT')),
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL, -- Link to unified inbox
    auto_responded BOOLEAN NOT NULL DEFAULT FALSE,
    source_page TEXT, -- URL where form was submitted
    user_agent TEXT,
    ip_address INET,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

CREATE INDEX idx_contact_submissions_email ON contact_submissions(email);
CREATE INDEX idx_contact_submissions_status ON contact_submissions(status);
CREATE INDEX idx_contact_submissions_subject ON contact_submissions(subject);
CREATE INDEX idx_contact_submissions_created ON contact_submissions(created_at DESC);
CREATE INDEX idx_contact_submissions_conversation ON contact_submissions(conversation_id);

-- =============================================================================
-- RLS POLICIES FOR NEW TABLES
-- =============================================================================

ALTER TABLE tiktok_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE tiktok_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE tiktok_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE tiktok_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_auto_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_response_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- TikTok Connections
CREATE POLICY "Users can manage own tiktok connections" ON tiktok_connections
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all tiktok connections" ON tiktok_connections
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role IN ('OWNER', 'ADMIN'))
    );

-- TikTok Accounts
CREATE POLICY "Users can manage own tiktok accounts" ON tiktok_accounts
    FOR ALL USING (
        EXISTS (SELECT 1 FROM tiktok_connections tc WHERE tc.id = tiktok_accounts.connection_id AND tc.user_id = auth.uid())
    ) WITH CHECK (
        EXISTS (SELECT 1 FROM tiktok_connections tc WHERE tc.id = tiktok_accounts.connection_id AND tc.user_id = auth.uid())
    );

CREATE POLICY "Admins can view all tiktok accounts" ON tiktok_accounts
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role IN ('OWNER', 'ADMIN'))
    );

-- TikTok Posts
CREATE POLICY "Users can manage own tiktok posts" ON tiktok_posts
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all tiktok posts" ON tiktok_posts
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role IN ('OWNER', 'ADMIN'))
    );

-- TikTok Statistics
CREATE POLICY "Users can view own tiktok statistics" ON tiktok_statistics
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all tiktok statistics" ON tiktok_statistics
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role IN ('OWNER', 'ADMIN'))
    );

CREATE POLICY "Service role can insert tiktok statistics" ON tiktok_statistics
    FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- AI Auto Responses
CREATE POLICY "Users can manage own ai auto responses" ON ai_auto_responses
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all ai auto responses" ON ai_auto_responses
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role IN ('OWNER', 'ADMIN'))
    );

-- AI Response Logs
CREATE POLICY "Users can view own ai response logs" ON ai_response_logs
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all ai response logs" ON ai_response_logs
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role IN ('OWNER', 'ADMIN'))
    );

CREATE POLICY "Service role can insert ai response logs" ON ai_response_logs
    FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- Contact Submissions
CREATE POLICY "Users can view own contact submissions" ON contact_submissions
    FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Admins can view all contact submissions" ON contact_submissions
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role IN ('OWNER', 'ADMIN'))
    );

CREATE POLICY "Admins can update contact submissions" ON contact_submissions
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = auth.uid() AND p.role IN ('OWNER', 'ADMIN'))
    );

CREATE POLICY "Public can insert contact submissions" ON contact_submissions
    FOR INSERT WITH CHECK (true);

-- =============================================================================
-- UPDATE SOCIAL_ACCOUNTS TO INCLUDE TIKTOK
-- =============================================================================

-- The social_accounts table already uses social_platform enum which now includes TIKTOK
-- Add TikTok specific metadata support
ALTER TABLE social_accounts ADD COLUMN IF NOT EXISTS tiktok_metadata JSONB DEFAULT '{}'::jsonb;

-- =============================================================================
-- DEFAULT AI AUTO-RESPONSE FOR NEW USERS
-- =============================================================================

-- This will be inserted via application code when user signs up
-- Example config:
/*
INSERT INTO ai_auto_responses (user_id, name, trigger_type, response_template, ai_prompt, use_ai, is_active, priority)
VALUES (
    '<user_id>',
    'Réponse automatique contact',
    'CONTACT_FORM',
    'Merci pour votre message ! Notre équipe vous répondra sous 24h ouvrées.',
    'Tu es un assistant support pour ComManage. Réponds poliment et professionnellement en français. Dis que l équipe répond sous 24h.',
    true,
    true,
    10
);
*/