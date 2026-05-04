-- Fix Administrative Referrals RLS Security
-- Issue: Teachers can see ALL referrals in school, not just their own

-- Drop overly permissive policy
DROP POLICY IF EXISTS "Teachers can view their referrals" ON administrative_referrals;
DROP POLICY IF EXISTS "Teachers can view own referrals" ON administrative_referrals;

-- Teachers: Can only view referrals THEY created
CREATE POLICY "Teachers can view own referrals"
ON administrative_referrals
FOR SELECT
TO authenticated
USING (
  teacher_id = auth.uid()
  OR
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = administrative_referrals.school_id
    AND users.role IN ('principal', 'assistant_principal', 'student_affairs', 'admin')
    AND users.is_active = true
  )
);

-- Leadership: Can view all referrals in their school
CREATE POLICY "Leadership can view all referrals"
ON administrative_referrals
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = administrative_referrals.school_id
    AND users.role IN ('principal', 'assistant_principal', 'student_affairs', 'admin')
    AND users.is_active = true
  )
);

COMMENT ON POLICY "Teachers can view own referrals" ON administrative_referrals IS 
'Teachers see only referrals they created. Leadership sees all school referrals.';
