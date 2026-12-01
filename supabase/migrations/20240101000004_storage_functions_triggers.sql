-- =============================================================================
-- STORAGE BUCKETS, FUNCTIONS, TRIGGERS, AND UPDATED_AT
-- =============================================================================

-- =============================================================================
-- STORAGE BUCKETS
-- =============================================================================

-- Create storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
    ('post-media', 'post-media', false, 104857600, '{"image/jpeg","image/png","image/webp","image/gif","video/mp4","video/webm","video/quicktime"}'),
    ('avatars', 'avatars', true, 5242880, '{"image/jpeg","image/png","image/webp"}'),
    ('exports', 'exports', false, 52428800, '{"application/json","text/csv","application/pdf"}'),
    ('documents', 'documents', false, 20971520, '{"application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document"}')
ON CONFLICT (id) DO NOTHING;

-- Storage policies for post-media (private, user-scoped)
CREATE POLICY "Users can upload own post media" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'post-media'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can view own post media" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'post-media'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can update own post media" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'post-media'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can delete own post media" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'post-media'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Storage policies for avatars (public read, user write)
CREATE POLICY "Anyone can view avatars" ON storage.objects
    FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload own avatar" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'avatars'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can update own avatar" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'avatars'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can delete own avatar" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'avatars'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Storage policies for exports (private, user-scoped)
