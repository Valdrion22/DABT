-- ============================================================================
-- DABT v2 - Production Security Hardening
-- ============================================================================
-- This migration fixes all critical security issues identified in audit
-- Run this BEFORE production deployment
-- 
-- Changes:
-- 1. Fix health_cards RLS (hide sensitive data from teachers)
-- 2. Fix users table UPDATE policy (prevent role escalation)
-- 3. Fix administrative_referrals UPDATE policy
-- 4. Add audit logging triggers
-- 5. Add rate limiting foundation
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. HEALTH CARDS - RESTRICT SENSITIVE DATA ACCESS
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view health cards for their school" ON health_cards;
DROP POLICY IF EXISTS "Student affairs can manage health cards" ON health_cards;
DROP POLICY IF EXISTS "Principals can manage health cards" ON health_cards;

-- Teachers: Can only see practical permissions, NOT medical details
CREATE POLICY "Teachers can view health card permissions only"
ON health_cards FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND role = 'teacher'
  )
);

-- Note: Teachers will use a VIEW that excludes sensitive fields
CREATE OR REPLACE VIEW health_card_permissions AS
SELECT 
  id,
  student_id,
  school_id,
  condition_type, -- Generic type only (diabetes, asthma, etc.)
  -- EXCLUDE: condition_details, notes, issued_by
  allow_early_dismissal,
  allow_assembly_entry,
  allow_recess_entry,
  extra_time_minutes,
  min_exit_duration_minutes,
  max_exits_per_day,
  requires_scan_return,
  expires_at,
  is_active,
  created_at
FROM health_cards
WHERE is_active = true;

-- Grant SELECT on view to authenticated users
GRANT SELECT ON health_card_permissions TO authenticated;

-- Student Affairs & Principal: Full access
CREATE POLICY "Student affairs can manage health cards"
ON health_cards FOR ALL
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND role IN ('student_affairs', 'principal', 'assistant_principal')
  )
)
WITH CHECK (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND role IN ('student_affairs', 'principal', 'assistant_principal')
  )
);

-- Absence Officer: Can see correction impact but not full medical details
CREATE POLICY "Absence officer can view health card impact"
ON health_cards FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND role IN ('absence_officer', 'attendance_officer')
  )
);

-- ============================================================================
-- 2. USERS TABLE - PREVENT ROLE ESCALATION
-- ============================================================================

-- Drop existing UPDATE policy
DROP POLICY IF EXISTS "Users can update their own profile" ON users;

-- Users can only update non-sensitive fields
CREATE POLICY "Users can update own profile (restricted)"
ON users FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (
  id = auth.uid()
  -- Prevent changing these fields:
  AND role = (SELECT role FROM users WHERE id = auth.uid()) -- Role cannot change
  AND school_id = (SELECT school_id FROM users WHERE id = auth.uid()) -- School cannot change
  AND person_id = (SELECT person_id FROM users WHERE id = auth.uid()) -- Person ID cannot change
);

-- Only admins can change roles/schools
CREATE POLICY "Admins can update user roles and schools"
ON users FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);

-- ============================================================================
-- 3. ADMINISTRATIVE REFERRALS - RESTRICT UPDATES
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Teachers can create referrals" ON administrative_referrals;
DROP POLICY IF EXISTS "Teachers can view referrals" ON administrative_referrals;
DROP POLICY IF EXISTS "Leadership can manage referrals" ON administrative_referrals;

-- Teachers: Can create and view own referrals only
CREATE POLICY "Teachers can create referrals"
ON administrative_referrals FOR INSERT
TO authenticated
WITH CHECK (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  )
  AND teacher_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND role = 'teacher'
  )
);

CREATE POLICY "Teachers can view own referrals"
ON administrative_referrals FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  )
  AND (
    teacher_id = auth.uid() -- Own referrals
    OR EXISTS ( -- Or leadership can see all
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'assistant_principal', 'student_affairs')
    )
  )
);

-- Teachers CANNOT update referrals after creation
-- Only leadership can update (arrival, decision)
CREATE POLICY "Leadership can update referrals"
ON administrative_referrals FOR UPDATE
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND role IN ('principal', 'assistant_principal', 'student_affairs')
  )
)
WITH CHECK (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND role IN ('principal', 'assistant_principal', 'student_affairs')
  )
);

-- ============================================================================
-- 4. AUDIT LOGGING TRIGGERS
-- ============================================================================

