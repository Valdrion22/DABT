-- Exit System Part 2: Add missing columns to exit_requests
-- Based on add_exit_return_tracking.sql but ensuring all columns exist

-- Add columns if not exist (safe to run multiple times)
ALTER TABLE exit_requests 
ADD COLUMN IF NOT EXISTS requested_by uuid REFERENCES users(id),
ADD COLUMN IF NOT EXISTS approved_by uuid REFERENCES users(id),
ADD COLUMN IF NOT EXISTS returned_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS actual_duration_minutes integer,
ADD COLUMN IF NOT EXISTS expected_duration_minutes integer,
ADD COLUMN IF NOT EXISTS return_verified_by uuid REFERENCES users(id),
ADD COLUMN IF NOT EXISTS return_verification_method varchar(20) CHECK (return_verification_method IN ('qr_scan', 'manual_button', 'auto')),
ADD COLUMN IF NOT EXISTS requires_scan_return boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS overdue_notification_sent_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS overdue_level varchar(20) CHECK (overdue_level IN ('none', 'yellow', 'orange', 'red')) DEFAULT 'none',
ADD COLUMN IF NOT EXISTS reason text;

-- Add handover tracking columns
ALTER TABLE exit_requests
ADD COLUMN IF NOT EXISTS exit_responsibility_status varchar(50) DEFAULT 'original_teacher' CHECK (exit_responsibility_status IN ('original_teacher', 'handed_over', 'admin_follow_up', 'returned')),
ADD COLUMN IF NOT EXISTS original_teacher_id uuid REFERENCES users(id),
ADD COLUMN IF NOT EXISTS original_period_id uuid,
ADD COLUMN IF NOT EXISTS current_responsible_teacher_id uuid REFERENCES users(id),
ADD COLUMN IF NOT EXISTS handover_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS handover_reason text;

-- Ensure health_cards table exists (from add_exit_return_tracking.sql)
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
  updated_at timestamp with time zone DEFAULT now()
);

-- Create unique partial index for active health cards
CREATE UNIQUE INDEX IF NOT EXISTS idx_health_cards_student_condition_active 
  ON health_cards(student_id, condition_type) 
  WHERE is_active = true;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_exit_requests_requested_by ON exit_requests(requested_by);
CREATE INDEX IF NOT EXISTS idx_exit_requests_approved_by ON exit_requests(approved_by);
CREATE INDEX IF NOT EXISTS idx_exit_requests_status_school ON exit_requests(school_id, status);
CREATE INDEX IF NOT EXISTS idx_exit_requests_overdue ON exit_requests(status, expected_return_at) WHERE status IN ('approved', 'overdue');
CREATE INDEX IF NOT EXISTS idx_health_cards_student_active ON health_cards(student_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_health_cards_school ON health_cards(school_id);

-- Add RLS policies for health_cards if not exist
ALTER TABLE health_cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS health_cards_select_policy ON health_cards;
CREATE POLICY health_cards_select_policy ON health_cards
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

DROP POLICY IF EXISTS health_cards_insert_policy ON health_cards;
CREATE POLICY health_cards_insert_policy ON health_cards
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'admin')
    )
  );

DROP POLICY IF EXISTS health_cards_update_policy ON health_cards;
CREATE POLICY health_cards_update_policy ON health_cards
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'admin')
    )
  );

-- Add comments
COMMENT ON COLUMN exit_requests.requested_by IS 'User ID of teacher who created the exit request';
COMMENT ON COLUMN exit_requests.approved_by IS 'User ID of teacher/admin who approved the exit';
COMMENT ON COLUMN exit_requests.requires_scan_return IS 'If true, student MUST scan QR on return. If false, manual button allowed without random checks.';
COMMENT ON COLUMN exit_requests.return_verification_method IS 'How the return was verified: qr_scan (preferred), manual_button (random check), or auto (system)';
COMMENT ON COLUMN exit_requests.overdue_level IS 'Escalation level: none, yellow (+5min), orange (+10min), red (+15min)';
COMMENT ON COLUMN exit_requests.exit_responsibility_status IS 'Tracks handover when period ends while student is out';
COMMENT ON COLUMN exit_requests.handover_at IS 'When responsibility was handed over (e.g., period ended)';
COMMENT ON TABLE health_cards IS 'Medical conditions and special permissions for students (diabetes, stomach issues, etc.)';

-- Verify columns exist
DO $$
BEGIN
  RAISE NOTICE 'Exit system Part 2 columns added successfully';
  RAISE NOTICE 'Run: npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/lib/supabase/types.ts';
END $$;
