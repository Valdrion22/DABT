-- Add honorable rating system and achievement certificates
-- Created: 2026-05-01

-- Add honorable flag to behavior_incidents
ALTER TABLE behavior_incidents
ADD COLUMN IF NOT EXISTS is_honorable BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS honorable_notes TEXT,
ADD COLUMN IF NOT EXISTS honorable_marked_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS honorable_marked_at TIMESTAMPTZ;

COMMENT ON COLUMN behavior_incidents.is_honorable IS 'Principal marks behavior as honorable (positive or negative)';
COMMENT ON COLUMN behavior_incidents.honorable_notes IS 'Principal notes for honorable rating';

-- Create achievement_certificates table
CREATE TABLE IF NOT EXISTS achievement_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  -- Certificate details
  certificate_type TEXT NOT NULL CHECK (certificate_type IN ('honorable_positive', 'honorable_negative', 'excellent_conduct', 'outstanding_student', 'custom')),
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description_en TEXT,
  description_ar TEXT,
  
  -- Based on behavior incidents
  based_on_incidents UUID[] DEFAULT '{}',
  incident_count INTEGER DEFAULT 0,
  positive_count INTEGER DEFAULT 0,
  negative_count INTEGER DEFAULT 0,
  
  -- Issuance
  issued_by UUID NOT NULL REFERENCES auth.users(id),
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  
  -- Guardian request
  requested_by_guardian BOOLEAN DEFAULT FALSE,
  guardian_name TEXT,
  guardian_phone TEXT,
  guardian_email TEXT,
  request_date TIMESTAMPTZ,
  
  -- Certificate metadata
  certificate_number TEXT UNIQUE,
  qr_code_data TEXT,
  pdf_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_achievement_certificates_school ON achievement_certificates(school_id);
CREATE INDEX IF NOT EXISTS idx_achievement_certificates_student ON achievement_certificates(student_id);
CREATE INDEX IF NOT EXISTS idx_achievement_certificates_type ON achievement_certificates(certificate_type);
CREATE INDEX IF NOT EXISTS idx_achievement_certificates_issued ON achievement_certificates(issued_at DESC);
CREATE INDEX IF NOT EXISTS idx_achievement_certificates_active ON achievement_certificates(is_active) WHERE is_active = TRUE;

-- RLS Policies
ALTER TABLE achievement_certificates ENABLE ROW LEVEL SECURITY;

-- Principal can manage all certificates in their school
CREATE POLICY achievement_certificates_principal_all ON achievement_certificates
  FOR ALL
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid() AND role = 'principal'
    )
  );

-- Teachers can view certificates in their school
CREATE POLICY achievement_certificates_teacher_view ON achievement_certificates
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid() AND role IN ('teacher', 'student_affairs')
    )
  );

-- Students can view their own certificates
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

-- Create exit_notifications table for prioritized principal notifications
CREATE TABLE IF NOT EXISTS exit_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  exit_request_id UUID NOT NULL REFERENCES exit_requests(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  -- Notification details
  notification_type TEXT NOT NULL CHECK (notification_type IN ('exit_created', 'exit_overdue', 'exit_returned', 'exit_cancelled')),
  priority TEXT NOT NULL CHECK (priority IN ('low', 'normal', 'high', 'urgent')) DEFAULT 'normal',
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  message_en TEXT,
  message_ar TEXT,
  
  -- Principal-specific
  is_principal_priority BOOLEAN DEFAULT FALSE,
  principal_notified BOOLEAN DEFAULT FALSE,
  principal_notified_at TIMESTAMPTZ,
  principal_read BOOLEAN DEFAULT FALSE,
  principal_read_at TIMESTAMPTZ,
  
  -- Metadata
  metadata JSONB DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_exit_notifications_school ON exit_notifications(school_id);
CREATE INDEX IF NOT EXISTS idx_exit_notifications_exit ON exit_notifications(exit_request_id);
CREATE INDEX IF NOT EXISTS idx_exit_notifications_student ON exit_notifications(student_id);
CREATE INDEX IF NOT EXISTS idx_exit_notifications_priority ON exit_notifications(is_principal_priority) WHERE is_principal_priority = TRUE;
CREATE INDEX IF NOT EXISTS idx_exit_notifications_unread ON exit_notifications(principal_read) WHERE principal_read = FALSE;
CREATE INDEX IF NOT EXISTS idx_exit_notifications_created ON exit_notifications(created_at DESC);

-- RLS Policies
ALTER TABLE exit_notifications ENABLE ROW LEVEL SECURITY;

-- Principal can view all notifications in their school
CREATE POLICY exit_notifications_principal_view ON exit_notifications
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid() AND role = 'principal'
    )
  );

-- Principal can update read status
CREATE POLICY exit_notifications_principal_update ON exit_notifications
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid() AND role = 'principal'
    )
  );

