-- Migration: Teacher Attendance Recording Deadline System
-- 
-- Features:
-- 1. Track teacher attendance recording deadlines (10 minutes after lesson ends)
-- 2. Auto-cancel lesson attendance if teacher doesn't record
-- 3. Track teacher non-compliance incidents
-- 4. Send notifications to admin staff for repeated violations
-- 5. Update student daily attendance calculation (must attend ALL lessons)

-- ============================================================================
-- 1. Add deadline tracking to attendance_sessions
-- ============================================================================

-- Add recording deadline field
ALTER TABLE public.attendance_sessions
ADD COLUMN IF NOT EXISTS recording_deadline_at timestamptz,
ADD COLUMN IF NOT EXISTS is_auto_cancelled boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS cancellation_reason text;

-- Create index for deadline checks
CREATE INDEX IF NOT EXISTS idx_attendance_sessions_deadline 
ON public.attendance_sessions(recording_deadline_at, status) 
WHERE status = 'open' AND recording_deadline_at IS NOT NULL;

-- ============================================================================
-- 2. Teacher Non-Compliance Tracking
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.teacher_attendance_violations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  teacher_profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id uuid NOT NULL REFERENCES public.attendance_sessions(id) ON DELETE CASCADE,
  violation_type text NOT NULL DEFAULT 'missed_deadline', -- 'missed_deadline', 'late_recording'
  period_id uuid NOT NULL REFERENCES public.periods(id) ON DELETE RESTRICT,
  section_id uuid NOT NULL REFERENCES public.sections(id) ON DELETE RESTRICT,
  attendance_date date NOT NULL,
  deadline_at timestamptz NOT NULL,
  detected_at timestamptz NOT NULL DEFAULT now(),
  notified_at timestamptz,
  notification_sent_to text[], -- Array of role names notified
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_teacher_violations_teacher 
ON public.teacher_attendance_violations(teacher_profile_id, attendance_date DESC);

CREATE INDEX idx_teacher_violations_detection 
ON public.teacher_attendance_violations(school_id, detected_at DESC);

-- ============================================================================
-- 3. Notifications Table (if not exists)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL, -- 'behavior_positive', 'behavior_negative', 'attendance_violation', etc.
  priority text NOT NULL DEFAULT 'low', -- 'low', 'medium', 'high'
  related_entity_type text,
  related_entity_id uuid,
  action_url text,
  is_read boolean NOT NULL DEFAULT false,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient 
