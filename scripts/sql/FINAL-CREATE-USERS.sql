-- ============================================================================
-- FINAL CREATE USERS - Replace UUIDs and Run
-- ============================================================================

-- STEP 1: Create 3 auth users in Supabase Dashboard
-- principal@internal.local / Password: Test123456!
-- assistant@internal.local / Password: Test123456!
-- teacher@internal.local / Password: Test123456!

-- STEP 2: Get UUIDs
SELECT email, id FROM auth.users WHERE email LIKE '%@internal.local' ORDER BY email;

-- STEP 3: Replace UUID-1, UUID-2, UUID-3 below and run:

INSERT INTO users (id, school_id, role, username, email, full_name_en, full_name_ar, is_active)
VALUES 
  ('UUID-1'::UUID, '550e8400-e29b-41d4-a716-446655440000'::UUID, 'assistant_principal', 'assistant', 'assistant@internal.local', 'Test Assistant', 'مدير مساعد اختبار', true),
  ('UUID-2'::UUID, '550e8400-e29b-41d4-a716-446655440000'::UUID, 'principal', 'principal', 'principal@internal.local', 'Test Principal', 'مدير اختبار', true),
  ('UUID-3'::UUID, '550e8400-e29b-41d4-a716-446655440000'::UUID, 'teacher', 'teacher', 'teacher@internal.local', 'Test Teacher', 'معلم اختبار', true);

-- STEP 4: Verify
SELECT username, email, role FROM users ORDER BY role, username;

-- STEP 5: Create 2 more auth users
-- arabic1@internal.local / Password: Test123456!
-- english@internal.local / Password: Test123456!

-- STEP 6: Get UUIDs for new users
SELECT email, id FROM auth.users WHERE email IN ('arabic1@internal.local', 'english@internal.local');

-- STEP 7: Replace UUID-4, UUID-5 and run:

INSERT INTO users (id, school_id, role, username, email, full_name_en, full_name_ar, is_active)
VALUES 
  ('UUID-4'::UUID, '550e8400-e29b-41d4-a716-446655440000'::UUID, 'teacher', 'arabic1', 'arabic1@internal.local', 'Mohammed Mohammed Sobh', 'محمد محمد صبح', true),
  ('UUID-5'::UUID, '550e8400-e29b-41d4-a716-446655440000'::UUID, 'teacher', 'english', 'english@internal.local', 'Ahmed Mohammed Sobh', 'احمد محمد صبح', true);

-- DONE! Login with: principal / Test123456!
