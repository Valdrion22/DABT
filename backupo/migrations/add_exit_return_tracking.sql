-- Add return tracking and health card features to exit system
-- Part 1: Add new columns to exit_requests

-- Add return verification fields
ALTER TABLE exit_requests 
ADD COLUMN IF NOT EXISTS return_verified_by uuid REFERENCES users(id),
ADD COLUMN IF NOT EXISTS return_verification_method varchar(20) CHECK (return_verification_method IN ('qr_scan', 'manual_button', 'auto')),
ADD COLUMN IF NOT EXISTS requires_scan_return boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS overdue_notification_sent_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS overdue_level varchar(20) CHECK (overdue_level IN ('none', 'yellow', 'orange', 'red'));

-- Add health card reference
ALTER TABLE students
ADD COLUMN IF NOT EXISTS health_card_id uuid,
ADD COLUMN IF NOT EXISTS has_special_permissions boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS special_permission_notes text;

-- Create health_cards table
CREATE TABLE IF NOT EXISTS health_cards (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id integer NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  school_id uuid NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Medical conditions
  condition_type varchar(50) NOT NULL, -- 'diabetes', 'asthma', 'stomach_issues', 'other'
  condition_details text,
  
  -- Special permissions
  allow_early_dismissal boolean DEFAULT false,
  allow_assembly_entry boolean DEFAULT false,
  allow_recess_entry boolean DEFAULT false,
  extra_time_minutes integer DEFAULT 0,
  
  -- Exit-specific rules
  min_exit_duration_minutes integer, -- Cannot be shortened below this
  max_exits_per_day integer,
  requires_scan_return boolean DEFAULT true, -- Override default scan requirement
  
  -- Metadata
  issued_by uuid REFERENCES users(id),
  issued_at timestamp with time zone DEFAULT now(),
  expires_at timestamp with time zone,
  is_active boolean DEFAULT true,
  notes text,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  
  UNIQUE(student_id, condition_type)
);

-- Create exit_cards table (for project work, special assignments)
CREATE TABLE IF NOT EXISTS exit_cards (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id integer NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  school_id uuid NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Card type
  card_type varchar(50) NOT NULL, -- 'project', 'library_assistant', 'office_helper', 'other'
  title varchar(200) NOT NULL, -- e.g., "Science Fair Project", "Library Assistant"
  description text,
  
  -- Permissions
  allowed_times varchar(100), -- e.g., "Period 1-3", "Morning only", "Anytime"
  allowed_days varchar(100), -- e.g., "Monday, Wednesday", "Weekdays", "All days"
  requires_teacher_approval boolean DEFAULT false,
  
  -- Project details (if applicable)
  project_name varchar(200),
  supervisor_id uuid REFERENCES users(id), -- Teacher supervisor (optional)
  supervisor_name varchar(200), -- External supervisor if no teacher
  participating_students integer[], -- Array of student IDs in project
  
  -- Validity
  valid_from timestamp with time zone DEFAULT now(),
  valid_until timestamp with time zone,
  is_active boolean DEFAULT true,
  
  -- Metadata
  issued_by uuid REFERENCES users(id),
  issued_at timestamp with time zone DEFAULT now(),
  notes text,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create index for fast lookups
CREATE INDEX IF NOT EXISTS idx_health_cards_student ON health_cards(student_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_health_cards_school ON health_cards(school_id);
CREATE INDEX IF NOT EXISTS idx_exit_cards_student ON exit_cards(student_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_exit_cards_school ON exit_cards(school_id);
CREATE INDEX IF NOT EXISTS idx_exit_requests_overdue ON exit_requests(status, expected_return_at) WHERE status = 'approved';

-- Add RLS policies for health_cards
ALTER TABLE health_cards ENABLE ROW LEVEL SECURITY;

-- Teachers can view health cards for their school
CREATE POLICY health_cards_select_policy ON health_cards
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

-- Only principals and admins can insert/update health cards
CREATE POLICY health_cards_insert_policy ON health_cards
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'admin')
    )
  );

CREATE POLICY health_cards_update_policy ON health_cards
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'admin')
    )
  );

-- Add RLS policies for exit_cards
ALTER TABLE exit_cards ENABLE ROW LEVEL SECURITY;

-- Teachers can view exit cards for their school
CREATE POLICY exit_cards_select_policy ON exit_cards
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

-- Only principals and admins can insert/update exit cards
CREATE POLICY exit_cards_insert_policy ON exit_cards
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'admin')
    )
  );

CREATE POLICY exit_cards_update_policy ON exit_cards
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'admin')
    )
  );

-- Function to check if exit is overdue and calculate level
CREATE OR REPLACE FUNCTION calculate_overdue_level(
  p_expected_return_at timestamp with time zone,
  p_status exit_status
)
RETURNS varchar(20)
LANGUAGE plpgsql
AS $$
DECLARE
  v_minutes_overdue integer;
BEGIN
  -- Only calculate for approved exits
  IF p_status != 'approved' THEN
    RETURN 'none';
  END IF;
  
  -- Calculate minutes overdue
  v_minutes_overdue := EXTRACT(EPOCH FROM (now() - p_expected_return_at)) / 60;
  
  IF v_minutes_overdue < 5 THEN
    RETURN 'none';
  ELSIF v_minutes_overdue < 10 THEN
    RETURN 'yellow';  -- 5-10 minutes late
  ELSIF v_minutes_overdue < 15 THEN
    RETURN 'orange';  -- 10-15 minutes late
  ELSE
    RETURN 'red';     -- 15+ minutes late
  END IF;
END;
$$;

-- Function to auto-update overdue status
CREATE OR REPLACE FUNCTION update_exit_overdue_status()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE exit_requests
  SET 
    status = 'overdue',
    overdue_level = calculate_overdue_level(expected_return_at, status)
  WHERE 
    status = 'approved'
    AND expected_return_at < now()
    AND expected_return_at IS NOT NULL;
END;
$$;

-- Add comment explaining the system
COMMENT ON COLUMN exit_requests.requires_scan_return IS 'If true, student MUST scan QR on return. If false, manual button allowed without random checks.';
COMMENT ON COLUMN exit_requests.return_verification_method IS 'How the return was verified: qr_scan (preferred), manual_button (random check), or auto (system)';
COMMENT ON COLUMN exit_requests.overdue_level IS 'Escalation level: none, yellow (+5min), orange (+10min), red (+15min)';
COMMENT ON TABLE health_cards IS 'Medical conditions and special permissions for students (diabetes, stomach issues, etc.)';
COMMENT ON TABLE exit_cards IS 'Special exit permissions for students working on projects, library assistants, office helpers, etc. Allows exits during specific times without standard approval.';