-- Teachers can view notifications for their exits
CREATE POLICY exit_notifications_teacher_view ON exit_notifications
  FOR SELECT
  USING (
    exit_request_id IN (
      SELECT id FROM exit_requests WHERE teacher_id = auth.uid()
    )
  );

-- Function to auto-generate certificate number
CREATE OR REPLACE FUNCTION generate_certificate_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.certificate_number IS NULL THEN
    NEW.certificate_number := 'CERT-' || 
      TO_CHAR(NEW.issued_at, 'YYYY') || '-' ||
      LPAD(NEW.student_id::TEXT, 6, '0') || '-' ||
      SUBSTRING(NEW.id::TEXT FROM 1 FOR 8);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER generate_certificate_number_trigger
  BEFORE INSERT ON achievement_certificates
  FOR EACH ROW
  EXECUTE FUNCTION generate_certificate_number();

-- Function to create exit notification
CREATE OR REPLACE FUNCTION create_exit_notification()
RETURNS TRIGGER AS $$
DECLARE
  v_priority TEXT;
  v_is_principal_priority BOOLEAN;
  v_title_en TEXT;
  v_title_ar TEXT;
  v_message_en TEXT;
  v_message_ar TEXT;
  v_student_name_en TEXT;
  v_student_name_ar TEXT;
BEGIN
  -- Get student name
  SELECT full_name_en, full_name_ar INTO v_student_name_en, v_student_name_ar
  FROM students WHERE id = NEW.student_id;
  
  -- Determine priority and notification details based on status
  IF NEW.status = 'overdue' THEN
    v_priority := 'urgent';
    v_is_principal_priority := TRUE;
    v_title_en := 'Student Overdue: ' || v_student_name_en;
    v_title_ar := 'طالب متأخر: ' || v_student_name_ar;
    v_message_en := 'Student has not returned from exit on time';
    v_message_ar := 'الطالب لم يعد من الخروج في الوقت المحدد';
  ELSIF NEW.status = 'approved' AND TG_OP = 'INSERT' THEN
    v_priority := 'normal';
    v_is_principal_priority := FALSE;
    v_title_en := 'Exit Approved: ' || v_student_name_en;
    v_title_ar := 'خروج معتمد: ' || v_student_name_ar;
    v_message_en := 'Student exit request has been approved';
    v_message_ar := 'تم اعتماد طلب خروج الطالب';
  ELSIF NEW.status = 'returned' THEN
    v_priority := 'low';
    v_is_principal_priority := FALSE;
    v_title_en := 'Student Returned: ' || v_student_name_en;
    v_title_ar := 'عاد الطالب: ' || v_student_name_ar;
    v_message_en := 'Student has returned from exit';
    v_message_ar := 'عاد الطالب من الخروج';
  ELSE
    RETURN NEW;
  END IF;
  
  -- Insert notification
  INSERT INTO exit_notifications (
    school_id,
    exit_request_id,
    student_id,
    notification_type,
    priority,
    title_en,
    title_ar,
    message_en,
    message_ar,
    is_principal_priority,
    metadata
  ) VALUES (
    NEW.school_id,
    NEW.id,
    NEW.student_id,
    CASE 
      WHEN NEW.status = 'overdue' THEN 'exit_overdue'
      WHEN NEW.status = 'returned' THEN 'exit_returned'
      WHEN NEW.status = 'approved' THEN 'exit_created'
      ELSE 'exit_created'
    END,
    v_priority,
    v_title_en,
    v_title_ar,
    v_message_en,
    v_message_ar,
    v_is_principal_priority,
    jsonb_build_object(
      'exit_id', NEW.id,
      'destination', NEW.destination_custom,
      'duration_minutes', NEW.duration_minutes,
      'overdue_level', NEW.overdue_level
    )
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for exit notifications
DROP TRIGGER IF EXISTS exit_notification_trigger ON exit_requests;
CREATE TRIGGER exit_notification_trigger
  AFTER INSERT OR UPDATE OF status ON exit_requests
  FOR EACH ROW
  WHEN (NEW.status IN ('approved', 'overdue', 'returned'))
  EXECUTE FUNCTION create_exit_notification();

-- Update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_achievement_certificates_updated_at
  BEFORE UPDATE ON achievement_certificates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exit_notifications_updated_at
  BEFORE UPDATE ON exit_notifications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions
GRANT SELECT, INSERT, UPDATE ON achievement_certificates TO authenticated;
GRANT SELECT, UPDATE ON exit_notifications TO authenticated;

COMMENT ON TABLE achievement_certificates IS 'Student achievement certificates based on honorable behavior ratings';
COMMENT ON TABLE exit_notifications IS 'Prioritized exit notifications for principal';
