-- Add notification system for student affairs
-- Trigger when level 3 behavior or exit to student affairs office

-- 1. Add student_affairs_notifications table
CREATE TABLE IF NOT EXISTS student_affairs_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('behavior_level_3', 'exit_to_office')),
  related_entity_type TEXT NOT NULL CHECK (related_entity_type IN ('behavior_incident', 'exit_request')),
  related_entity_id UUID NOT NULL,
  title TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  message TEXT NOT NULL,
  message_ar TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  is_resolved BOOLEAN NOT NULL DEFAULT FALSE,
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES users(id),
  resolution_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Add indexes
CREATE INDEX IF NOT EXISTS idx_sa_notifications_school ON student_affairs_notifications(school_id);
CREATE INDEX IF NOT EXISTS idx_sa_notifications_student ON student_affairs_notifications(student_id);
CREATE INDEX IF NOT EXISTS idx_sa_notifications_type ON student_affairs_notifications(notification_type);
CREATE INDEX IF NOT EXISTS idx_sa_notifications_unread ON student_affairs_notifications(school_id, is_read) WHERE is_read = FALSE;
CREATE INDEX IF NOT EXISTS idx_sa_notifications_created ON student_affairs_notifications(created_at DESC);

-- 3. Enable RLS
ALTER TABLE student_affairs_notifications ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies
-- Student affairs can view all notifications for their school
CREATE POLICY "student_affairs_view_notifications"
  ON student_affairs_notifications
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid() AND role = 'student_affairs'
    )
  );

-- Student affairs can update notifications (mark as read/resolved)
CREATE POLICY "student_affairs_update_notifications"
  ON student_affairs_notifications
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid() AND role = 'student_affairs'
    )
  );

-- System can insert notifications
CREATE POLICY "system_insert_notifications"
  ON student_affairs_notifications
  FOR INSERT
  WITH CHECK (TRUE);

-- 5. Function to create notification for level 3 behavior
CREATE OR REPLACE FUNCTION notify_student_affairs_behavior()
RETURNS TRIGGER AS $$
BEGIN
  -- Only trigger for level_3 severity
  IF NEW.severity_level = 'level_3' THEN
    INSERT INTO student_affairs_notifications (
      school_id,
      student_id,
      notification_type,
      related_entity_type,
      related_entity_id,
      title,
      title_ar,
      message,
      message_ar,
      severity
    )
    SELECT
      NEW.school_id,
      NEW.student_id,
      'behavior_level_3',
      'behavior_incident',
      NEW.id,
      'Level 3 Behavior Incident - Student Coming to Office',
      'حادثة سلوك مستوى 3 - طالب قادم للمكتب',
      'Student ' || COALESCE(s.full_name_en, 'Unknown') || ' has a Level 3 behavior incident and is being sent to the student affairs office.',
      'الطالب ' || COALESCE(s.full_name_ar, 'غير معروف') || ' لديه حادثة سلوك مستوى 3 ويتم إرساله إلى مكتب شؤون الطلاب.',
      'high'
    FROM students s
    WHERE s.id = NEW.student_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Function to create notification for exit to student affairs
CREATE OR REPLACE FUNCTION notify_student_affairs_exit()
RETURNS TRIGGER AS $$
BEGIN
  -- Only trigger when destination is 'office' or 'student_affairs'
  IF NEW.destination_id IN ('office', 'student_affairs') AND NEW.status = 'approved' THEN
    INSERT INTO student_affairs_notifications (
      school_id,
      student_id,
      notification_type,
      related_entity_type,
      related_entity_id,
      title,
      title_ar,
      message,
      message_ar,
      severity
    )
    SELECT
      NEW.school_id,
      NEW.student_id,
      'exit_to_office',
      'exit_request',
      NEW.id,
      'Student Coming to Office',
      'طالب قادم للمكتب',
      'Student ' || COALESCE(s.full_name_en, 'Unknown') || ' is on their way to the student affairs office.',
      'الطالب ' || COALESCE(s.full_name_ar, 'غير معروف') || ' في طريقه إلى مكتب شؤون الطلاب.',
      'medium'
    FROM students s
    WHERE s.id = NEW.student_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Create triggers
DROP TRIGGER IF EXISTS trigger_notify_student_affairs_behavior ON behavior_incidents;
CREATE TRIGGER trigger_notify_student_affairs_behavior
  AFTER INSERT ON behavior_incidents
  FOR EACH ROW
  EXECUTE FUNCTION notify_student_affairs_behavior();

DROP TRIGGER IF EXISTS trigger_notify_student_affairs_exit ON exit_requests;
CREATE TRIGGER trigger_notify_student_affairs_exit
  AFTER INSERT OR UPDATE OF status ON exit_requests
  FOR EACH ROW
  EXECUTE FUNCTION notify_student_affairs_exit();

-- 8. Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE student_affairs_notifications;

COMMENT ON TABLE student_affairs_notifications IS 'Notifications for student affairs when students have level 3 behavior or exit to office';
