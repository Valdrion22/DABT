-- ============================================
-- Comprehensive Health Permission Card System
-- ============================================
-- 
-- Creates permission-based health card system that automatically affects:
-- - Attendance (late/absence correction)
-- - Exits (duration, destinations, limits)
-- - Queue (position, sitting, late cancellation)
-- - Gates (early entry)
-- - Dismissal (early leave)
--
-- Date: 2026-04-30
-- ============================================

-- ============================================
-- 1. Create health_permission_cards table
-- ============================================

CREATE TABLE IF NOT EXISTS health_permission_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id integer NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  -- Card metadata
  card_type varchar(20) NOT NULL CHECK (card_type IN ('temporary', 'yearly', 'permanent')),
  template_key varchar(50),
  title varchar(200) NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked', 'pending')),
  
  -- Validity
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz,
  
  -- Issuance
  issued_by uuid NOT NULL REFERENCES users(id),
  issued_at timestamptz NOT NULL DEFAULT now(),
  reviewed_by uuid REFERENCES users(id),
  reviewed_at timestamptz,
  
  -- Visibility
  visibility_level varchar(20) NOT NULL DEFAULT 'teacher_visible' CHECK (visibility_level IN ('internal', 'teacher_visible', 'public')),
  internal_notes text,
  teacher_visible_note text,
  
  -- Permissions (JSONB array of permission configs)
  permissions jsonb NOT NULL DEFAULT '[]'::jsonb,
  
  -- Timestamps
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_health_permission_cards_student ON health_permission_cards(student_id, school_id);
CREATE INDEX idx_health_permission_cards_status ON health_permission_cards(status, valid_until) WHERE status = 'active';
CREATE INDEX idx_health_permission_cards_school ON health_permission_cards(school_id);
CREATE INDEX idx_health_permission_cards_template ON health_permission_cards(template_key) WHERE template_key IS NOT NULL;

-- Comments
COMMENT ON TABLE health_permission_cards IS 'Permission-based health cards that automatically affect attendance, exits, queue, gates';
COMMENT ON COLUMN health_permission_cards.card_type IS 'temporary (7 days), yearly (until June 30), permanent (no expiry)';
COMMENT ON COLUMN health_permission_cards.permissions IS 'JSONB array of permission configs: [{permission_key, config, is_active}]';
COMMENT ON COLUMN health_permission_cards.visibility_level IS 'internal (admin only), teacher_visible (practical info), public (full details)';
COMMENT ON COLUMN health_permission_cards.teacher_visible_note IS 'Practical note shown to teachers (no sensitive medical details)';

-- ============================================
-- 2. Create health_card_audit_logs table
-- ============================================

CREATE TABLE IF NOT EXISTS health_card_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  card_id uuid NOT NULL REFERENCES health_permission_cards(id) ON DELETE CASCADE,
  student_id integer NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  -- Action
  action varchar(50) NOT NULL CHECK (action IN ('created', 'updated', 'revoked', 'expired', 'permission_added', 'permission_removed')),
  old_value jsonb,
  new_value jsonb,
  
  -- Who and why
  changed_by uuid NOT NULL REFERENCES users(id),
  reason text,
  
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_health_card_audit_logs_card ON health_card_audit_logs(card_id);
CREATE INDEX idx_health_card_audit_logs_student ON health_card_audit_logs(student_id, school_id);
CREATE INDEX idx_health_card_audit_logs_action ON health_card_audit_logs(action, created_at);

COMMENT ON TABLE health_card_audit_logs IS 'Audit trail for all health card changes';

-- ============================================
-- 3. Create attendance_correction_flags table
-- ============================================

CREATE TABLE IF NOT EXISTS attendance_correction_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id integer NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  date date NOT NULL,
  period_id uuid REFERENCES schedule_templates(id),
  
  -- Source
  source varchar(50) NOT NULL CHECK (source IN ('health_card', 'queue_presence', 'early_entry', 'early_dismissal')),
  
  -- Status
  original_status varchar(20) NOT NULL CHECK (original_status IN ('late', 'absent')),
  suggested_status varchar(20) NOT NULL CHECK (suggested_status IN ('present', 'excused')),
  
  -- Correction action
  correction_action varchar(20) NOT NULL CHECK (correction_action IN ('auto_applied', 'needs_review', 'rejected')),
  reason text NOT NULL,
  
  -- Review
  reviewed_by uuid REFERENCES users(id),
  reviewed_at timestamptz,
  
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_attendance_correction_flags_student ON attendance_correction_flags(student_id, date);
CREATE INDEX idx_attendance_correction_flags_action ON attendance_correction_flags(correction_action) WHERE correction_action = 'needs_review';
CREATE INDEX idx_attendance_correction_flags_school ON attendance_correction_flags(school_id, date);