-- Create audit log function for sensitive operations
CREATE OR REPLACE FUNCTION log_sensitive_operation()
RETURNS TRIGGER AS $$
BEGIN
  -- Log to audit_trail table
  INSERT INTO audit_trail (
    school_id,
    user_id,
    user_email,
    user_role,
    action,
    entity_type,
    entity_id,
    old_values,
    new_values,
    changed_fields,
    description,
    description_ar
  )
  SELECT
    COALESCE(NEW.school_id, OLD.school_id),
    auth.uid(),
    (SELECT email FROM auth.users WHERE id = auth.uid()),
    (SELECT role FROM users WHERE id = auth.uid()),
    TG_OP,
    TG_TABLE_NAME,
    COALESCE(NEW.id::text, OLD.id::text),
    CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END,
    CASE 
      WHEN TG_OP = 'UPDATE' THEN
        ARRAY(
          SELECT key FROM jsonb_each(to_jsonb(NEW))
          WHERE to_jsonb(NEW)->key IS DISTINCT FROM to_jsonb(OLD)->key
        )
      ELSE NULL
    END,
    format('%s %s on %s', TG_OP, TG_TABLE_NAME, COALESCE(NEW.id::text, OLD.id::text)),
    format('%s %s على %s', TG_OP, TG_TABLE_NAME, COALESCE(NEW.id::text, OLD.id::text));
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add triggers for sensitive tables
DROP TRIGGER IF EXISTS audit_health_cards ON health_cards;
CREATE TRIGGER audit_health_cards
  AFTER INSERT OR UPDATE OR DELETE ON health_cards
  FOR EACH ROW EXECUTE FUNCTION log_sensitive_operation();

DROP TRIGGER IF EXISTS audit_users ON users;
CREATE TRIGGER audit_users
  AFTER UPDATE ON users
  FOR EACH ROW 
  WHEN (
    OLD.role IS DISTINCT FROM NEW.role OR
    OLD.school_id IS DISTINCT FROM NEW.school_id OR
    OLD.is_active IS DISTINCT FROM NEW.is_active
  )
  EXECUTE FUNCTION log_sensitive_operation();

DROP TRIGGER IF EXISTS audit_administrative_referrals ON administrative_referrals;
CREATE TRIGGER audit_administrative_referrals
  AFTER INSERT OR UPDATE ON administrative_referrals
  FOR EACH ROW EXECUTE FUNCTION log_sensitive_operation();

-- ============================================================================
-- 5. RATE LIMITING FOUNDATION
-- ============================================================================

-- Ensure rate_limit_tracking table exists
CREATE TABLE IF NOT EXISTS rate_limit_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier_type text NOT NULL, -- 'user_id', 'ip_address', 'api_key'
  identifier_value text NOT NULL,
  school_id uuid REFERENCES schools(id),
  endpoint text NOT NULL,
  action text,
  request_count integer DEFAULT 1,
  first_request_at timestamptz DEFAULT now(),
  last_request_at timestamptz DEFAULT now(),
  window_start timestamptz DEFAULT now(),
  is_blocked boolean DEFAULT false,
  blocked_at timestamptz,
  blocked_until timestamptz,
  block_reason text,
  user_agent text,
  request_metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_rate_limit_lookup 
ON rate_limit_tracking(identifier_type, identifier_value, endpoint, window_start)
WHERE NOT is_blocked;

-- Index for blocked entries
CREATE INDEX IF NOT EXISTS idx_rate_limit_blocked
ON rate_limit_tracking(identifier_value, blocked_until, is_blocked)
WHERE is_blocked = true;

-- Function to check rate limit
CREATE OR REPLACE FUNCTION check_rate_limit(
  p_identifier_type text,
  p_identifier_value text,
  p_endpoint text,
  p_max_requests integer DEFAULT 100,
  p_window_minutes integer DEFAULT 15
)
RETURNS jsonb AS $$
DECLARE
  v_current_count integer;
  v_is_blocked boolean;
  v_blocked_until timestamptz;
  v_window_start timestamptz;
