-- Student Affairs Referral System
-- Teachers can send students to Student Affairs with tracking

CREATE TABLE IF NOT EXISTS student_affairs_referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  referred_by_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  received_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  reason TEXT NOT NULL CHECK (reason IN ('no_permission', 'overdue_exit', 'behavior_issue', 'health_concern', 'other')),
  reason_details TEXT,
  location TEXT,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  
  status TEXT NOT NULL DEFAULT 'pending_arrival' CHECK (status IN ('pending_arrival', 'arrived', 'in_progress', 'resolved', 'cancelled')),
  
  referred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expected_arrival_at TIMESTAMPTZ NOT NULL,
  arrived_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  
  delay_minutes INTEGER DEFAULT 0,
  resolution_notes TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_student_affairs_referrals_school ON student_affairs_referrals(school_id);
CREATE INDEX idx_student_affairs_referrals_student ON student_affairs_referrals(student_id);
CREATE INDEX idx_student_affairs_referrals_status ON student_affairs_referrals(status);
CREATE INDEX idx_student_affairs_referrals_referred_at ON student_affairs_referrals(referred_at DESC);
CREATE INDEX idx_student_affairs_referrals_priority ON student_affairs_referrals(priority);

-- RLS Policies
ALTER TABLE student_affairs_referrals ENABLE ROW LEVEL SECURITY;

-- Teachers can create referrals for their school
CREATE POLICY "Teachers can create referrals"
  ON student_affairs_referrals
  FOR INSERT
  TO authenticated
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

-- Teachers can view their own referrals
CREATE POLICY "Teachers can view own referrals"
  ON student_affairs_referrals
  FOR SELECT
  TO authenticated
  USING (
    referred_by_user_id = auth.uid()
    OR school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('student_affairs', 'principal', 'vice_principal')
    )
  );

-- Student Affairs can update referrals
CREATE POLICY "Student Affairs can update referrals"
  ON student_affairs_referrals
  FOR UPDATE
  TO authenticated
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('student_affairs', 'principal', 'vice_principal')
    )
  );

-- Comments
COMMENT ON TABLE student_affairs_referrals IS 'Teacher referrals to Student Affairs with arrival tracking';
COMMENT ON COLUMN student_affairs_referrals.reason IS 'Why student was referred: no_permission, overdue_exit, behavior_issue, health_concern, other';
COMMENT ON COLUMN student_affairs_referrals.priority IS 'Urgency level: low, medium, high, urgent';
COMMENT ON COLUMN student_affairs_referrals.status IS 'Current status: pending_arrival, arrived, in_progress, resolved, cancelled';
COMMENT ON COLUMN student_affairs_referrals.delay_minutes IS 'Minutes late from expected arrival';
