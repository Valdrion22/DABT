-- ============================================================================
-- ADD RLS POLICY FOR CLASS_SESSIONS
-- Allow teachers to read their own class sessions
-- ============================================================================

-- Step 1: Enable RLS on class_sessions (if not already enabled)
ALTER TABLE class_sessions ENABLE ROW LEVEL SECURITY;

-- Step 2: Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Teachers can view their own classes" ON class_sessions;
DROP POLICY IF EXISTS "class_sessions_select_policy" ON class_sessions;
DROP POLICY IF EXISTS "Users can view their assigned classes" ON class_sessions;

-- Step 3: Create policy for teachers to read their own class sessions
CREATE POLICY "Teachers can view their own classes"
ON class_sessions
FOR SELECT
TO authenticated
USING (
  teacher_id = auth.uid()
);

-- Step 4: Create policy for admins/principals to view all classes
CREATE POLICY "Admins can view all classes"
ON class_sessions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
      AND users.role IN ('principal', 'vice_principal', 'admin')
  )
);

-- Step 5: Verify policies were created
SELECT 
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE tablename = 'class_sessions';

-- Step 6: Test query as Mohammed's user
-- This should now return results
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claims" TO '{"sub": "447552a7-9c45-4dc3-b281-4dfa41a6ea23"}';

SELECT 
  'Test Query Result' as info,
  COUNT(*) as class_count
FROM class_sessions
WHERE teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid
  AND day_of_week = 5
  AND is_active = true;

RESET ROLE;
