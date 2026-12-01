-- =============================================================================
-- CHAT, POSTS, GROUPS, PROSPECTS
-- =============================================================================

-- =============================================================================
-- CONVERSATIONS (AI Chat)
-- =============================================================================

CREATE TABLE ai_conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'Nouvelle conversation',
    model TEXT NOT NULL DEFAULT 'gpt-4o-mini',
    provider ai_provider NOT NULL DEFAULT 'demo',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_conversations_user_id ON ai_conversations(user_id);
CREATE INDEX idx_ai_conversations_updated_at ON ai_conversations(updated_at DESC);

-- =============================================================================
-- CHAT MESSAGES
-- =============================================================================

CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
    role message_role NOT NULL,
    content TEXT NOT NULL,
    tool_calls JSONB,
    tool_call_id TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_chat_messages_conversation_id ON chat_messages(conversation_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at);

-- =============================================================================
-- POSTS
-- =============================================================================

CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    account_id UUID REFERENCES social_accounts(id) ON DELETE SET NULL,
    platform post_platform NOT NULL,
    facebook_account_id UUID REFERENCES facebook_pages(id) ON DELETE SET NULL,
    instagram_account_id UUID REFERENCES instagram_accounts(id) ON DELETE SET NULL,
    status post_status NOT NULL DEFAULT 'DRAFT',
    content JSONB NOT NULL DEFAULT '{
        "facebook_text": "",
        "instagram_text": "",
        "hashtags": [],
        "link": null,
        "link_title": null,
        "link_description": null,
        "location": null,
        "tagged_users": []
    }'::jsonb,
    media JSONB NOT NULL DEFAULT '[]'::jsonb,
    scheduled_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    external_ids JSONB NOT NULL DEFAULT '{}'::jsonb,
    error_message TEXT,
    retry_count INTEGER NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_platform ON posts(platform);
CREATE INDEX idx_posts_scheduled_at ON posts(scheduled_at);
CREATE INDEX idx_posts_account_id ON posts(account_id);
CREATE INDEX idx_posts_facebook_account_id ON posts(facebook_account_id);
CREATE INDEX idx_posts_instagram_account_id ON posts(instagram_account_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);

-- =============================================================================
-- POST SCHEDULES
-- =============================================================================

CREATE TABLE post_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    scheduled_at TIMESTAMPTZ NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'Europe/Paris',
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED')),
    attempts INTEGER NOT NULL DEFAULT 0,
    last_attempt_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_post_schedules_post_id ON post_schedules(post_id);
CREATE INDEX idx_post_schedules_user_id ON post_schedules(user_id);
CREATE INDEX idx_post_schedules_scheduled_at ON post_schedules(scheduled_at);
CREATE INDEX idx_post_schedules_status ON post_schedules(status);

-- =============================================================================
-- GROUPS
-- =============================================================================

CREATE TABLE groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    facebook_group_id TEXT,
    url TEXT NOT NULL,
    category group_category NOT NULL DEFAULT 'OTHER',
    status group_status NOT NULL DEFAULT 'ACTIVE',
    relevance_score NUMERIC(3,2) NOT NULL DEFAULT 0,
    member_count INTEGER,
    is_private BOOLEAN NOT NULL DEFAULT FALSE,
    location TEXT,
    keywords TEXT[] NOT NULL DEFAULT '{}',
    notes TEXT,
    last_analyzed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_groups_user_id ON groups(user_id);
CREATE INDEX idx_groups_status ON groups(status);
CREATE INDEX idx_groups_category ON groups(category);
CREATE INDEX idx_groups_relevance_score ON groups(relevance_score DESC);
CREATE INDEX idx_groups_facebook_group_id ON groups(facebook_group_id);
CREATE INDEX idx_groups_keywords ON groups USING GIN(keywords);

-- =============================================================================
-- GROUP SEARCHES
-- =============================================================================

CREATE TABLE group_searches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    query TEXT NOT NULL,
    filters JSONB NOT NULL DEFAULT '{}'::jsonb,
    results JSONB NOT NULL DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_group_searches_user_id ON group_searches(user_id);
CREATE INDEX idx_group_searches_status ON group_searches(status);
CREATE INDEX idx_group_searches_created_at ON group_searches(created_at DESC);

