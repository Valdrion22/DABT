-- Add honorable rating system and achievement certificates
-- Created: 2026-05-01
-- Run this in Supabase SQL Editor

-- Step 1: Add honorable columns to behavior_incidents
ALTER TABLE behavior_incidents
ADD COLUMN IF NOT EXISTS is_honorable BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS honorable_notes TEXT,
ADD COLUMN IF NOT EXISTS honorable_marked_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS honorable_marked_at TIMESTAMPTZ;

-- Step 2: Create achievement_certificates table
CREATE TABLE IF NOT EXISTS achievement_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  certificate_type TEXT NOT NULL CHECK (certificate_type IN ('honorable_positive', 'honorable_negative', 'excellent_conduct', 'outstanding_student', 'custom')),
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description_en TEXT,
  description_ar TEXT,
  
  based_on_incidents UUID[] DEFAULT '{}',
  incident_count INTEGER DEFAULT 0,
  positive_count INTEGER DEFAULT 0,
  negative_count INTEGER DEFAULT 0,
  
  issued_by UUID NOT NULL REFERENCES auth.users(id),
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  
  requested_by_guardian BOOLEAN DEFAULT FALSE,
  guardian_name TEXT,
  guardian_phone TEXT,
  guardian_email TEXT,
  request_date TIMESTAMPTZ,
  
  certificate_number TEXT UNIQUE,
  qr_code_data TEXT,
  pdf_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Step 3: Create exit_notifications table
CREATE TABLE IF NOT EXISTS exit_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  exit_request_id UUID NOT NULL REFERENCES exit_requests(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  notification_type TEXT NOT NULL CHECK (notification_type IN ('exit_created', 'exit_overdue', 'exit_returned', 'exit_cancelled')),
  priority TEXT NOT NULL CHECK (priority IN ('low', 'normal', 'high', 'urgent')) DEFAULT 'normal',
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  message_en TEXT,
  message_ar TEXT,
  
  is_principal_priority BOOLEAN DEFAULT FALSE,
  principal_notified BOOLEAN DEFAULT FALSE,
  principal_notified_at TIMESTAMPTZ,
  principal_read BOOLEAN DEFAULT FALSE,
  principal_read_at TIMESTAMPTZ,
  
  metadata JSONB DEFAULT '{}',
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Step 4: Create indexes
CREATE INDEX IF NOT EXISTS idx_achievement_certificates_school ON achievement_certificates(school_id);
CREATE INDEX IF NOT EXISTS idx_achievement_certificates_student ON achievement_certificates(student_id);
CREATE INDEX IF NOT EXISTS idx_achievement_certificates_type ON achievement_certificates(certificate_type);
CREATE INDEX IF NOT EXISTS idx_achievement_certificates_issued ON achievement_certificates(issued_at DESC);
CREATE INDEX IF NOT EXISTS idx_achievement_certificates_active ON achievement_certificates(is_active) WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_exit_notifications_school ON exit_notifications(school_id);
CREATE INDEX IF NOT EXISTS idx_exit_notifications_exit ON exit_notifications(exit_request_id);
CREATE INDEX IF NOT EXISTS idx_exit_notifications_student ON exit_notifications(student_id);
CREATE INDEX IF NOT EXISTS idx_exit_notifications_priority ON exit_notifications(is_principal_priority) WHERE is_principal_priority = TRUE;
CREATE INDEX IF NOT EXISTS idx_exit_notifications_unread ON exit_notifications(principal_read) WHERE principal_read = FALSE;
CREATE INDEX IF NOT EXISTS idx_exit_notifications_created ON exit_notifications(created_at DESC);

-- Step 5: Enable RLS
ALTER TABLE achievement_certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE exit_notifications ENABLE ROW LEVEL SECURITY;

-- Step 6: RLS Policies for achievement_certificates
DROP POLICY IF EXISTS achievement_certificates_principal_all ON achievement_certificates;
CREATE POLICY achievement_certificates_principal_all ON achievement_certificates
  FOR ALL
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid() AND role = 'principal'
    )
  );

DROP POLICY IF EXISTS achievement_certificates_teacher_view ON achievement_certificates;
CREATE POLICY achievement_certificates_teacher_view ON achievement_certificates
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid() AND role IN ('teacher', 'student_affairs')
    )
  );

DROP POLICY IF EXISTS achievement_certificates_student_view ON achievement_certificates;
CREATE POLICY achievement_certificates_student_view ON achievement_certificates
  FOR SELECT
  USING (
    student_id IN (
      SELECT s.id FROM students s
      JOIN users u ON u.school_id = s.school_id
      WHERE u.id = auth.uid()
      AND s.id = student_id
    )
  );

-- Step 7: RLS Policies for exit_notifications
DROP POLICY IF EXISTS exit_notifications_principal_view ON exit_notifications;
CREATE POLICY exit_notifications_principal_view ON exit_notifications
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid() AND role = 'principal'
    )
  );

DROP POLICY IF EXISTS exit_notifications_principal_update ON exit_notifications;
CREATE POLICY exit_notifications_principal_update ON exit_notifications
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid() AND role = 'principal'
    )
  );

DROP POLICY IF EXISTS exit_notifications_teacher_view ON exit_notifications;
CREATE POLICY exit_notifications_teacher_view ON exit_notifications
  FOR SELECT
  USING (
    exit_request_id IN (
      SELECT id FROM exit_requests WHERE requested_by = auth.uid()
    )
  );

-- Step 8: Grant permissions
GRANT SELECT, INSERT, UPDATE ON achievement_certificates TO authenticated;
GRANT SELECT, UPDATE ON exit_notifications TO authenticated;

-- Done!
-- Note: Functions and triggers for auto-generation will be added in a separate migration
