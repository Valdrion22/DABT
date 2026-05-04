-- Complete Student Affairs Ecosystem
-- Date: 2026-04-27
-- Adds missing tables, columns, indexes, RLS policies

-- ============================================
-- 1. HEALTH CARD TEMPLATES
-- ============================================

CREATE TABLE IF NOT EXISTS health_card_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_key TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  description_en TEXT,
  description_ar TEXT,
  card_type TEXT NOT NULL CHECK (card_type IN ('temporary', 'yearly', 'permanent')),
  
  -- Auto-applied permissions
  allow_early_dismissal BOOLEAN DEFAULT FALSE,
  allow_assembly_entry BOOLEAN DEFAULT FALSE,
  allow_recess_entry BOOLEAN DEFAULT FALSE,
  extra_time_minutes INTEGER DEFAULT 0,
  min_exit_duration_minutes INTEGER,
  requires_scan_return BOOLEAN DEFAULT TRUE,
  
  -- Allowed destinations
  allowed_destinations TEXT[], -- Array of destination IDs
  
  -- Display
  icon TEXT,
  color TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert predefined templates
INSERT INTO health_card_templates (template_key, name_en, name_ar, card_type, min_exit_duration_minutes, extra_time_minutes, requires_scan_return, allowed_destinations, icon, color, sort_order)
VALUES
  ('diabetes', 'Diabetes', 'سكر', 'permanent', 7, 5, FALSE, ARRAY['bathroom', 'clinic'], 'heart-pulse', '#EF4444', 1),
  ('bathroom_permission', 'Bathroom Permission', 'تصريح دورة المياه', 'temporary', 7, 3, FALSE, ARRAY['bathroom'], 'droplet', '#3B82F6', 2),
  ('stomach_temporary', 'Temporary Stomach Issue', 'حالة مؤقتة بالمعدة', 'temporary', 10, 5, FALSE, ARRAY['bathroom', 'clinic'], 'activity', '#F59E0B', 3),
  ('nausea', 'Nausea', 'غثيان', 'temporary', 10, 5, FALSE, ARRAY['bathroom', 'clinic'], 'wind', '#10B981', 4),
  ('diarrhea', 'Diarrhea', 'إسهال', 'temporary', 10, 5, FALSE, ARRAY['bathroom', 'clinic'], 'zap', '#8B5CF6', 5),
  ('early_building_entry', 'Early Building Entry', 'دخول مبكر للمبنى', 'yearly', NULL, 0, TRUE, ARRAY[]::TEXT[], 'door-open', '#06B6D4', 6),
  ('early_end_day_exit', 'Early End-of-Day Exit', 'خروج مبكر آخر اليوم', 'yearly', NULL, 5, TRUE, ARRAY['main_gate'], 'log-out', '#EC4899', 7),
  ('early_break_exit', 'Early Break Exit', 'خروج مبكر للفسحة', 'yearly', NULL, 5, TRUE, ARRAY['yard', 'cafeteria'], 'coffee', '#F97316', 8),
  ('custom', 'Custom Permission', 'تصريح مخصص', 'temporary', NULL, 0, TRUE, ARRAY[]::TEXT[], 'settings', '#6B7280', 99)
ON CONFLICT (template_key) DO NOTHING;

-- ============================================
-- 2. LATE RETURN ALERTS
-- ============================================