-- =============================================================================
-- GROUP OPPORTUNITIES
-- =============================================================================

CREATE TABLE group_opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('POST', 'COMMENT', 'MEMBER', 'EVENT')),
    title TEXT NOT NULL,
    description TEXT,
    url TEXT,
    score NUMERIC(3,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'REVIEWED', 'CONTACTED', 'CONVERTED', 'DISMISSED')),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_group_opportunities_group_id ON group_opportunities(group_id);
CREATE INDEX idx_group_opportunities_user_id ON group_opportunities(user_id);
CREATE INDEX idx_group_opportunities_status ON group_opportunities(status);
CREATE INDEX idx_group_opportunities_score ON group_opportunities(score DESC);

-- =============================================================================
-- PROSPECTS
-- =============================================================================

CREATE TABLE prospects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    source prospect_source NOT NULL DEFAULT 'MANUAL',
    source_id TEXT,
    source_url TEXT,
    name TEXT NOT NULL,
    username TEXT,
    profile_url TEXT,
    avatar_url TEXT,
    email TEXT,
    phone TEXT,
    company TEXT,
    position TEXT,
    description TEXT,
    status prospect_status NOT NULL DEFAULT 'NEW',
    priority prospect_priority NOT NULL DEFAULT 'MEDIUM',
    score NUMERIC(3,2) NOT NULL DEFAULT 0,
    tags TEXT[] NOT NULL DEFAULT '{}',
    notes TEXT,
    last_contacted_at TIMESTAMPTZ,
    next_follow_up_at TIMESTAMPTZ,
    converted_at TIMESTAMPTZ,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_prospects_user_id ON prospects(user_id);
CREATE INDEX idx_prospects_status ON prospects(status);
CREATE INDEX idx_prospects_priority ON prospects(priority);
CREATE INDEX idx_prospects_source ON prospects(source);
CREATE INDEX idx_prospects_score ON prospects(score DESC);
CREATE INDEX idx_prospects_email ON prospects(email);
CREATE INDEX idx_prospects_next_follow_up ON prospects(next_follow_up_at);
CREATE INDEX idx_prospects_tags ON prospects USING GIN(tags);

-- =============================================================================
-- PROSPECT INTERACTIONS
-- =============================================================================

CREATE TABLE prospect_interactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prospect_id UUID NOT NULL REFERENCES prospects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('NOTE', 'CALL', 'EMAIL', 'MESSAGE', 'MEETING', 'TASK', 'AI_ANALYSIS')),
    content TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_prospect_interactions_prospect_id ON prospect_interactions(prospect_id);
CREATE INDEX idx_prospect_interactions_user_id ON prospect_interactions(user_id);
CREATE INDEX idx_prospect_interactions_created_at ON prospect_interactions(created_at DESC);

-- =============================================================================
-- RLS POLICIES
-- =============================================================================

ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE prospects ENABLE ROW LEVEL SECURITY;
ALTER TABLE prospect_interactions ENABLE ROW LEVEL SECURITY;

-- AI Conversations
CREATE POLICY "Users can manage own conversations" ON ai_conversations
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all conversations" ON ai_conversations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Chat Messages
CREATE POLICY "Users can manage own messages" ON chat_messages
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM ai_conversations c
            WHERE c.id = chat_messages.conversation_id
            AND c.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM ai_conversations c
            WHERE c.id = chat_messages.conversation_id
            AND c.user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all messages" ON chat_messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Posts
CREATE POLICY "Users can manage own posts" ON posts
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all posts" ON posts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Post Schedules
CREATE POLICY "Users can manage own post schedules" ON post_schedules
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all post schedules" ON post_schedules
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Groups
CREATE POLICY "Users can manage own groups" ON groups
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all groups" ON groups
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Group Searches
CREATE POLICY "Users can manage own group searches" ON group_searches
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all group searches" ON group_searches
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Group Opportunities
CREATE POLICY "Users can manage own group opportunities" ON group_opportunities
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all group opportunities" ON group_opportunities
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Prospects
CREATE POLICY "Users can manage own prospects" ON prospects
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all prospects" ON prospects
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );

-- Prospect Interactions
CREATE POLICY "Users can manage own prospect interactions" ON prospect_interactions
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all prospect interactions" ON prospect_interactions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role IN ('OWNER', 'ADMIN')
        )
    );