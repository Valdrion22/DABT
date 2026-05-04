-- ============================================
-- PHASE 2: Add Foreign Key Constraints
-- ============================================
-- Fixes: Issue #1
-- Risk: MEDIUM (will fail if orphaned records exist)
-- Rollback: See bottom of file

-- ============================================
-- PRE-FLIGHT: Check for orphaned records
-- ============================================

-- Check students with invalid class_id
SELECT COUNT(*) as orphaned_students_class
FROM students s
WHERE s.class_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM classes c WHERE c.id = s.class_id);

-- Check students with invalid school_id
SELECT COUNT(*) as orphaned_students_school
FROM students s
WHERE NOT EXISTS (SELECT 1 FROM schools sc WHERE sc.id = s.school_id);

-- Check teachers with invalid user_id
SELECT COUNT(*) as orphaned_teachers_user
FROM teachers t
WHERE t.user_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM users u WHERE u.id = t.user_id);

-- Check teachers with invalid school_id
SELECT COUNT(*) as orphaned_teachers_school
FROM teachers t
WHERE NOT EXISTS (SELECT 1 FROM schools sc WHERE sc.id = t.school_id);

-- Check classes with invalid teacher_id
SELECT COUNT(*) as orphaned_classes_teacher
FROM classes c
WHERE c.teacher_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM teachers t WHERE t.id = c.teacher_id);

-- Check behavior_incidents with invalid student_id
SELECT COUNT(*) as orphaned_behavior_student
FROM behavior_incidents bi
WHERE NOT EXISTS (SELECT 1 FROM students s WHERE s.id = bi.student_id);

-- Check exit_requests with invalid student_id
SELECT COUNT(*) as orphaned_exits_student
FROM exit_requests er
WHERE NOT EXISTS (SELECT 1 FROM students s WHERE s.id = er.student_id);

-- Check exit_requests with invalid destination_id
SELECT COUNT(*) as orphaned_exits_destination
FROM exit_requests er
WHERE er.destination_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM exit_destinations ed WHERE ed.id = er.destination_id);

-- ============================================
-- CLEANUP: Fix orphaned records (if any)
-- ============================================

-- Option 1: Delete orphaned records (DESTRUCTIVE)
-- Uncomment if you want to remove bad data

/*
DELETE FROM students WHERE class_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM classes WHERE id = students.class_id);
DELETE FROM students WHERE NOT EXISTS (SELECT 1 FROM schools WHERE id = students.school_id);
DELETE FROM teachers WHERE user_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM users WHERE id = teachers.user_id);
DELETE FROM teachers WHERE NOT EXISTS (SELECT 1 FROM schools WHERE id = teachers.school_id);
DELETE FROM classes WHERE teacher_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM teachers WHERE id = classes.teacher_id);
DELETE FROM behavior_incidents WHERE NOT EXISTS (SELECT 1 FROM students WHERE id = behavior_incidents.student_id);
DELETE FROM exit_requests WHERE NOT EXISTS (SELECT 1 FROM students WHERE id = exit_requests.student_id);
DELETE FROM exit_requests WHERE destination_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM exit_destinations WHERE id = exit_requests.destination_id);
*/

-- Option 2: NULL out invalid foreign keys (SAFER)
-- Uncomment if you want to preserve records but break relationships

/*
UPDATE students SET class_id = NULL WHERE class_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM classes WHERE id = students.class_id);
UPDATE teachers SET user_id = NULL WHERE user_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM users WHERE id = teachers.user_id);
UPDATE classes SET teacher_id = NULL WHERE teacher_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM teachers WHERE id = classes.teacher_id);
UPDATE exit_requests SET destination_id = NULL WHERE destination_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM exit_destinations WHERE id = exit_requests.destination_id);
*/

-- ============================================
-- 1. Students Table Constraints
-- ============================================