CREATE POLICY "Users can manage own exports" ON storage.objects
    FOR ALL USING (
        bucket_id = 'exports'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Storage policies for documents (private, user-scoped)
CREATE POLICY "Users can manage own documents" ON storage.objects
    FOR ALL USING (
        bucket_id = 'documents'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- =============================================================================
-- UPDATED_AT TRIGGER FUNCTION
-- =============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all tables with updated_at column
DO $$
DECLARE
    tbl record;
BEGIN
    FOR tbl IN
        SELECT table_name
        FROM information_schema.columns
        WHERE column_name = 'updated_at'
        AND table_schema = 'public'
        AND table_name NOT IN ('owner_settings', 'ai_provider_settings')
    LOOP
        EXECUTE format('
            DROP TRIGGER IF EXISTS update_%I_updated_at ON %I;
            CREATE TRIGGER update_%I_updated_at
                BEFORE UPDATE ON %I
                FOR EACH ROW
                EXECUTE FUNCTION update_updated_at_column();
        ', tbl.table_name, tbl.table_name, tbl.table_name, tbl.table_name);
    END LOOP;
END $$;

-- =============================================================================
-- PROFILE CREATION TRIGGER
-- =============================================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    owner_email TEXT := current_setting('app.owner_email', true);
    is_first_user BOOLEAN;
    is_owner_user BOOLEAN := FALSE;
BEGIN
    -- Check if this is the first user
    SELECT NOT EXISTS(SELECT 1 FROM profiles) INTO is_first_user;

    -- Check if this user matches the owner email from settings
    IF owner_email IS NOT NULL AND NEW.email = owner_email THEN
        is_owner_user := TRUE;
    END IF;

    -- If first user and no owner email set, make them owner
    IF is_first_user AND NOT is_owner_user THEN
        is_owner_user := TRUE;
    END IF;

    INSERT INTO profiles (
        user_id,
        email,
        full_name,
        avatar_url,
        role,
        status,
        is_owner,
        permissions,
        limits
    ) VALUES (
        NEW.id,
        NEW.email,
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'avatar_url',
        CASE WHEN is_owner_user THEN 'OWNER' ELSE 'PENDING' END,
        CASE WHEN is_owner_user THEN 'OWNER' ELSE 'PENDING' END,
        is_owner_user,
        CASE WHEN is_owner_user THEN
            '{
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
                "can_manage_users": true,
                "can_manage_settings": true,
                "can_view_logs": true,
                "can_export_data": true,
                "max_facebook_accounts": 20,
                "max_instagram_accounts": 20,
                "max_scheduled_posts": 500,
                "max_ai_requests_per_day": 1000,
                "max_automations": 50
            }'::jsonb
        ELSE
            (SELECT default_permissions FROM owner_settings LIMIT 1)
        END,
        CASE WHEN is_owner_user THEN
            '{
                "facebook_accounts": 0,
                "instagram_accounts": 0,
                "scheduled_posts": 0,
                "ai_requests_today": 0,
                "ai_requests_reset_at": NOW(),
                "automations": 0
            }'::jsonb
        ELSE
            (SELECT default_limits FROM owner_settings LIMIT 1)
        END
    );

    -- Log activity
    INSERT INTO activity_logs (user_id, actor_id, action, resource_type, resource_id, metadata)
    VALUES (NEW.id, NEW.id, 'USER_REGISTERED', 'profile', NEW.id, jsonb_build_object('is_owner', is_owner_user, 'role', CASE WHEN is_owner_user THEN 'OWNER' ELSE 'PENDING' END));

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =============================================================================
-- LOGIN TRACKING
-- =============================================================================

CREATE OR REPLACE FUNCTION handle_user_login()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE profiles
    SET
        last_login_at = NOW(),
        login_count = login_count + 1
    WHERE user_id = NEW.id;

    INSERT INTO activity_logs (user_id, actor_id, action, resource_type, resource_id, metadata)
    VALUES (NEW.id, NEW.id, 'USER_LOGIN', 'profile', NEW.id, '{}');

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Note: Supabase Auth doesn't have a login trigger by default.
-- This would need to be called from the application after successful login.

-- =============================================================================
-- AI QUOTA RESET FUNCTION
-- =============================================================================

CREATE OR REPLACE FUNCTION reset_ai_quotas()
RETURNS VOID AS $$
BEGIN
    UPDATE profiles
    SET
        limits = jsonb_set(
            limits,
            '{ai_requests_today}',
            '0',
            true
        ),
        limits = jsonb_set(
            limits,
            '{ai_requests_reset_at}',
            to_jsonb(NOW() + INTERVAL '1 day'),
            true
        )
    WHERE limits->>'ai_requests_reset_at' IS NOT NULL
    AND (limits->>'ai_requests_reset_at')::timestamptz <= NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- CHECK AND UPDATE TOKEN STATUS FUNCTION
-- =============================================================================

CREATE OR REPLACE FUNCTION check_token_expiry()
RETURNS VOID AS $$
BEGIN
    -- Update Facebook connections
    UPDATE facebook_connections
    SET is_valid = FALSE,
        error_message = 'Token expired'
    WHERE token_expires_at <= NOW()
    AND is_valid = TRUE;

    -- Update Instagram connections
    UPDATE instagram_connections
    SET is_valid = FALSE,
        error_message = 'Token expired'
    WHERE token_expires_at <= NOW()
    AND is_valid = TRUE;

    -- Update social accounts
    UPDATE social_accounts
    SET status = 'EXPIRED'
    WHERE token_expires_at <= NOW()
    AND status = 'ACTIVE';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- CLEANUP OLD DATA FUNCTIONS
-- =============================================================================

CREATE OR REPLACE FUNCTION cleanup_old_automation_logs(days_to_keep INTEGER DEFAULT 90)
RETURNS VOID AS $$
BEGIN
    DELETE FROM automation_logs
    WHERE created_at < NOW() - (days_to_keep || ' days')::INTERVAL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION cleanup_old_activity_logs(days_to_keep INTEGER DEFAULT 365)
RETURNS VOID AS $$
BEGIN
    DELETE FROM activity_logs
    WHERE created_at < NOW() - (days_to_keep || ' days')::INTERVAL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION cleanup_old_chat_messages(days_to_keep INTEGER DEFAULT 180)
RETURNS VOID AS $$
BEGIN
    DELETE FROM chat_messages
    WHERE created_at < NOW() - (days_to_keep || ' days')::INTERVAL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- STATISTICS AGGREGATION FUNCTIONS
-- =============================================================================

CREATE OR REPLACE FUNCTION get_statistics_summary(
    p_user_id UUID,
    p_platform social_platform DEFAULT NULL,
    p_start_date DATE,
    p_end_date DATE
)
RETURNS TABLE (
    total_posts BIGINT,
    total_impressions BIGINT,
    total_reach BIGINT,
    total_engagement BIGINT,
    avg_engagement_rate NUMERIC,
    followers_change BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        COALESCE(SUM(posts_count), 0),
        COALESCE(SUM(impressions), 0),
        COALESCE(SUM(reach), 0),
        COALESCE(SUM(engagement), 0),
        CASE WHEN COALESCE(SUM(reach), 0) > 0
            THEN ROUND(COALESCE(SUM(engagement), 0)::NUMERIC / COALESCE(SUM(reach), 0) * 100, 2)
            ELSE 0 END,
        COALESCE(SUM(followers_gained - followers_lost), 0)
    FROM social_statistics
    WHERE user_id = p_user_id
    AND date BETWEEN p_start_date AND p_end_date
    AND (p_platform IS NULL OR platform = p_platform);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- HELPER FUNCTIONS
-- =============================================================================

-- Get user's default permissions
CREATE OR REPLACE FUNCTION get_user_default_permissions()
RETURNS JSONB AS $$
DECLARE
    perms JSONB;
BEGIN
    SELECT default_permissions INTO perms FROM owner_settings LIMIT 1;
    RETURN COALESCE(perms, '{}'::jsonb);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get user's default limits
CREATE OR REPLACE FUNCTION get_user_default_limits()
RETURNS JSONB AS $$
DECLARE
    lims JSONB;
BEGIN
    SELECT default_limits INTO lims FROM owner_settings LIMIT 1;
    RETURN COALESCE(lims, '{}'::jsonb);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if user has permission
CREATE OR REPLACE FUNCTION user_has_permission(p_user_id UUID, p_permission TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    perms JSONB;
BEGIN
    SELECT permissions INTO perms FROM profiles WHERE user_id = p_user_id;
    IF perms IS NULL THEN
        RETURN FALSE;
    END IF;
    RETURN COALESCE((perms->>p_permission)::BOOLEAN, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if user can access resource (own or admin)
CREATE OR REPLACE FUNCTION user_can_access(p_user_id UUID, p_resource_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    user_role user_role;
    is_owner BOOLEAN;
BEGIN
    SELECT role, is_owner INTO user_role, is_owner FROM profiles WHERE user_id = p_user_id;
    IF is_owner THEN
        RETURN TRUE;
    END IF;
    IF user_role IN ('OWNER', 'ADMIN') THEN
        RETURN TRUE;
    END IF;
    RETURN p_user_id = p_resource_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- CRON JOBS (require pg_cron extension)
-- =============================================================================

-- Enable pg_cron if available
-- CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Example cron jobs (uncomment after enabling pg_cron):
-- SELECT cron.schedule('reset-ai-quotas-daily', '0 0 * * *', 'SELECT reset_ai_quotas();');
-- SELECT cron.schedule('check-token-expiry-hourly', '0 * * * *', 'SELECT check_token_expiry();');
-- SELECT cron.schedule('cleanup-automation-logs-weekly', '0 0 * * 0', 'SELECT cleanup_old_automation_logs(90);');
-- SELECT cron.schedule('cleanup-activity-logs-monthly', '0 0 1 * *', 'SELECT cleanup_old_activity_logs(365);');
-- SELECT cron.schedule('cleanup-chat-messages-monthly', '0 0 1 * *', 'SELECT cleanup_old_chat_messages(180);');

-- =============================================================================
-- VIEWS FOR COMMON QUERIES
-- =============================================================================

-- User dashboard stats view
CREATE OR REPLACE VIEW user_dashboard_stats AS
SELECT
    p.user_id,
    COUNT(DISTINCT fc.id) as facebook_connections,
    COUNT(DISTINCT fp.id) as facebook_pages,
    COUNT(DISTINCT ic.id) as instagram_connections,
    COUNT(DISTINCT ia.id) as instagram_accounts,
    COUNT(DISTINCT sa.id) as social_accounts,
    COUNT(DISTINCT CASE WHEN sa.status = 'ACTIVE' THEN sa.id END) as active_accounts,
    COUNT(DISTINCT po.id) FILTER (WHERE po.status = 'SCHEDULED') as scheduled_posts,
    COUNT(DISTINCT po.id) FILTER (WHERE po.status = 'PUBLISHED') as published_posts,
    COUNT(DISTINCT pr.id) FILTER (WHERE pr.status IN ('NEW', 'TO_CONTACT', 'CONTACTED')) as active_prospects,
    COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'ACTIVE') as saved_groups,
    COUNT(DISTINCT ar.id) FILTER (WHERE ar.status = 'ACTIVE') as active_automations
FROM profiles p
LEFT JOIN facebook_connections fc ON fc.user_id = p.user_id AND fc.is_valid = TRUE
LEFT JOIN facebook_pages fp ON fp.user_id = p.user_id AND fp.is_active = TRUE
LEFT JOIN instagram_connections ic ON ic.user_id = p.user_id AND ic.is_valid = TRUE
LEFT JOIN instagram_accounts ia ON ia.user_id = p.user_id AND ia.is_active = TRUE
LEFT JOIN social_accounts sa ON sa.user_id = p.user_id
LEFT JOIN posts po ON po.user_id = p.user_id
LEFT JOIN prospects pr ON pr.user_id = p.user_id
LEFT JOIN groups g ON g.user_id = p.user_id
LEFT JOIN automation_rules ar ON ar.user_id = p.user_id
GROUP BY p.user_id;

-- Recent activity view
CREATE OR REPLACE VIEW recent_user_activity AS
SELECT
    al.*,
    p.full_name as actor_name,
    p.email as actor_email
FROM activity_logs al
LEFT JOIN profiles p ON p.user_id = al.actor_id
ORDER BY al.created_at DESC;

-- Upcoming posts view
CREATE OR REPLACE VIEW upcoming_posts AS
SELECT
    ps.*,
    p.content,
    p.platform,
    p.media,
    sa.name as account_name,
    sa.platform as account_platform
FROM post_schedules ps
JOIN posts p ON p.id = ps.post_id
LEFT JOIN social_accounts sa ON sa.id = p.account_id
WHERE ps.status = 'PENDING'
AND ps.scheduled_at > NOW()
ORDER BY ps.scheduled_at ASC;

-- =============================================================================
-- GRANT PERMISSIONS
-- =============================================================================

-- Grant usage on schema to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO anon;

-- Grant permissions on all tables
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- Grant permissions on sequences
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Grant execute on functions
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon;

-- Specific grants for service role
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;