COMMENT ON TABLE attendance_correction_flags IS 'Flags for attendance corrections triggered by health card permissions';
COMMENT ON COLUMN attendance_correction_flags.source IS 'What triggered the correction: health_card, queue_presence, early_entry, early_dismissal';
COMMENT ON COLUMN attendance_correction_flags.correction_action IS 'auto_applied (done), needs_review (pending), rejected (denied)';

-- ============================================
-- 4. RLS Policies
-- ============================================

-- Enable RLS
ALTER TABLE health_permission_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_card_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_correction_flags ENABLE ROW LEVEL SECURITY;

-- health_permission_cards policies
CREATE POLICY health_permission_cards_select ON health_permission_cards
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY health_permission_cards_insert ON health_permission_cards
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'student_affairs', 'admin')
    )
  );

CREATE POLICY health_permission_cards_update ON health_permission_cards
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'student_affairs', 'admin')
    )
  );

-- health_card_audit_logs policies
CREATE POLICY health_card_audit_logs_select ON health_card_audit_logs
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY health_card_audit_logs_insert ON health_card_audit_logs
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

-- attendance_correction_flags policies
CREATE POLICY attendance_correction_flags_select ON attendance_correction_flags
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY attendance_correction_flags_insert ON attendance_correction_flags
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY attendance_correction_flags_update ON attendance_correction_flags
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'absence_officer', 'admin')
    )
  );

-- ============================================
-- 5. Helper Functions
-- ============================================

-- Get active health permissions for student
CREATE OR REPLACE FUNCTION get_student_active_health_permissions(
  p_student_id integer,
  p_school_id uuid
)
RETURNS TABLE (
  card_id uuid,
  card_type varchar(20),
  title varchar(200),
  permissions jsonb,
  valid_until timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    id as card_id,
    health_permission_cards.card_type,
    health_permission_cards.title,
    health_permission_cards.permissions,
    health_permission_cards.valid_until
  FROM health_permission_cards
  WHERE student_id = p_student_id
    AND school_id = p_school_id
    AND status = 'active'
    AND (valid_until IS NULL OR valid_until > now())
  ORDER BY created_at DESC;
END;
$$ LANGUAGE plpgsql STABLE;

-- Check if student has specific permission
CREATE OR REPLACE FUNCTION student_has_health_permission(
  p_student_id integer,
  p_school_id uuid,
  p_permission_key varchar(50)
)
RETURNS boolean AS $$
DECLARE
  v_has_permission boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM health_permission_cards,
         jsonb_array_elements(permissions) AS perm
    WHERE student_id = p_student_id
      AND school_id = p_school_id
      AND status = 'active'
      AND (valid_until IS NULL OR valid_until > now())
      AND perm->>'permission_key' = p_permission_key
      AND (perm->>'is_active')::boolean = true
  ) INTO v_has_permission;
  
  RETURN COALESCE(v_has_permission, false);
END;
$$ LANGUAGE plpgsql STABLE;

-- Get minimum exit duration for student
CREATE OR REPLACE FUNCTION get_student_minimum_exit_duration(
  p_student_id integer,
  p_school_id uuid,
  p_destination varchar(100)
)
RETURNS integer AS $$
DECLARE
  v_min_duration integer := 5; -- default
  v_card_min integer;
BEGIN
  -- Get bathroom permission config
  SELECT 
    COALESCE(
      MAX((perm->'config'->>'minimum_exit_minutes')::integer),
      5
    )
  INTO v_card_min
  FROM health_permission_cards,
       jsonb_array_elements(permissions) AS perm
  WHERE student_id = p_student_id
    AND school_id = p_school_id
    AND status = 'active'
    AND (valid_until IS NULL OR valid_until > now())
    AND perm->>'permission_key' = 'bathroom_permission'
    AND (perm->>'is_active')::boolean = true
    AND perm->'config'->'allowed_destinations' @> to_jsonb(ARRAY[p_destination]);
  
  RETURN COALESCE(v_card_min, v_min_duration);
