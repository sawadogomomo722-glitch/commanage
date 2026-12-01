-- =============================================================================
-- CONVERSATIONS, MESSAGING, AUTOMATIONS, STATISTICS, SETTINGS
-- =============================================================================

-- =============================================================================
-- CONVERSATIONS (Messaging - Comments/DMs)
-- =============================================================================

CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
    platform social_platform NOT NULL,
    external_id TEXT NOT NULL,
    participant_name TEXT NOT NULL,
    participant_avatar TEXT,
    participant_id TEXT NOT NULL,
    last_message TEXT,
    last_message_at TIMESTAMPTZ,
    unread_count INTEGER NOT NULL DEFAULT 0,
    status conversation_status NOT NULL DEFAULT 'OPEN',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_conversations_account_external ON conversations(account_id, external_id);
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_status ON conversations(status);
CREATE INDEX idx_conversations_last_message_at ON conversations(last_message_at DESC);
CREATE INDEX idx_conversations_unread ON conversations(unread_count) WHERE unread_count > 0;

-- =============================================================================
-- MESSAGES
-- =============================================================================

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    platform social_platform NOT NULL,
    external_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    sender_name TEXT NOT NULL,
    sender_avatar TEXT,
    content TEXT NOT NULL,
    type message_type NOT NULL DEFAULT 'TEXT',
    is_from_me BOOLEAN NOT NULL DEFAULT FALSE,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMPTZ,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_messages_conversation_external ON messages(conversation_id, external_id);
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_user_id ON messages(user_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_messages_is_read ON messages(is_read) WHERE is_read = FALSE;

-- =============================================================================
-- AUTOMATION RULES
-- =============================================================================

CREATE TABLE automation_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    trigger automation_trigger NOT NULL DEFAULT 'MANUAL',
    schedule TEXT, -- Cron expression for SCHEDULE trigger
    account_id UUID REFERENCES social_accounts(id) ON DELETE SET NULL,
    conditions JSONB NOT NULL DEFAULT '[]'::jsonb,
    actions JSONB NOT NULL DEFAULT '[]'::jsonb,
    status automation_status NOT NULL DEFAULT 'ACTIVE',
    last_run_at TIMESTAMPTZ,
    next_run_at TIMESTAMPTZ,
    run_count INTEGER NOT NULL DEFAULT 0,
    error_count INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_automation_rules_user_id ON automation_rules(user_id);
CREATE INDEX idx_automation_rules_status ON automation_rules(status);
CREATE INDEX idx_automation_rules_trigger ON automation_rules(trigger);
CREATE INDEX idx_automation_rules_next_run_at ON automation_rules(next_run_at);
CREATE INDEX idx_automation_rules_account_id ON automation_rules(account_id);

-- =============================================================================
-- AUTOMATION LOGS
-- =============================================================================

CREATE TABLE automation_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_id UUID NOT NULL REFERENCES automation_rules(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status automation_log_status NOT NULL,
    triggered_by automation_trigger NOT NULL,
    input JSONB NOT NULL DEFAULT '{}'::jsonb,
    output JSONB NOT NULL DEFAULT '{}'::jsonb,
    error_message TEXT,
    duration_ms INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_automation_logs_rule_id ON automation_logs(rule_id);
CREATE INDEX idx_automation_logs_user_id ON automation_logs(user_id);
CREATE INDEX idx_automation_logs_status ON automation_logs(status);
CREATE INDEX idx_automation_logs_created_at ON automation_logs(created_at DESC);

-- =============================================================================
-- SOCIAL STATISTICS
-- =============================================================================

CREATE TABLE social_statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    platform social_platform NOT NULL,
    date DATE NOT NULL,
    posts_count INTEGER NOT NULL DEFAULT 0,
    impressions BIGINT NOT NULL DEFAULT 0,
    reach BIGINT NOT NULL DEFAULT 0,
    engagement BIGINT NOT NULL DEFAULT 0,
    likes BIGINT NOT NULL DEFAULT 0,
    comments BIGINT NOT NULL DEFAULT 0,
    shares BIGINT NOT NULL DEFAULT 0,
    saves BIGINT NOT NULL DEFAULT 0,
    clicks BIGINT NOT NULL DEFAULT 0,
    video_views BIGINT NOT NULL DEFAULT 0,
    followers_gained INTEGER NOT NULL DEFAULT 0,
    followers_lost INTEGER NOT NULL DEFAULT 0,
    profile_views BIGINT NOT NULL DEFAULT 0,
    website_clicks BIGINT NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_social_statistics_account_date ON social_statistics(account_id, date);
CREATE INDEX idx_social_statistics_user_id ON social_statistics(user_id);
CREATE INDEX idx_social_statistics_platform ON social_statistics(platform);
CREATE INDEX idx_social_statistics_date ON social_statistics(date DESC);

-- =============================================================================
-- ACTIVITY LOGS
-- =============================================================================

CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id UUID,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_actor_id ON activity_logs(actor_id);
CREATE INDEX idx_activity_logs_action ON activity_logs(action);
CREATE INDEX idx_activity_logs_resource ON activity_logs(resource_type, resource_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);

-- =============================================================================
-- OWNER SETTINGS
-- =============================================================================

CREATE TABLE owner_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    allow_registration BOOLEAN NOT NULL DEFAULT TRUE,
    require_approval BOOLEAN NOT NULL DEFAULT TRUE,
    max_users INTEGER,
    default_permissions JSONB NOT NULL DEFAULT '{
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
    default_limits JSONB NOT NULL DEFAULT '{
        "facebook_accounts": 0,
        "instagram_accounts": 0,
        "scheduled_posts": 0,
        "ai_requests_today": 0,
        "ai_requests_reset_at": NOW(),
        "automations": 0
    }'::jsonb,
    ai_provider ai_provider NOT NULL DEFAULT 'demo',
    openai_model TEXT NOT NULL DEFAULT 'gpt-4o-mini',
    anthropic_model TEXT NOT NULL DEFAULT 'claude-3-5-haiku-latest',
    meta_app_id TEXT,
    meta_app_secret TEXT,
    smtp_config JSONB,
    backup_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    backup_frequency TEXT NOT NULL DEFAULT 'WEEKLY' CHECK (backup_frequency IN ('DAILY', 'WEEKLY', 'MONTHLY')),
    maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
    maintenance_message TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure only one row exists
INSERT INTO owner_settings (id) VALUES (uuid_generate_v4()) ON CONFLICT DO NOTHING;

-- =============================================================================
-- AI PROVIDER SETTINGS
-- =============================================================================

CREATE TABLE ai_provider_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider ai_provider NOT NULL,
    api_key_encrypted TEXT NOT NULL,
    model TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_provider_settings_provider ON ai_provider_settings(provider);
CREATE INDEX idx_ai_provider_settings_is_active ON ai_provider_settings(is_active);
CREATE INDEX idx_ai_provider_settings_is_default ON ai_provider_settings(is_default);

-- =============================================================================
-- RLS POLICIES
-- =============================================================================

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE owner_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_provider_settings ENABLE ROW LEVEL SECURITY;

-- Conversations (Messaging)
CREATE POLICY "Users can manage own conversations" ON conversations
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all conversations" ON conversations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Messages
CREATE POLICY "Users can manage own messages" ON messages
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM conversations c
            WHERE c.id = messages.conversation_id
            AND c.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM conversations c
            WHERE c.id = messages.conversation_id
            AND c.user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all messages" ON messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Automation Rules
CREATE POLICY "Users can manage own automation rules" ON automation_rules
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all automation rules" ON automation_rules
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Automation Logs
CREATE POLICY "Users can view own automation logs" ON automation_logs
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all automation logs" ON automation_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Social Statistics
CREATE POLICY "Users can view own statistics" ON social_statistics
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all statistics" ON social_statistics
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Only system/automated processes can insert statistics
CREATE POLICY "Service role can insert statistics" ON social_statistics
    FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- Activity Logs
CREATE POLICY "Users can view own activity logs" ON activity_logs
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all activity logs" ON activity_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Only system can insert activity logs
CREATE POLICY "Service role can insert activity logs" ON activity_logs
    FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- Owner Settings - Only owners can access
CREATE POLICY "Owners can manage owner settings" ON owner_settings
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role = 'OWNER'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role = 'OWNER'
        )
    );

-- AI Provider Settings - Only owners can access
CREATE POLICY "Owners can manage AI provider settings" ON ai_provider_settings
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role = 'OWNER'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role = 'OWNER'
        )
    );