-- Students → Schools (CASCADE: if school deleted, delete students)
ALTER TABLE students
  DROP CONSTRAINT IF EXISTS fk_students_school,
  ADD CONSTRAINT fk_students_school
    FOREIGN KEY (school_id)
    REFERENCES schools(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Students → Classes (SET NULL: if class deleted, keep student)
ALTER TABLE students
  DROP CONSTRAINT IF EXISTS fk_students_class,
  ADD CONSTRAINT fk_students_class
    FOREIGN KEY (class_id)
    REFERENCES classes(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- ============================================
-- 2. Teachers Table Constraints
-- ============================================

-- Teachers → Schools (CASCADE: if school deleted, delete teachers)
ALTER TABLE teachers
  DROP CONSTRAINT IF EXISTS fk_teachers_school,
  ADD CONSTRAINT fk_teachers_school
    FOREIGN KEY (school_id)
    REFERENCES schools(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Teachers → Users (SET NULL: if user deleted, keep teacher record)
ALTER TABLE teachers
  DROP CONSTRAINT IF EXISTS fk_teachers_user,
  ADD CONSTRAINT fk_teachers_user
    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- ============================================
-- 3. Classes Table Constraints
-- ============================================

-- Classes → Schools (CASCADE: if school deleted, delete classes)
ALTER TABLE classes
  DROP CONSTRAINT IF EXISTS fk_classes_school,
  ADD CONSTRAINT fk_classes_school
    FOREIGN KEY (school_id)
    REFERENCES schools(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Classes → Teachers (SET NULL: if teacher deleted, keep class)
ALTER TABLE classes
  DROP CONSTRAINT IF EXISTS fk_classes_teacher,
  ADD CONSTRAINT fk_classes_teacher
    FOREIGN KEY (teacher_id)
    REFERENCES teachers(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- ============================================
-- 4. Users Table Constraints
-- ============================================

-- Users → Schools (CASCADE: if school deleted, delete users)
ALTER TABLE users
  DROP CONSTRAINT IF EXISTS fk_users_school,
  ADD CONSTRAINT fk_users_school
    FOREIGN KEY (school_id)
    REFERENCES schools(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- ============================================
-- 5. Behavior Incidents Constraints
-- ============================================

-- Behavior → Schools (CASCADE)
ALTER TABLE behavior_incidents
  DROP CONSTRAINT IF EXISTS fk_behavior_school,
  ADD CONSTRAINT fk_behavior_school
    FOREIGN KEY (school_id)
    REFERENCES schools(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Behavior → Students (CASCADE: if student deleted, delete incidents)
ALTER TABLE behavior_incidents
  DROP CONSTRAINT IF EXISTS fk_behavior_student,
  ADD CONSTRAINT fk_behavior_student
    FOREIGN KEY (student_id)
    REFERENCES students(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Behavior → Teachers (SET NULL: if teacher deleted, keep incident)
ALTER TABLE behavior_incidents
  DROP CONSTRAINT IF EXISTS fk_behavior_teacher,
  ADD CONSTRAINT fk_behavior_teacher
    FOREIGN KEY (teacher_id)
    REFERENCES teachers(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- Behavior → Classes (SET NULL: if class deleted, keep incident)
ALTER TABLE behavior_incidents
  DROP CONSTRAINT IF EXISTS fk_behavior_class,
  ADD CONSTRAINT fk_behavior_class
    FOREIGN KEY (class_id)
    REFERENCES classes(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- ============================================
-- 6. Exit Requests Constraints
-- ============================================

-- Exit → Schools (CASCADE)
ALTER TABLE exit_requests
  DROP CONSTRAINT IF EXISTS fk_exit_school,
  ADD CONSTRAINT fk_exit_school
    FOREIGN KEY (school_id)
    REFERENCES schools(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Exit → Students (CASCADE: if student deleted, delete exits)
ALTER TABLE exit_requests
  DROP CONSTRAINT IF EXISTS fk_exit_student,
  ADD CONSTRAINT fk_exit_student
    FOREIGN KEY (student_id)
    REFERENCES students(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Exit → Teachers (SET NULL: if teacher deleted, keep exit)
ALTER TABLE exit_requests
  DROP CONSTRAINT IF EXISTS fk_exit_teacher,
  ADD CONSTRAINT fk_exit_teacher
    FOREIGN KEY (teacher_id)
    REFERENCES teachers(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- Exit → Destinations (SET NULL: if destination deleted, keep exit)
ALTER TABLE exit_requests
  DROP CONSTRAINT IF EXISTS fk_exit_destination,
  ADD CONSTRAINT fk_exit_destination
    FOREIGN KEY (destination_id)
    REFERENCES exit_destinations(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- Exit → Return Verified By (SET NULL)
ALTER TABLE exit_requests
  DROP CONSTRAINT IF EXISTS fk_exit_return_verified_by,
  ADD CONSTRAINT fk_exit_return_verified_by
    FOREIGN KEY (return_verified_by)
    REFERENCES users(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- ============================================
-- 7. Scan Events Constraints
-- ============================================

-- Scan Events → Schools (CASCADE)
ALTER TABLE scan_events
  DROP CONSTRAINT IF EXISTS fk_scan_events_school,
  ADD CONSTRAINT fk_scan_events_school
    FOREIGN KEY (school_id)
    REFERENCES schools(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Scan Events → Sessions (CASCADE: if session deleted, delete events)
ALTER TABLE scan_events
  DROP CONSTRAINT IF EXISTS fk_scan_events_session,
  ADD CONSTRAINT fk_scan_events_session
    FOREIGN KEY (session_id)
    REFERENCES scan_sessions(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Scan Events → Students (SET NULL)
ALTER TABLE scan_events
  DROP CONSTRAINT IF EXISTS fk_scan_events_student,
  ADD CONSTRAINT fk_scan_events_student
    FOREIGN KEY (student_id)
    REFERENCES students(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- ============================================
-- 8. Scan Sessions Constraints
-- ============================================

-- Scan Sessions → Schools (CASCADE)
ALTER TABLE scan_sessions
  DROP CONSTRAINT IF EXISTS fk_scan_sessions_school,
  ADD CONSTRAINT fk_scan_sessions_school
    FOREIGN KEY (school_id)
    REFERENCES schools(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Scan Sessions → Teachers (SET NULL)
ALTER TABLE scan_sessions
  DROP CONSTRAINT IF EXISTS fk_scan_sessions_teacher,
  ADD CONSTRAINT fk_scan_sessions_teacher
    FOREIGN KEY (teacher_id)
    REFERENCES teachers(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- Scan Sessions → Classes (SET NULL)
ALTER TABLE scan_sessions
  DROP CONSTRAINT IF EXISTS fk_scan_sessions_class,
  ADD CONSTRAINT fk_scan_sessions_class
    FOREIGN KEY (class_id)
    REFERENCES classes(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- ============================================
-- 9. Health Cards Constraints
-- ============================================

-- Health Cards → Schools (CASCADE)
ALTER TABLE health_cards
  DROP CONSTRAINT IF EXISTS fk_health_cards_school,
  ADD CONSTRAINT fk_health_cards_school
    FOREIGN KEY (school_id)
    REFERENCES schools(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Health Cards → Students (CASCADE: if student deleted, delete health card)
ALTER TABLE health_cards
  DROP CONSTRAINT IF EXISTS fk_health_cards_student,
  ADD CONSTRAINT fk_health_cards_student
    FOREIGN KEY (student_id)
    REFERENCES students(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Health Cards → Issued By (SET NULL)
ALTER TABLE health_cards
  DROP CONSTRAINT IF EXISTS fk_health_cards_issued_by,
  ADD CONSTRAINT fk_health_cards_issued_by
    FOREIGN KEY (issued_by)
    REFERENCES users(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- ============================================
-- 10. Attendance Logs Constraints
-- ============================================

-- Attendance → Schools (CASCADE)
ALTER TABLE attendance_logs
  DROP CONSTRAINT IF EXISTS fk_attendance_school,
  ADD CONSTRAINT fk_attendance_school
    FOREIGN KEY (school_id)
    REFERENCES schools(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Attendance → Sessions (CASCADE)
ALTER TABLE attendance_logs
  DROP CONSTRAINT IF EXISTS fk_attendance_session,
  ADD CONSTRAINT fk_attendance_session
    FOREIGN KEY (session_id)
    REFERENCES scan_sessions(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- Attendance → Students (CASCADE)
ALTER TABLE attendance_logs
  DROP CONSTRAINT IF EXISTS fk_attendance_student,
  ADD CONSTRAINT fk_attendance_student
    FOREIGN KEY (student_id)
    REFERENCES students(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- ============================================
-- VALIDATION QUERIES
-- ============================================

-- List all foreign key constraints
SELECT
  tc.table_name,
  tc.constraint_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name,
  rc.delete_rule,
  rc.update_rule
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
JOIN information_schema.referential_constraints AS rc
  ON rc.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, tc.constraint_name;

-- Count constraints per table
SELECT
  table_name,
  COUNT(*) as fk_count
FROM information_schema.table_constraints
WHERE constraint_type = 'FOREIGN KEY'
  AND table_schema = 'public'
GROUP BY table_name
ORDER BY fk_count DESC;

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

/*
-- Drop all foreign key constraints
ALTER TABLE students DROP CONSTRAINT IF EXISTS fk_students_school;
ALTER TABLE students DROP CONSTRAINT IF EXISTS fk_students_class;
ALTER TABLE teachers DROP CONSTRAINT IF EXISTS fk_teachers_school;
ALTER TABLE teachers DROP CONSTRAINT IF EXISTS fk_teachers_user;
ALTER TABLE classes DROP CONSTRAINT IF EXISTS fk_classes_school;
ALTER TABLE classes DROP CONSTRAINT IF EXISTS fk_classes_teacher;
ALTER TABLE users DROP CONSTRAINT IF EXISTS fk_users_school;
ALTER TABLE behavior_incidents DROP CONSTRAINT IF EXISTS fk_behavior_school;
ALTER TABLE behavior_incidents DROP CONSTRAINT IF EXISTS fk_behavior_student;
ALTER TABLE behavior_incidents DROP CONSTRAINT IF EXISTS fk_behavior_teacher;
ALTER TABLE behavior_incidents DROP CONSTRAINT IF EXISTS fk_behavior_class;
ALTER TABLE exit_requests DROP CONSTRAINT IF EXISTS fk_exit_school;
ALTER TABLE exit_requests DROP CONSTRAINT IF EXISTS fk_exit_student;
ALTER TABLE exit_requests DROP CONSTRAINT IF EXISTS fk_exit_teacher;
ALTER TABLE exit_requests DROP CONSTRAINT IF EXISTS fk_exit_destination;
ALTER TABLE exit_requests DROP CONSTRAINT IF EXISTS fk_exit_return_verified_by;
ALTER TABLE scan_events DROP CONSTRAINT IF EXISTS fk_scan_events_school;
ALTER TABLE scan_events DROP CONSTRAINT IF EXISTS fk_scan_events_session;
ALTER TABLE scan_events DROP CONSTRAINT IF EXISTS fk_scan_events_student;
ALTER TABLE scan_sessions DROP CONSTRAINT IF EXISTS fk_scan_sessions_school;
ALTER TABLE scan_sessions DROP CONSTRAINT IF EXISTS fk_scan_sessions_teacher;
ALTER TABLE scan_sessions DROP CONSTRAINT IF EXISTS fk_scan_sessions_class;
ALTER TABLE health_cards DROP CONSTRAINT IF EXISTS fk_health_cards_school;
ALTER TABLE health_cards DROP CONSTRAINT IF EXISTS fk_health_cards_student;
ALTER TABLE health_cards DROP CONSTRAINT IF EXISTS fk_health_cards_issued_by;
ALTER TABLE attendance_logs DROP CONSTRAINT IF EXISTS fk_attendance_school;
ALTER TABLE attendance_logs DROP CONSTRAINT IF EXISTS fk_attendance_session;
ALTER TABLE attendance_logs DROP CONSTRAINT IF EXISTS fk_attendance_student;
*/
