-- Attendance Audit Log Table - Clean Migration
-- Tracks all changes to attendance records for accountability

-- Drop existing table if it exists (to fix any schema issues)
DROP TABLE IF EXISTS attendance_audit_log CASCADE;

-- Create attendance_audit_log table with correct schema
-- NOTE: No FK to attendance_logs because it's a partitioned table with composite PK (id, scanned_at)
CREATE TABLE attendance_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attendance_record_id UUID NOT NULL, -- Reference only, no FK constraint
  student_id INTEGER NOT NULL,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  period_id UUID,
  period_number INTEGER,
  
  -- Status changes
  old_status TEXT NOT NULL,
  new_status TEXT NOT NULL,
  old_review_status TEXT,
  new_review_status TEXT,
  
  -- Change metadata
  changed_by_user_id UUID NOT NULL REFERENCES users(id),
  change_reason TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_audit_log_record ON attendance_audit_log(attendance_record_id);
CREATE INDEX idx_audit_log_student_date ON attendance_audit_log(student_id, date DESC);
CREATE INDEX idx_audit_log_school_date ON attendance_audit_log(school_id, date DESC);
CREATE INDEX idx_audit_log_changed_by ON attendance_audit_log(changed_by_user_id);

-- RLS Policies
ALTER TABLE attendance_audit_log ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view audit logs for their school
CREATE POLICY "Users can view audit logs for their school"
  ON attendance_audit_log
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

-- Policy: Authorized users can insert audit logs
CREATE POLICY "Authorized users can insert audit logs"
  ON attendance_audit_log
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
    AND changed_by_user_id = auth.uid()
  );

-- Comments
COMMENT ON TABLE attendance_audit_log IS 'Audit trail for all attendance record changes';
COMMENT ON COLUMN attendance_audit_log.old_status IS 'Previous attendance status before change';
COMMENT ON COLUMN attendance_audit_log.new_status IS 'New attendance status after change';
COMMENT ON COLUMN attendance_audit_log.change_reason IS 'Required reason for the status change';
COMMENT ON COLUMN attendance_audit_log.notes IS 'Optional additional notes about the change';

-- Ensure attendance_logs has required fields
DO $$$
BEGIN
  -- Add attendance_status if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_logs' AND column_name = 'attendance_status'
  ) THEN
    ALTER TABLE attendance_logs ADD COLUMN attendance_status TEXT;
    -- Copy existing status to attendance_status
    UPDATE attendance_logs SET attendance_status = status WHERE attendance_status IS NULL;
  END IF;
  
  -- Add review_status if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_logs' AND column_name = 'review_status'
  ) THEN
    ALTER TABLE attendance_logs ADD COLUMN review_status TEXT DEFAULT 'normal';
  END IF;
  
  -- Add context_type if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_logs' AND column_name = 'context_type'
  ) THEN
    ALTER TABLE attendance_logs ADD COLUMN context_type TEXT DEFAULT 'normal_attendance';
  END IF;
  
  -- Add context_ref_id if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_logs' AND column_name = 'context_ref_id'
  ) THEN
    ALTER TABLE attendance_logs ADD COLUMN context_ref_id UUID;
  END IF;
  
  -- Add original_status if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_logs' AND column_name = 'original_status'
  ) THEN
    ALTER TABLE attendance_logs ADD COLUMN original_status TEXT;
  END IF;
  
  -- Add edited_by_user_id if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_logs' AND column_name = 'edited_by_user_id'
  ) THEN
    ALTER TABLE attendance_logs ADD COLUMN edited_by_user_id UUID REFERENCES users(id);
  END IF;
  
  -- Add edited_at if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_logs' AND column_name = 'edited_at'
  ) THEN
    ALTER TABLE attendance_logs ADD COLUMN edited_at TIMESTAMPTZ;
  END IF;
  
  -- Add edit_reason if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_logs' AND column_name = 'edit_reason'
  ) THEN
    ALTER TABLE attendance_logs ADD COLUMN edit_reason TEXT;
  END IF;
  
  -- Add notes if not exists (for attendance_logs)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_logs' AND column_name = 'notes'
  ) THEN
    ALTER TABLE attendance_logs ADD COLUMN notes TEXT;
  END IF;
END $$;

-- Create teacher_pickups table if not exists (for teacher pickup tracking)
CREATE TABLE IF NOT EXISTS teacher_pickups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  picked_up_by UUID NOT NULL REFERENCES users(id),
  pickup_time TIMESTAMPTZ NOT NULL,
  return_time TIMESTAMPTZ,
  reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for teacher_pickups
CREATE INDEX IF NOT EXISTS idx_teacher_pickups_student ON teacher_pickups(student_id, pickup_time DESC);
CREATE INDEX IF NOT EXISTS idx_teacher_pickups_school ON teacher_pickups(school_id, pickup_time DESC);

-- RLS for teacher_pickups
ALTER TABLE teacher_pickups ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view pickups for their school" ON teacher_pickups;
DROP POLICY IF EXISTS "Authorized users can create pickups" ON teacher_pickups;

-- Create policies for teacher_pickups
CREATE POLICY "Users can view pickups for their school"
  ON teacher_pickups
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Authorized users can create pickups"
  ON teacher_pickups
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
    AND picked_up_by = auth.uid()
  );

COMMENT ON TABLE teacher_pickups IS 'Tracks when teachers pick up students from class';