END;
$$ LANGUAGE plpgsql STABLE;

-- Create attendance correction flag
CREATE OR REPLACE FUNCTION create_attendance_correction_flag(
  p_student_id integer,
  p_school_id uuid,
  p_date date,
  p_period_id uuid,
  p_source varchar(50),
  p_original_status varchar(20),
  p_suggested_status varchar(20),
  p_correction_action varchar(20),
  p_reason text
)
RETURNS uuid AS $$
DECLARE
  v_flag_id uuid;
BEGIN
  INSERT INTO attendance_correction_flags (
    school_id,
    student_id,
    date,
    period_id,
    source,
    original_status,
    suggested_status,
    correction_action,
    reason
  ) VALUES (
    p_school_id,
    p_student_id,
    p_date,
    p_period_id,
    p_source,
    p_original_status,
    p_suggested_status,
    p_correction_action,
    p_reason
  )
  RETURNING id INTO v_flag_id;
  
  RETURN v_flag_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 6. Migrate existing health_cards data (if exists)
-- ============================================

DO $$
BEGIN
  -- Check if old health_cards table exists
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'health_cards') THEN
    
    -- Migrate existing health cards to new permission system
    INSERT INTO health_permission_cards (
      school_id,
      student_id,
      card_type,
      title,
      status,
      valid_from,
      valid_until,
      issued_by,
      issued_at,
      visibility_level,
      internal_notes,
      teacher_visible_note,
      permissions
    )
    SELECT 
      school_id,
      student_id,
      'permanent' as card_type, -- assume permanent for existing cards
      COALESCE(condition_type, 'Health Permission') as title,
      CASE 
        WHEN is_active = true AND (expires_at IS NULL OR expires_at > now()) THEN 'active'
        ELSE 'expired'
      END as status,
      COALESCE(issued_at, created_at) as valid_from,
      expires_at as valid_until,
      COALESCE(issued_by, (SELECT id FROM users WHERE role = 'principal' LIMIT 1)) as issued_by,
      COALESCE(issued_at, created_at) as issued_at,
      'teacher_visible' as visibility_level,
      notes as internal_notes,
      'Health permission active' as teacher_visible_note,
      -- Build permissions array from old columns
      jsonb_build_array(
        jsonb_build_object(
          'permission_key', 'bathroom_permission',
          'config', jsonb_build_object(
            'allowed_destinations', ARRAY['bathroom', 'restroom', 'clinic'],
            'minimum_exit_minutes', COALESCE(min_exit_duration_minutes, 5),
            'default_exit_minutes', COALESCE(min_exit_duration_minutes, 5),
            'teacher_can_extend', true,
            'teacher_can_reduce_below_minimum', false,
            'warning_delay_minutes', COALESCE(min_exit_duration_minutes, 5),
            'requires_scan_return', COALESCE(requires_scan_return, true)
          ),
          'is_active', true
        )
      ) as permissions
    FROM health_cards
    WHERE NOT EXISTS (
      SELECT 1 FROM health_permission_cards 
      WHERE health_permission_cards.student_id = health_cards.student_id
    );
    
    RAISE NOTICE 'Migrated existing health_cards to health_permission_cards';
  END IF;
END $$;

-- ============================================
-- 7. Verification
-- ============================================

DO $$
BEGIN
  RAISE NOTICE 'Health Permission Card System installed successfully';
  RAISE NOTICE 'Tables created: health_permission_cards, health_card_audit_logs, attendance_correction_flags';
  RAISE NOTICE 'Functions created: get_student_active_health_permissions, student_has_health_permission, get_student_minimum_exit_duration, create_attendance_correction_flag';
  RAISE NOTICE 'RLS policies enabled for all tables';
END $$;

-- Example usage:
-- SELECT * FROM get_student_active_health_permissions(123, 'school-uuid');
-- SELECT student_has_health_permission(123, 'school-uuid', 'early_dismissal');
-- SELECT get_student_minimum_exit_duration(123, 'school-uuid', 'bathroom');
