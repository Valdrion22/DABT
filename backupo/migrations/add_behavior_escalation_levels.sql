-- Add Behavior Escalation Levels System
-- Part 3: Teacher Observation, Formal Alert, Administrative Referral

-- ============================================
-- 1. ADD NEW COLUMNS TO behavior_incidents
-- ============================================

-- Add escalation level
ALTER TABLE behavior_incidents 
ADD COLUMN IF NOT EXISTS escalation_level TEXT CHECK (escalation_level IN ('teacher_observation', 'formal_alert', 'administrative_referral'));

-- Add visibility scope
ALTER TABLE behavior_incidents 
ADD COLUMN IF NOT EXISTS visibility_scope TEXT CHECK (visibility_scope IN ('private_teacher', 'shared_school', 'admin_priority'));

-- Add requires_admin_decision flag
ALTER TABLE behavior_incidents 
ADD COLUMN IF NOT EXISTS requires_admin_decision BOOLEAN DEFAULT FALSE;

-- Add status field (separate from resolution_status)
ALTER TABLE behavior_incidents 
ADD COLUMN IF NOT EXISTS status TEXT CHECK (status IN ('open', 'resolved', 'dismissed'));

-- Set defaults for existing records
UPDATE behavior_incidents 
SET escalation_level = 'formal_alert',
    visibility_scope = 'shared_school',
    requires_admin_decision = FALSE,
    status = 'open'
WHERE escalation_level IS NULL;

-- ============================================
-- 2. CREATE administrative_referrals TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS administrative_referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  behavior_record_id UUID NOT NULL REFERENCES behavior_incidents(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_session_id INTEGER REFERENCES class_sessions(id) ON DELETE SET NULL,
  period_id INTEGER REFERENCES schedule_templates(id) ON DELETE SET NULL,
  
  -- Timing
  referred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expected_arrival_at TIMESTAMPTZ NOT NULL,
  arrived_at TIMESTAMPTZ,
  
  -- Arrival tracking
  arrival_status TEXT CHECK (arrival_status IN ('pending', 'on_time', 'late', 'overdue')) DEFAULT 'pending',
  delay_minutes INTEGER,
  
  -- Admin decision
  admin_decision TEXT,
  decided_by UUID REFERENCES users(id) ON DELETE SET NULL,
  decided_at TIMESTAMPTZ,
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_admin_referrals_school_id ON administrative_referrals(school_id);
CREATE INDEX IF NOT EXISTS idx_admin_referrals_student_id ON administrative_referrals(student_id);
CREATE INDEX IF NOT EXISTS idx_admin_referrals_teacher_id ON administrative_referrals(teacher_id);
CREATE INDEX IF NOT EXISTS idx_admin_referrals_behavior_record_id ON administrative_referrals(behavior_record_id);
CREATE INDEX IF NOT EXISTS idx_admin_referrals_arrival_status ON administrative_referrals(arrival_status);
CREATE INDEX IF NOT EXISTS idx_admin_referrals_referred_at ON administrative_referrals(referred_at DESC);

-- ============================================
-- 3. RLS POLICIES FOR administrative_referrals
-- ============================================

ALTER TABLE administrative_referrals ENABLE ROW LEVEL SECURITY;

-- Teachers can view referrals they created
CREATE POLICY "Teachers can view their referrals"
ON administrative_referrals
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = administrative_referrals.school_id
    AND users.is_active = true
  )
);

-- Teachers can create referrals
CREATE POLICY "Teachers can create referrals"
ON administrative_referrals
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = administrative_referrals.school_id
    AND users.role IN ('teacher', 'principal', 'admin')
    AND users.is_active = true
  )
);

-- Admin/Student Affairs can update referrals
CREATE POLICY "Admin can update referrals"
ON administrative_referrals
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = administrative_referrals.school_id
    AND users.role IN ('principal', 'student_affairs', 'admin')
    AND users.is_active = true
  )
);

-- ============================================
-- 4. UPDATE RLS FOR behavior_incidents
-- ============================================

-- Drop existing policies that might conflict
DROP POLICY IF EXISTS "Teachers can view private observations" ON behavior_incidents;

-- Teachers can view their own private observations
CREATE POLICY "Teachers can view private observations"
ON behavior_incidents
FOR SELECT
TO authenticated
USING (
  (visibility_scope = 'private_teacher' AND created_by = auth.uid())
  OR
  (visibility_scope IN ('shared_school', 'admin_priority') AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = behavior_incidents.school_id
    AND users.is_active = true
  ))
);

-- ============================================
-- 5. ENABLE REALTIME
-- ============================================

-- Add to realtime publication
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'administrative_referrals'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE administrative_referrals;
  END IF;
END $$;

-- ============================================
-- 6. GRANT PERMISSIONS
-- ============================================

GRANT SELECT, INSERT, UPDATE ON administrative_referrals TO authenticated;
GRANT SELECT, INSERT, UPDATE ON behavior_incidents TO authenticated;

-- ============================================
-- 7. COMMENTS
-- ============================================

COMMENT ON TABLE administrative_referrals IS 'Tracks administrative referrals with arrival timing and admin decisions';
COMMENT ON COLUMN behavior_incidents.escalation_level IS 'Level: teacher_observation (private), formal_alert (shared), administrative_referral (admin priority)';
COMMENT ON COLUMN behavior_incidents.visibility_scope IS 'Who can see: private_teacher, shared_school, admin_priority';
COMMENT ON COLUMN behavior_incidents.requires_admin_decision IS 'Whether this incident requires administrative decision';
COMMENT ON COLUMN administrative_referrals.expected_arrival_at IS 'When student should arrive at administration (default 3 minutes from referral)';
COMMENT ON COLUMN administrative_referrals.arrival_status IS 'pending, on_time, late, overdue';
