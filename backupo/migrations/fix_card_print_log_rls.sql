-- Fix card_print_log RLS policy to allow all school users to log prints
-- Date: 2026-05-01
-- Issue: Original policy only allowed student_affairs role, but teachers/principals also print cards

-- Drop old restrictive policy
DROP POLICY IF EXISTS "Student affairs can insert card print logs" ON card_print_log;

-- Create new policy allowing all authenticated users from same school
CREATE POLICY "Users can insert card print logs from their school"
  ON card_print_log
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

-- Also allow UPDATE for print confirmation
DROP POLICY IF EXISTS "Users can update card print logs from their school" ON card_print_log;

CREATE POLICY "Users can update card print logs from their school"
  ON card_print_log
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

COMMENT ON POLICY "Users can insert card print logs from their school" ON card_print_log IS 
  'Allows teachers, principals, and student affairs to log card prints for their school';