CREATE TABLE IF NOT EXISTS late_return_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  exit_request_id UUID NOT NULL REFERENCES exit_requests(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Alert details
  alert_level TEXT NOT NULL CHECK (alert_level IN ('warning', 'urgent', 'critical')),
  delay_minutes INTEGER NOT NULL,
  expected_return_at TIMESTAMPTZ NOT NULL,
  alerted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Health card context
  health_card_applied BOOLEAN DEFAULT FALSE,
  health_card_extra_time INTEGER DEFAULT 0,
  
  -- Resolution
  status TEXT NOT NULL CHECK (status IN ('pending', 'resolved', 'dismissed')) DEFAULT 'pending',
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  resolution_notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_late_return_alerts_school_status ON late_return_alerts(school_id, status, alerted_at DESC);
CREATE INDEX idx_late_return_alerts_student ON late_return_alerts(student_id, alerted_at DESC);
CREATE INDEX idx_late_return_alerts_exit ON late_return_alerts(exit_request_id);

-- ============================================
-- 3. STUDENT TIMELINE (unified events)
-- ============================================

-- Already exists from create_unified_timeline.sql
-- Ensure it has all event types we need

-- ============================================
-- 4. EXTEND health_cards TABLE
-- ============================================

-- Add visibility control
ALTER TABLE health_cards
ADD COLUMN IF NOT EXISTS visibility_level TEXT CHECK (visibility_level IN ('full', 'permissions_only', 'hidden')) DEFAULT 'permissions_only';

-- Add template reference
ALTER TABLE health_cards
ADD COLUMN IF NOT EXISTS template_key TEXT REFERENCES health_card_templates(template_key) ON DELETE SET NULL;

-- Add duration type
ALTER TABLE health_cards
ADD COLUMN IF NOT EXISTS duration_type TEXT CHECK (duration_type IN ('temporary', 'yearly', 'permanent')) DEFAULT 'temporary';

-- Add valid_from
ALTER TABLE health_cards
ADD COLUMN IF NOT EXISTS valid_from TIMESTAMPTZ DEFAULT NOW();

-- ============================================
-- 5. EXTEND administrative_referrals TABLE
-- ============================================

-- Add reason field
ALTER TABLE administrative_referrals
ADD COLUMN IF NOT EXISTS reason TEXT;

-- Add scanned_by for QR arrival
ALTER TABLE administrative_referrals
ADD COLUMN IF NOT EXISTS scanned_by UUID REFERENCES users(id) ON DELETE SET NULL;

-- Add scan method
ALTER TABLE administrative_referrals
ADD COLUMN IF NOT EXISTS arrival_method TEXT CHECK (arrival_method IN ('qr_scan', 'manual_button')) DEFAULT 'manual_button';

-- ============================================
-- 6. STUDENT PROFILE CACHE
-- ============================================

CREATE TABLE IF NOT EXISTS student_profile_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id INTEGER UNIQUE NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Cached stats
  total_attendance_scans INTEGER DEFAULT 0,
  total_absences INTEGER DEFAULT 0,
  total_lates INTEGER DEFAULT 0,
  total_exits INTEGER DEFAULT 0,
  total_late_returns INTEGER DEFAULT 0,
  total_behavior_incidents INTEGER DEFAULT 0,
  total_admin_referrals INTEGER DEFAULT 0,
  
  -- Active status
  has_active_health_card BOOLEAN DEFAULT FALSE,
  has_active_exit_card BOOLEAN DEFAULT FALSE,
  current_exit_status TEXT,
  
  -- Last activity
  last_scan_at TIMESTAMPTZ,
  last_exit_at TIMESTAMPTZ,
  last_behavior_at TIMESTAMPTZ,
  
  -- Cache metadata
  cached_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '1 hour',
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_student_profile_cache_school ON student_profile_cache(school_id);
CREATE INDEX idx_student_profile_cache_expires ON student_profile_cache(expires_at);

-- ============================================
-- 7. RLS POLICIES
-- ============================================

-- health_card_templates (public read)
ALTER TABLE health_card_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view health card templates"
ON health_card_templates
FOR SELECT
TO authenticated
USING (is_active = TRUE);

-- late_return_alerts
ALTER TABLE late_return_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "School staff can view late return alerts"
ON late_return_alerts
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = late_return_alerts.school_id
  )
);

CREATE POLICY "Student affairs can manage late return alerts"
ON late_return_alerts
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = late_return_alerts.school_id
    AND users.role IN ('student_affairs', 'principal', 'admin')
  )
);

-- student_profile_cache
ALTER TABLE student_profile_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "School staff can view student profile cache"
ON student_profile_cache
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = student_profile_cache.school_id
  )
);

-- Update health_cards RLS to allow student_affairs
DROP POLICY IF EXISTS "health_cards_insert_policy" ON health_cards;
DROP POLICY IF EXISTS "health_cards_update_policy" ON health_cards;

CREATE POLICY "Principals and student affairs can manage health cards"
ON health_cards
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = health_cards.school_id
    AND users.role IN ('principal', 'student_affairs', 'admin')
  )
);

-- Update administrative_referrals RLS to allow student_affairs full access
CREATE POLICY "Student affairs can view all referrals"
ON administrative_referrals
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = administrative_referrals.school_id
    AND users.role IN ('student_affairs', 'principal', 'admin')
  )
);

-- ============================================
-- 8. FUNCTIONS
-- ============================================

-- Function to refresh student profile cache
CREATE OR REPLACE FUNCTION refresh_student_profile_cache(p_student_id INTEGER)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_school_id UUID;
  v_stats RECORD;
