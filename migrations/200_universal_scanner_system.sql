-- ============================================================================
-- UNIVERSAL SCANNER SYSTEM MIGRATION
-- Ensures all required tables, functions, and indexes exist for scanner system
-- ============================================================================

-- Create increment function for session counts if not exists
CREATE OR REPLACE FUNCTION increment_session_present_count(p_session_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE scan_sessions
  SET 
    present_count = present_count + 1,
    unique_students = (
      SELECT COUNT(DISTINCT student_id)
      FROM attendance_logs
      WHERE session_id = p_session_id
    ),
    updated_at = NOW()
  WHERE id = p_session_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Ensure card_token is indexed for fast QR lookups
CREATE INDEX IF NOT EXISTS idx_students_card_token ON students(card_token) WHERE card_token IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_students_uuid ON students(uuid);
CREATE INDEX IF NOT EXISTS idx_students_student_id_number ON students(student_id_number) WHERE student_id_number IS NOT NULL;

-- Ensure student_cards is indexed
CREATE INDEX IF NOT EXISTS idx_student_cards_status ON student_cards(status) WHERE status = 'active';

-- Ensure attendance_logs has proper indexes
CREATE INDEX IF NOT EXISTS idx_attendance_logs_session_student ON attendance_logs(session_id, student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_logs_scanned_at ON attendance_logs(scanned_at DESC);

-- Ensure scan_sessions has proper indexes
CREATE INDEX IF NOT EXISTS idx_scan_sessions_teacher_date ON scan_sessions(teacher_id, session_date DESC);
CREATE INDEX IF NOT EXISTS idx_scan_sessions_status ON scan_sessions(status) WHERE status = 'active';

-- Ensure exit_requests has proper indexes for hallway checker
CREATE INDEX IF NOT EXISTS idx_exit_requests_student_status ON exit_requests(student_id, status) 
  WHERE status IN ('pending', 'approved', 'overdue');
CREATE INDEX IF NOT EXISTS idx_exit_requests_expected_return ON exit_requests(expected_return_at) 
  WHERE status IN ('approved', 'overdue');

-- Ensure health_cards has proper indexes
CREATE INDEX IF NOT EXISTS idx_health_cards_student_active ON health_cards(student_id, is_active) 
  WHERE is_active = true AND deleted_at IS NULL;

-- Ensure behavior_incidents has proper indexes
CREATE INDEX IF NOT EXISTS idx_behavior_incidents_student_created ON behavior_incidents(student_id, created_at DESC);

-- Ensure student_affairs_referrals has proper indexes
CREATE INDEX IF NOT EXISTS idx_referrals_student_status ON student_affairs_referrals(student_id, status);
CREATE INDEX IF NOT EXISTS idx_referrals_status_created ON student_affairs_referrals(status, created_at DESC);

-- Create function to get current expected location for student
CREATE OR REPLACE FUNCTION get_student_expected_location(
  p_student_id INTEGER,
  p_school_id UUID,
  p_check_time TIMESTAMPTZ DEFAULT NOW()
)
RETURNS JSONB AS $$
DECLARE
  v_result JSONB;
  v_current_period RECORD;
  v_day_of_week INTEGER;
BEGIN
  -- Get day of week (0 = Sunday in PostgreSQL)
  v_day_of_week := EXTRACT(DOW FROM p_check_time);
  
  -- Check for active exit request
  SELECT jsonb_build_object(
    'type', 'destination',
    'has_active_exit', true,
    'destination_name', COALESCE(ed.name_ar, er.reason),
    'expected_return_at', er.expected_return_at,
    'status', er.status,
    'opened_by', u.full_name_ar
  ) INTO v_result
  FROM exit_requests er
  LEFT JOIN exit_destinations ed ON er.destination_id = ed.id
  LEFT JOIN users u ON er.requested_by = u.id
  WHERE er.student_id = p_student_id
    AND er.school_id = p_school_id
    AND er.status IN ('pending', 'approved', 'overdue')
  ORDER BY er.requested_at DESC
  LIMIT 1;
  
  IF v_result IS NOT NULL THEN
    RETURN v_result;
  END IF;
  
  -- Check current period/class
  SELECT 
    cs.subject,
    cs.grade,
    cs.section,
    cs.room,
    st.period_name,
    st.start_time,
    st.end_time,
    st.period_type,
    u.full_name_ar as teacher_name
  INTO v_current_period
  FROM class_sessions cs
  JOIN schedule_templates st ON cs.period_id = st.id
  LEFT JOIN users u ON cs.teacher_id = u.id
  WHERE cs.school_id = p_school_id
    AND cs.grade = (SELECT grade FROM students WHERE id = p_student_id)
    AND cs.section = (SELECT section FROM students WHERE id = p_student_id)
    AND cs.day_of_week = v_day_of_week
    AND cs.is_active = true
    AND p_check_time::TIME >= st.start_time
    AND p_check_time::TIME < st.end_time
  LIMIT 1;
  
  IF v_current_period IS NOT NULL THEN
    IF v_current_period.period_type = 'class' THEN
      RETURN jsonb_build_object(
        'type', 'class',
        'has_active_exit', false,
        'class_name', v_current_period.section || ' - ' || v_current_period.grade,
        'subject', v_current_period.subject,
        'room', v_current_period.room,
        'teacher_name', v_current_period.teacher_name,
        'period_name', v_current_period.period_name
      );
    ELSIF v_current_period.period_type = 'break' THEN
      RETURN jsonb_build_object(
        'type', 'break',
        'has_active_exit', false,
        'period_name', v_current_period.period_name
      );
    ELSIF v_current_period.period_type = 'lunch' THEN
      RETURN jsonb_build_object(
        'type', 'break',
        'has_active_exit', false,
        'period_name', 'وقت الغداء'
      );
    END IF;
  END IF;
  
  -- No current class or break
  RETURN jsonb_build_object(
    'type', 'free',
    'has_active_exit', false
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION increment_session_present_count TO authenticated;
GRANT EXECUTE ON FUNCTION get_student_expected_location TO authenticated;

COMMENT ON FUNCTION increment_session_present_count IS 'Increments present count for attendance session';
COMMENT ON FUNCTION get_student_expected_location IS 'Returns current expected location for student based on schedule and active exits';