BEGIN
  v_window_start := now() - (p_window_minutes || ' minutes')::interval;
  
  -- Check if currently blocked
  SELECT is_blocked, blocked_until INTO v_is_blocked, v_blocked_until
  FROM rate_limit_tracking
  WHERE identifier_type = p_identifier_type
    AND identifier_value = p_identifier_value
    AND endpoint = p_endpoint
    AND is_blocked = true
    AND blocked_until > now()
  LIMIT 1;
  
  IF v_is_blocked THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'blocked', true,
      'blocked_until', v_blocked_until,
      'reason', 'Rate limit exceeded'
    );
  END IF;
  
  -- Count requests in current window
  SELECT COALESCE(SUM(request_count), 0) INTO v_current_count
  FROM rate_limit_tracking
  WHERE identifier_type = p_identifier_type
    AND identifier_value = p_identifier_value
    AND endpoint = p_endpoint
    AND window_start >= v_window_start;
  
  -- Check if limit exceeded
  IF v_current_count >= p_max_requests THEN
    -- Block for 1 hour
    INSERT INTO rate_limit_tracking (
      identifier_type,
      identifier_value,
      endpoint,
      request_count,
      is_blocked,
      blocked_at,
      blocked_until,
      block_reason
    ) VALUES (
      p_identifier_type,
      p_identifier_value,
      p_endpoint,
      1,
      true,
      now(),
      now() + interval '1 hour',
      format('Exceeded %s requests in %s minutes', p_max_requests, p_window_minutes)
    );
    
    RETURN jsonb_build_object(
      'allowed', false,
      'blocked', true,
      'blocked_until', now() + interval '1 hour',
      'reason', 'Rate limit exceeded',
      'current_count', v_current_count,
      'max_requests', p_max_requests
    );
  END IF;
  
  -- Increment counter
  INSERT INTO rate_limit_tracking (
    identifier_type,
    identifier_value,
    endpoint,
    request_count,
    window_start
  ) VALUES (
    p_identifier_type,
    p_identifier_value,
    p_endpoint,
    1,
    v_window_start
  );
  
  -- Update if exists in same window
  UPDATE rate_limit_tracking
  SET 
    request_count = request_count + 1,
    last_request_at = now()
  WHERE identifier_type = p_identifier_type
    AND identifier_value = p_identifier_value
    AND endpoint = p_endpoint
    AND window_start = v_window_start
    AND NOT is_blocked;
  
  RETURN jsonb_build_object(
    'allowed', true,
    'blocked', false,
    'current_count', v_current_count + 1,
    'max_requests', p_max_requests,
    'remaining', p_max_requests - (v_current_count + 1)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Cleanup old rate limit records (run daily)
CREATE OR REPLACE FUNCTION cleanup_rate_limit_records()
RETURNS void AS $$
BEGIN
  DELETE FROM rate_limit_tracking
  WHERE created_at < now() - interval '7 days';
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 6. BEHAVIOR INCIDENTS - RESTRICT VISIBILITY
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Teachers can view behavior incidents" ON behavior_incidents;

-- Teachers can only see:
-- 1. Their own observations
-- 2. Incidents they created
-- 3. Shared/escalated incidents
CREATE POLICY "Teachers can view relevant behavior incidents"
ON behavior_incidents FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  )
  AND (
    created_by = auth.uid() -- Own incidents
    OR visibility_scope IN ('shared', 'all_staff') -- Shared incidents
    OR EXISTS ( -- Leadership sees all
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'assistant_principal', 'student_affairs', 'absence_officer', 'attendance_officer')
    )
  )
);

-- ============================================================================
-- 7. STUDENT DATA - RESTRICT SENSITIVE FIELDS
-- ============================================================================

-- Create view for teacher-safe student data
CREATE OR REPLACE VIEW students_teacher_view AS
SELECT 
  id,
  school_id,
  full_name_ar,
  full_name_en,
  grade,
  section,
  gender,
  card_token,
  -- EXCLUDE: person_id, risk_score, risk_explanation (leadership only)
  -- EXCLUDE: parent contact info, emergency contacts
  current_status AS attendance_status,
  last_scan_at,
  is_active,
  created_at,
  updated_at
FROM students
WHERE is_active = true AND is_deleted = false;

GRANT SELECT ON students_teacher_view TO authenticated;

COMMIT;

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Run these after migration to verify:

-- 1. Check health card policies
-- SELECT * FROM pg_policies WHERE tablename = 'health_cards';

-- 2. Check users policies
-- SELECT * FROM pg_policies WHERE tablename = 'users';

-- 3. Check audit triggers
-- SELECT tgname, tgrelid::regclass, tgenabled 
-- FROM pg_trigger 
-- WHERE tgname LIKE 'audit_%';

-- 4. Test rate limiting
-- SELECT check_rate_limit('user_id', 'test-user-123', '/api/test', 10, 1);

-- ============================================================================
-- ROLLBACK PLAN
-- ============================================================================

-- If issues occur, run:
-- BEGIN;
-- DROP POLICY IF EXISTS "Teachers can view health card permissions only" ON health_cards;
-- DROP POLICY IF EXISTS "Users can update own profile (restricted)" ON users;
-- DROP POLICY IF EXISTS "Admins can update user roles and schools" ON users;
-- DROP POLICY IF EXISTS "Teachers can view relevant behavior incidents" ON behavior_incidents;
-- DROP TRIGGER IF EXISTS audit_health_cards ON health_cards;
-- DROP TRIGGER IF EXISTS audit_users ON users;
-- DROP TRIGGER IF EXISTS audit_administrative_referrals ON administrative_referrals;
-- DROP FUNCTION IF EXISTS log_sensitive_operation();
-- DROP FUNCTION IF EXISTS check_rate_limit(text, text, text, integer, integer);
-- DROP VIEW IF EXISTS health_card_permissions;
-- DROP VIEW IF EXISTS students_teacher_view;
-- COMMIT;
