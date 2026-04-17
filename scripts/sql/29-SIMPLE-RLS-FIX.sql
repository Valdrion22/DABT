-- ============================================================================
-- SIMPLE RLS FIX FOR CLASS_SESSIONS
-- Allow teachers to view their own classes
-- ============================================================================

-- Step 1: Enable RLS
ALTER TABLE class_sessions ENABLE ROW LEVEL SECURITY;

-- Step 2: Drop existing policy if it exists
DROP POLICY IF EXISTS "Teachers can view their own classes" ON class_sessions;

-- Step 3: Create simple policy for teachers
CREATE POLICY "Teachers can view their own classes"
ON class_sessions
FOR SELECT
TO authenticated
USING (
  teacher_id = auth.uid()
);

-- Step 4: Create policy for principals (using only 'principal' role)
DROP POLICY IF EXISTS "Principals can view all classes" ON class_sessions;

CREATE POLICY "Principals can view all classes"
ON class_sessions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
      AND users.role = 'principal'
  )
);

-- Step 5: Verify the policies
SELECT 
  '=== RLS Policies ===' as info,
  policyname,
  cmd,
  qual
FROM pg_policies
WHERE tablename = 'class_sessions';

-- Step 6: Test - count Mohammed's Friday classes
SELECT 
  '=== Test Query ===' as info,
  COUNT(*) as friday_classes
FROM class_sessions
WHERE teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid
  AND day_of_week = 5
  AND is_active = true;