BEGIN
  -- Get school_id
  SELECT school_id INTO v_school_id
  FROM students
  WHERE id = p_student_id;
  
  -- Calculate stats
  SELECT
    COALESCE(COUNT(DISTINCT al.id), 0) as total_attendance_scans,
    COALESCE(COUNT(DISTINCT das.id) FILTER (WHERE das.computed_status = 'absent'), 0) as total_absences,
    COALESCE(COUNT(DISTINCT das.id) FILTER (WHERE das.computed_status = 'late'), 0) as total_lates,
    COALESCE(COUNT(DISTINCT er.id), 0) as total_exits,
    COALESCE(COUNT(DISTINCT lra.id), 0) as total_late_returns,
    COALESCE(COUNT(DISTINCT bi.id), 0) as total_behavior_incidents,
    COALESCE(COUNT(DISTINCT ar.id), 0) as total_admin_referrals,
    EXISTS(SELECT 1 FROM health_cards WHERE student_id = p_student_id AND is_active = TRUE) as has_active_health_card,
    EXISTS(SELECT 1 FROM exit_cards WHERE student_id = p_student_id AND is_active = TRUE) as has_active_exit_card,
    (SELECT status FROM exit_requests WHERE student_id = p_student_id AND status IN ('approved', 'overdue') ORDER BY requested_at DESC LIMIT 1) as current_exit_status,
    MAX(al.scanned_at) as last_scan_at,
    MAX(er.requested_at) as last_exit_at,
    MAX(bi.incident_time) as last_behavior_at
  INTO v_stats
  FROM students s
  LEFT JOIN attendance_logs al ON al.student_id = s.id
  LEFT JOIN daily_attendance_summary das ON das.student_id = s.id
  LEFT JOIN exit_requests er ON er.student_id = s.id
  LEFT JOIN late_return_alerts lra ON lra.student_id = s.id
  LEFT JOIN behavior_incidents bi ON bi.student_id = s.id
  LEFT JOIN administrative_referrals ar ON ar.student_id = s.id
  WHERE s.id = p_student_id
  GROUP BY s.id;
  
  -- Upsert cache
  INSERT INTO student_profile_cache (
    student_id,
    school_id,
    total_attendance_scans,
    total_absences,
    total_lates,
    total_exits,
    total_late_returns,
    total_behavior_incidents,
    total_admin_referrals,
    has_active_health_card,
    has_active_exit_card,
    current_exit_status,
    last_scan_at,
    last_exit_at,
    last_behavior_at,
    cached_at,
    expires_at
  )
  VALUES (
    p_student_id,
    v_school_id,
    v_stats.total_attendance_scans,
    v_stats.total_absences,
    v_stats.total_lates,
    v_stats.total_exits,
    v_stats.total_late_returns,
    v_stats.total_behavior_incidents,
    v_stats.total_admin_referrals,
    v_stats.has_active_health_card,
    v_stats.has_active_exit_card,
    v_stats.current_exit_status,
    v_stats.last_scan_at,
    v_stats.last_exit_at,
    v_stats.last_behavior_at,
    NOW(),
    NOW() + INTERVAL '1 hour'
  )
  ON CONFLICT (student_id)
  DO UPDATE SET
    total_attendance_scans = EXCLUDED.total_attendance_scans,
    total_absences = EXCLUDED.total_absences,
    total_lates = EXCLUDED.total_lates,
    total_exits = EXCLUDED.total_exits,
    total_late_returns = EXCLUDED.total_late_returns,
    total_behavior_incidents = EXCLUDED.total_behavior_incidents,
    total_admin_referrals = EXCLUDED.total_admin_referrals,
    has_active_health_card = EXCLUDED.has_active_health_card,
    has_active_exit_card = EXCLUDED.has_active_exit_card,
    current_exit_status = EXCLUDED.current_exit_status,
    last_scan_at = EXCLUDED.last_scan_at,
    last_exit_at = EXCLUDED.last_exit_at,
    last_behavior_at = EXCLUDED.last_behavior_at,
    cached_at = EXCLUDED.cached_at,
    expires_at = EXCLUDED.expires_at,
    updated_at = NOW();
END;
$$;

-- ============================================
-- 9. ENABLE REALTIME
-- ============================================

DO $$
BEGIN
  -- Add tables to realtime publication
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'late_return_alerts'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE late_return_alerts;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'health_cards'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE health_cards;
  END IF;
END $$;

-- ============================================
-- 10. GRANT PERMISSIONS
-- ============================================

GRANT SELECT ON health_card_templates TO authenticated;
GRANT SELECT, INSERT, UPDATE ON late_return_alerts TO authenticated;
GRANT SELECT ON student_profile_cache TO authenticated;

-- ============================================
-- 11. COMMENTS
-- ============================================

COMMENT ON TABLE health_card_templates IS 'Predefined health permission templates (Diabetes, Bathroom Permission, etc.)';
COMMENT ON TABLE late_return_alerts IS 'Alerts for students who are late returning from exits';
COMMENT ON TABLE student_profile_cache IS 'Cached student statistics for fast profile loading';
COMMENT ON COLUMN health_cards.visibility_level IS 'full = show diagnosis, permissions_only = hide diagnosis, hidden = completely hidden';
COMMENT ON COLUMN health_cards.template_key IS 'Reference to predefined template used';
COMMENT ON COLUMN administrative_referrals.arrival_method IS 'How student arrival was recorded: qr_scan or manual_button';