ON public.notifications(recipient_id, is_read, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_school 
ON public.notifications(school_id, created_at DESC);

-- ============================================================================
-- 4. Function: Set Recording Deadline When Session Opens
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_attendance_recording_deadline()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_period_end_time time;
  v_deadline timestamptz;
BEGIN
  -- Only set deadline for newly opened sessions
  IF NEW.status = 'open' AND (OLD IS NULL OR OLD.status != 'open') THEN
    -- Get period end time
    SELECT ends_at INTO v_period_end_time
    FROM public.periods
    WHERE id = NEW.period_id;
    
    IF v_period_end_time IS NOT NULL THEN
      -- Calculate deadline: period end time + 10 minutes on the attendance date
      v_deadline := (NEW.attendance_date + v_period_end_time + INTERVAL '10 minutes');
      
      NEW.recording_deadline_at := v_deadline;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for setting deadline
DROP TRIGGER IF EXISTS set_recording_deadline ON public.attendance_sessions;
CREATE TRIGGER set_recording_deadline
BEFORE INSERT OR UPDATE ON public.attendance_sessions
FOR EACH ROW
EXECUTE FUNCTION public.set_attendance_recording_deadline();

-- ============================================================================
-- 5. Function: Check and Cancel Overdue Sessions
-- ============================================================================

CREATE OR REPLACE FUNCTION public.check_and_cancel_overdue_attendance_sessions()
RETURNS TABLE (
  cancelled_count integer,
  violations_created integer
)
LANGUAGE plpgsql
AS $$
DECLARE
  v_cancelled_count integer := 0;
  v_violations_count integer := 0;
  v_session RECORD;
  v_teacher_id uuid;
BEGIN
  -- Find all open sessions past their deadline
  FOR v_session IN
    SELECT 
      s.id,
      s.school_id,
      s.section_id,
      s.period_id,
      s.attendance_date,
      s.recording_deadline_at,
      s.started_by,
      s.present_count,
      s.expected_count
    FROM public.attendance_sessions s
    WHERE s.status = 'open'
      AND s.recording_deadline_at IS NOT NULL
      AND s.recording_deadline_at < now()
      AND s.is_auto_cancelled = false
  LOOP
    -- Get teacher from schedule
    SELECT ts.teacher_profile_id INTO v_teacher_id
    FROM public.teacher_schedules ts
    WHERE ts.section_id = v_session.section_id
      AND ts.period_id = v_session.period_id
      AND ts.is_active = true
    LIMIT 1;
    
    -- Cancel the session
    UPDATE public.attendance_sessions
    SET 
      status = 'cancelled',
      is_auto_cancelled = true,
      cancellation_reason = 'غياب حصتك ملغي - لم يتم تسجيل الحضور خلال 10 دقائق من انتهاء الحصة',
      updated_at = now()
    WHERE id = v_session.id;
    
    v_cancelled_count := v_cancelled_count + 1;
    
    -- Create violation record if teacher found
    IF v_teacher_id IS NOT NULL THEN
      INSERT INTO public.teacher_attendance_violations (
        school_id,
        teacher_profile_id,
        session_id,
        violation_type,
        period_id,
        section_id,
        attendance_date,
        deadline_at,
        detected_at
      ) VALUES (
        v_session.school_id,
        v_teacher_id,
        v_session.id,
        'missed_deadline',
        v_session.period_id,
        v_session.section_id,
        v_session.attendance_date,
        v_session.recording_deadline_at,
        now()
      );
      
      v_violations_count := v_violations_count + 1;
    END IF;
  END LOOP;
  
  RETURN QUERY SELECT v_cancelled_count, v_violations_count;
END;
$$;

-- ============================================================================
-- 6. Function: Send Notifications for Teacher Violations
-- ============================================================================

CREATE OR REPLACE FUNCTION public.notify_teacher_attendance_violations()
RETURNS TABLE (
  notifications_sent integer
)
LANGUAGE plpgsql
AS $$
DECLARE
  v_notifications_count integer := 0;
  v_violation RECORD;
  v_teacher_name text;
  v_period_name text;
  v_section_name text;
  v_class_name text;
  v_grade_name text;
  v_recipient RECORD;
  v_recent_violations_count integer;
BEGIN
  -- Process unnotified violations
  FOR v_violation IN
    SELECT 
      v.id,
      v.school_id,
      v.teacher_profile_id,
      v.session_id,
      v.period_id,
      v.section_id,
      v.attendance_date,
      v.deadline_at
    FROM public.teacher_attendance_violations v
    WHERE v.notified_at IS NULL
    ORDER BY v.detected_at DESC
  LOOP
    -- Get teacher info
    SELECT COALESCE(p.full_name_ar, p.full_name_en, 'معلم') INTO v_teacher_name
    FROM public.profiles p
    WHERE p.id = v_violation.teacher_profile_id;
    
    -- Get period, section, class, grade info
    SELECT p.name INTO v_period_name
    FROM public.periods p
    WHERE p.id = v_violation.period_id;
    
    SELECT 
      s.name,
      c.name,
      g.name
    INTO v_section_name, v_class_name, v_grade_name
    FROM public.sections s
    JOIN public.classes c ON c.id = s.class_id
    JOIN public.grades g ON g.id = c.grade_id
    WHERE s.id = v_violation.section_id;
    
    -- Count recent violations (last 7 days)
    SELECT COUNT(*) INTO v_recent_violations_count
    FROM public.teacher_attendance_violations
    WHERE teacher_profile_id = v_violation.teacher_profile_id
      AND attendance_date >= v_violation.attendance_date - INTERVAL '7 days'
      AND attendance_date <= v_violation.attendance_date;
    
    -- Send notifications to principal, vice_principal, and attendance_officer
    FOR v_recipient IN
      SELECT DISTINCT p.id, p.full_name_ar, p.full_name_en
      FROM public.profile_roles pr
      JOIN public.profiles p ON p.id = pr.profile_id
      WHERE pr.school_id = v_violation.school_id
        AND pr.role IN ('principal', 'vice_principal', 'attendance_officer')
        AND p.is_active = true
    LOOP
      INSERT INTO public.notifications (
        school_id,
        recipient_id,
        title,
        message,
        type,
        priority,
        related_entity_type,
        related_entity_id,
        action_url
      ) VALUES (
        v_violation.school_id,
        v_recipient.id,
        'تنبيه: عدم تسجيل حضور الحصة',
        format(
          E'المعلم: %s\nالصف: %s - %s - %s\nالحصة: %s\nالتاريخ: %s\n\nلم يتم تسجيل حضور الطلاب خلال 10 دقائق من انتهاء الحصة.\nتم إلغاء حضور الحصة تلقائياً.\n\nعدد المخالفات في آخر 7 أيام: %s',
          v_teacher_name,
          v_grade_name,
          v_class_name,
          v_section_name,
          v_period_name,
          v_violation.attendance_date::text,
          v_recent_violations_count
        ),
        'attendance_violation',
        CASE 
          WHEN v_recent_violations_count >= 3 THEN 'high'
          WHEN v_recent_violations_count >= 2 THEN 'medium'
          ELSE 'low'
        END,
        'teacher_attendance_violation',
        v_violation.id,
        '/dashboard/attendance/violations'
      );
      
      v_notifications_count := v_notifications_count + 1;
    END LOOP;
    
    -- Mark violation as notified
    UPDATE public.teacher_attendance_violations
    SET 
      notified_at = now(),
      notification_sent_to = ARRAY['principal', 'vice_principal', 'attendance_officer'],
      updated_at = now()
    WHERE id = v_violation.id;
  END LOOP;
  
  RETURN QUERY SELECT v_notifications_count;
END;
$$;

-- ============================================================================
-- 7. Updated Daily Attendance Calculation
-- ============================================================================

-- Update the daily attendance summary function to enforce strict rule:
-- Student must attend ALL lessons to get full day attendance
-- Missing even ONE lesson without excuse = absent for the day

CREATE OR REPLACE FUNCTION public.refresh_daily_attendance_summary(p_student_id uuid, p_date date)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  v_school_id uuid;
  v_present integer;
  v_absent integer;
  v_late integer;
  v_excused integer;
  v_total_sessions integer;
  v_status public.attendance_status;
BEGIN
  SELECT school_id INTO v_school_id FROM public.students WHERE id = p_student_id;

  -- Count attendance by status (only from finalized sessions, not cancelled)
  SELECT
    count(*) filter (where r.status = 'present'),
    count(*) filter (where r.status = 'absent'),
    count(*) filter (where r.status = 'late'),
    count(*) filter (where r.status = 'excused'),
    count(*)
  INTO v_present, v_absent, v_late, v_excused, v_total_sessions
  FROM public.attendance_records r
  JOIN public.attendance_sessions s ON s.id = r.session_id
  WHERE r.student_id = p_student_id
    AND s.attendance_date = p_date
    AND s.status = 'finalized'; -- Only count finalized sessions

  -- NEW RULE: Student must attend ALL lessons to get full day attendance
  -- If they have ANY unexcused absence, they are marked absent for the day
  v_status := CASE
    -- If student has any unexcused absence in any lesson → absent for the day
    WHEN coalesce(v_absent, 0) > 0 THEN 'absent'::public.attendance_status
    -- If all absences are excused → excused
    WHEN coalesce(v_excused, 0) > 0 AND coalesce(v_present, 0) = 0 AND coalesce(v_late, 0) = 0 THEN 'excused'::public.attendance_status
    -- If student was late to any lesson → late
    WHEN coalesce(v_late, 0) > 0 THEN 'late'::public.attendance_status
    -- Otherwise present
    ELSE 'present'::public.attendance_status
  END;

  INSERT INTO public.attendance_daily_summary (
    school_id,
    student_id,
    attendance_date,
    status,
    present_periods,
    absent_periods,
    late_periods,
    excused_periods,
    updated_at
  )
  VALUES (
    v_school_id,
    p_student_id,
    p_date,
    v_status,
    coalesce(v_present, 0),
    coalesce(v_absent, 0),
    coalesce(v_late, 0),
    coalesce(v_excused, 0),
    now()
  )
  ON CONFLICT (student_id, attendance_date)
  DO UPDATE SET
    status = excluded.status,
    present_periods = excluded.present_periods,
    absent_periods = excluded.absent_periods,
    late_periods = excluded.late_periods,
    excused_periods = excluded.excused_periods,
    updated_at = now();
END;
$$;

-- ============================================================================
-- 8. Add trigger for updated_at on new tables
-- ============================================================================

CREATE TRIGGER set_updated_at_teacher_violations 
BEFORE UPDATE ON public.teacher_attendance_violations 
FOR EACH ROW 
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_updated_at_notifications 
BEFORE UPDATE ON public.notifications 
FOR EACH ROW 
EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE public.teacher_attendance_violations IS 
'Tracks teacher violations for not recording attendance within deadline';

COMMENT ON TABLE public.notifications IS 
'System notifications for staff members';

COMMENT ON COLUMN public.attendance_sessions.recording_deadline_at IS 
'Deadline for teacher to record attendance (period end + 10 minutes)';

COMMENT ON COLUMN public.attendance_sessions.is_auto_cancelled IS 
'Whether session was automatically cancelled due to missed deadline';

COMMENT ON FUNCTION public.check_and_cancel_overdue_attendance_sessions() IS 
'Checks for sessions past deadline and auto-cancels them, creating violation records';

COMMENT ON FUNCTION public.notify_teacher_attendance_violations() IS 
'Sends notifications to admin staff about teacher attendance recording violations';
