-- Add RLS policies for student_affairs role
-- Student affairs officers need read-only access to students for QR code printing

-- students: student_affairs can SELECT within their school
CREATE POLICY IF NOT EXISTS "student_affairs_select_students"
ON students
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'student_affairs'
    AND students.school_id = users.school_id
  )
);

-- classes: student_affairs can SELECT within their school (for filtering by class)
CREATE POLICY IF NOT EXISTS "student_affairs_select_classes"
ON classes
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'student_affairs'
    AND classes.school_id = users.school_id
  )
);

COMMENT ON POLICY "student_affairs_select_students" ON students IS 
'Student affairs officers can view students in their school for QR code printing';

COMMENT ON POLICY "student_affairs_select_classes" ON classes IS 
'Student affairs officers can view classes in their school for filtering';
