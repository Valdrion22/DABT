-- ============================================================================
-- SIMPLE TEST DATA - STEP BY STEP
-- ============================================================================
-- This script helps you add test data step by step
-- ============================================================================

-- ============================================================================
-- STEP 1: First, create users in Supabase Auth Dashboard
-- ============================================================================
/*
Go to: https://supabase.com/dashboard/project/YOUR_PROJECT/auth/users
Click "Add user" and create these 6 accounts:

1. ahmed.harthi@school.om       | Password: Teacher123!     | ✅ Auto Confirm
2. fatima.saeedi@school.om      | Password: Teacher123!     | ✅ Auto Confirm
3. mohammed.balushi@school.om   | Password: Teacher123!     | ✅ Auto Confirm
4. noura.shehhi@school.om       | Password: Teacher123!     | ✅ Auto Confirm
5. saeed.maamari@school.om      | Password: Teacher123!     | ✅ Auto Confirm
6. abdullah.hinai@school.om     | Password: Principal123!   | ✅ Auto Confirm

After creating each user, COPY THEIR UUID!
*/

-- ============================================================================
-- STEP 2: Get UUIDs from auth.users
-- ============================================================================
-- Run this query to see all the UUIDs you just created:

SELECT 
  id,
  email,
  created_at
FROM auth.users
WHERE email IN (
  'ahmed.harthi@school.om',
  'fatima.saeedi@school.om',
  'mohammed.balushi@school.om',
  'noura.shehhi@school.om',
  'saeed.maamari@school.om',
  'abdullah.hinai@school.om'
)
ORDER BY email;

-- ============================================================================
-- STEP 3: Copy the UUIDs and paste them below
-- ============================================================================
-- Replace the values below with YOUR ACTUAL UUIDs from the query above

-- PASTE YOUR UUIDs HERE:
\set teacher1_uuid 'PASTE_UUID_HERE'
\set teacher2_uuid 'PASTE_UUID_HERE'
\set teacher3_uuid 'PASTE_UUID_HERE'
\set teacher4_uuid 'PASTE_UUID_HERE'
\set teacher5_uuid 'PASTE_UUID_HERE'
\set principal_uuid 'PASTE_UUID_HERE'

-- School UUID (already set)
\set school_uuid '550e8400-e29b-41d4-a716-446655440000'

-- ============================================================================
-- STEP 4: Now run the rest of this script
-- ============================================================================

-- Insert Teachers
INSERT INTO users (
  id, school_id, role, username, email, full_name_ar, full_name_en, 
  phone, is_active, preferred_language, theme
) VALUES
-- Teacher 1
(:'teacher1_uuid', :'school_uuid', 'teacher', 'ahmed.harthi', 'ahmed.harthi@school.om', 
 'أحمد محمد الحارثي', 'Ahmed Mohammed Al-Harthi', '+968 9123 4567', true, 'ar', 'light'),

-- Teacher 2
(:'teacher2_uuid', :'school_uuid', 'teacher', 'fatima.saeedi', 'fatima.saeedi@school.om',
 'فاطمة علي السعيدي', 'Fatima Ali Al-Saeedi', '+968 9234 5678', true, 'ar', 'light'),

-- Teacher 3
(:'teacher3_uuid', :'school_uuid', 'teacher', 'mohammed.balushi', 'mohammed.balushi@school.om',
 'محمد سالم البلوشي', 'Mohammed Salem Al-Balushi', '+968 9345 6789', true, 'ar', 'light'),

-- Teacher 4
(:'teacher4_uuid', :'school_uuid', 'teacher', 'noura.shehhi', 'noura.shehhi@school.om',
 'نورة خالد الشحي', 'Noura Khalid Al-Shehhi', '+968 9456 7890', true, 'ar', 'light'),

-- Teacher 5
(:'teacher5_uuid', :'school_uuid', 'teacher', 'saeed.maamari', 'saeed.maamari@school.om',
 'سعيد أحمد المعمري', 'Saeed Ahmed Al-Maamari', '+968 9567 8901', true, 'ar', 'light'),

-- Principal
(:'principal_uuid', :'school_uuid', 'principal', 'abdullah.hinai', 'abdullah.hinai@school.om',
 'عبدالله راشد الهنائي', 'Abdullah Rashid Al-Hinai', '+968 9678 9012', true, 'ar', 'light')

ON CONFLICT (id) DO UPDATE SET
  school_id = EXCLUDED.school_id,
  role = EXCLUDED.role,
  username = EXCLUDED.username,
  email = EXCLUDED.email,
  full_name_ar = EXCLUDED.full_name_ar,
  full_name_en = EXCLUDED.full_name_en,
  is_active = true;

-- Verify teachers were added
SELECT 
  username,
  email,
  full_name_ar,
  role
FROM users
WHERE email LIKE '%@school.om'
ORDER BY role, username;

-- ============================================================================
-- STEP 5: Add Students (uses first teacher as creator)
-- ============================================================================

-- Get first teacher UUID for created_by field
DO $$
DECLARE
  v_teacher_uuid UUID;
  v_school_uuid UUID := '550e8400-e29b-41d4-a716-446655440000';
BEGIN
  -- Get first teacher UUID
  SELECT id INTO v_teacher_uuid FROM users WHERE email = 'ahmed.harthi@school.om' LIMIT 1;
  
  -- Insert Grade 10 Students
  INSERT INTO students (
    school_id, student_id_number, full_name_ar, full_name_en, 
    gender, date_of_birth, grade, section, 
    parent_name, parent_phone, parent_email,
    is_active, created_by
  ) VALUES
  -- Omani Boys
  (v_school_uuid, 'STD-10-001', 'خالد سعيد الشكيلي', 'Khalid Saeed Al-Shkaili', 'male', '2009-03-15', '10', 'A', 'سعيد خالد الشكيلي', '+968 9111 1111', 'saeed.shkaili@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-10-002', 'عمر محمد الحبسي', 'Omar Mohammed Al-Habsi', 'male', '2009-05-20', '10', 'A', 'محمد عمر الحبسي', '+968 9111 2222', 'mohammed.habsi@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-10-003', 'يوسف أحمد الرواحي', 'Yousuf Ahmed Al-Rawahi', 'male', '2009-07-10', '10', 'A', 'أحمد يوسف الرواحي', '+968 9111 3333', 'ahmed.rawahi@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-10-004', 'سلطان علي المقبالي', 'Sultan Ali Al-Maqbali', 'male', '2009-02-28', '10', 'A', 'علي سلطان المقبالي', '+968 9111 4444', 'ali.maqbali@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-10-005', 'حمد سالم البلوشي', 'Hamad Salem Al-Balushi', 'male', '2009-09-12', '10', 'A', 'سالم حمد البلوشي', '+968 9111 5555', 'salem.balushi@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-10-006', 'راشد خميس الهنائي', 'Rashid Khamis Al-Hinai', 'male', '2009-11-05', '10', 'A', 'خميس راشد الهنائي', '+968 9111 6666', 'khamis.hinai@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-10-007', 'طارق ناصر الشحي', 'Tariq Nasser Al-Shehhi', 'male', '2009-04-18', '10', 'A', 'ناصر طارق الشحي', '+968 9111 7777', 'nasser.shehhi@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-10-008', 'ماجد عبدالله السعيدي', 'Majid Abdullah Al-Saeedi', 'male', '2009-08-22', '10', 'A', 'عبدالله ماجد السعيدي', '+968 9111 8888', 'abdullah.saeedi@gmail.com', true, v_teacher_uuid),
  -- Egyptian Boys
  (v_school_uuid, 'STD-10-009', 'محمد أحمد حسن', 'Mohamed Ahmed Hassan', 'male', '2009-06-14', '10', 'A', 'أحمد محمد حسن', '+968 9111 9999', 'ahmed.hassan@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-10-010', 'عمرو خالد إبراهيم', 'Amr Khaled Ibrahim', 'male', '2009-10-30', '10', 'A', 'خالد عمرو إبراهيم', '+968 9112 0000', 'khaled.ibrahim@gmail.com', true, v_teacher_uuid),
  -- Jordanian Boys
  (v_school_uuid, 'STD-10-011', 'زيد محمود العمري', 'Zaid Mahmoud Al-Omari', 'male', '2009-01-25', '10', 'A', 'محمود زيد العمري', '+968 9112 1111', 'mahmoud.omari@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-10-012', 'كريم فيصل الحسيني', 'Kareem Faisal Al-Husseini', 'male', '2009-12-08', '10', 'A', 'فيصل كريم الحسيني', '+968 9112 2222', 'faisal.husseini@gmail.com', true, v_teacher_uuid)
  
  ON CONFLICT (student_id_number, school_id) DO NOTHING;
  
  RAISE NOTICE 'Added 12 students for Grade 10';
  
  -- Insert Grade 11 Students
  INSERT INTO students (
    school_id, student_id_number, full_name_ar, full_name_en, 
    gender, date_of_birth, grade, section, 
    parent_name, parent_phone, parent_email,
    is_active, created_by
  ) VALUES
  -- Omani Boys
  (v_school_uuid, 'STD-11-001', 'عبدالرحمن سعيد المعمري', 'Abdulrahman Saeed Al-Maamari', 'male', '2008-03-10', '11', 'A', 'سعيد عبدالرحمن المعمري', '+968 9113 1111', 'saeed.maamari@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-11-002', 'فهد محمد الفارسي', 'Fahad Mohammed Al-Farsi', 'male', '2008-05-15', '11', 'A', 'محمد فهد الفارسي', '+968 9113 2222', 'mohammed.farsi@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-11-003', 'بدر علي الكلباني', 'Badr Ali Al-Kalbani', 'male', '2008-07-20', '11', 'A', 'علي بدر الكلباني', '+968 9113 3333', 'ali.kalbani@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-11-004', 'ناصر خالد الحارثي', 'Nasser Khalid Al-Harthi', 'male', '2008-02-25', '11', 'A', 'خالد ناصر الحارثي', '+968 9113 4444', 'khalid.harthi@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-11-005', 'سيف سالم الشكيلي', 'Saif Salem Al-Shkaili', 'male', '2008-09-18', '11', 'A', 'سالم سيف الشكيلي', '+968 9113 5555', 'salem.shkaili@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-11-006', 'هلال أحمد البلوشي', 'Hilal Ahmed Al-Balushi', 'male', '2008-11-12', '11', 'A', 'أحمد هلال البلوشي', '+968 9113 6666', 'ahmed.balushi@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-11-007', 'مازن عبدالله السعيدي', 'Mazen Abdullah Al-Saeedi', 'male', '2008-04-08', '11', 'A', 'عبدالله مازن السعيدي', '+968 9113 7777', 'abdullah.saeedi2@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-11-008', 'وليد محمد الهنائي', 'Waleed Mohammed Al-Hinai', 'male', '2008-08-30', '11', 'A', 'محمد وليد الهنائي', '+968 9113 8888', 'mohammed.hinai@gmail.com', true, v_teacher_uuid),
  -- Egyptian Boys
  (v_school_uuid, 'STD-11-009', 'يوسف محمد علي', 'Youssef Mohamed Ali', 'male', '2008-06-22', '11', 'A', 'محمد يوسف علي', '+968 9113 9999', 'mohamed.ali@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-11-010', 'أحمد حسن محمود', 'Ahmed Hassan Mahmoud', 'male', '2008-10-15', '11', 'A', 'حسن أحمد محمود', '+968 9114 0000', 'hassan.mahmoud@gmail.com', true, v_teacher_uuid),
  -- Syrian Boys
  (v_school_uuid, 'STD-11-011', 'عمار فراس الشامي', 'Ammar Firas Al-Shami', 'male', '2008-01-20', '11', 'A', 'فراس عمار الشامي', '+968 9114 1111', 'firas.shami@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-11-012', 'باسل نبيل الحلبي', 'Basel Nabil Al-Halabi', 'male', '2008-12-05', '11', 'A', 'نبيل باسل الحلبي', '+968 9114 2222', 'nabil.halabi@gmail.com', true, v_teacher_uuid)
  
  ON CONFLICT (student_id_number, school_id) DO NOTHING;
  
  RAISE NOTICE 'Added 12 students for Grade 11';
  
  -- Insert Grade 12 Students
  INSERT INTO students (
    school_id, student_id_number, full_name_ar, full_name_en, 
    gender, date_of_birth, grade, section, 
    parent_name, parent_phone, parent_email,
    is_active, created_by
  ) VALUES
  -- Omani Boys
  (v_school_uuid, 'STD-12-001', 'عبدالله محمد الرواحي', 'Abdullah Mohammed Al-Rawahi', 'male', '2007-03-05', '12', 'A', 'محمد عبدالله الرواحي', '+968 9115 1111', 'mohammed.rawahi@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-12-002', 'سلطان سعيد المقبالي', 'Sultan Saeed Al-Maqbali', 'male', '2007-05-12', '12', 'A', 'سعيد سلطان المقبالي', '+968 9115 2222', 'saeed.maqbali@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-12-003', 'حمود علي الحبسي', 'Hamoud Ali Al-Habsi', 'male', '2007-07-18', '12', 'A', 'علي حمود الحبسي', '+968 9115 3333', 'ali.habsi@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-12-004', 'طلال خالد الشحي', 'Talal Khalid Al-Shehhi', 'male', '2007-02-22', '12', 'A', 'خالد طلال الشحي', '+968 9115 4444', 'khalid.shehhi@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-12-005', 'راشد أحمد البلوشي', 'Rashid Ahmed Al-Balushi', 'male', '2007-09-14', '12', 'A', 'أحمد راشد البلوشي', '+968 9115 5555', 'ahmed.balushi2@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-12-006', 'ماجد سالم الهنائي', 'Majid Salem Al-Hinai', 'male', '2007-11-08', '12', 'A', 'سالم ماجد الهنائي', '+968 9115 6666', 'salem.hinai@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-12-007', 'خميس محمد السعيدي', 'Khamis Mohammed Al-Saeedi', 'male', '2007-04-16', '12', 'A', 'محمد خميس السعيدي', '+968 9115 7777', 'mohammed.saeedi@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-12-008', 'ناصر عبدالله المعمري', 'Nasser Abdullah Al-Maamari', 'male', '2007-08-25', '12', 'A', 'عبدالله ناصر المعمري', '+968 9115 8888', 'abdullah.maamari@gmail.com', true, v_teacher_uuid),
  -- Lebanese Boys
  (v_school_uuid, 'STD-12-009', 'كريم وليد الخوري', 'Karim Walid Al-Khoury', 'male', '2007-06-20', '12', 'A', 'وليد كريم الخوري', '+968 9115 9999', 'walid.khoury@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-12-010', 'طارق سمير حداد', 'Tariq Samir Haddad', 'male', '2007-10-12', '12', 'A', 'سمير طارق حداد', '+968 9116 0000', 'samir.haddad@gmail.com', true, v_teacher_uuid),
  -- Palestinian Boys
  (v_school_uuid, 'STD-12-011', 'محمود أحمد القدسي', 'Mahmoud Ahmed Al-Qudsi', 'male', '2007-01-18', '12', 'A', 'أحمد محمود القدسي', '+968 9116 1111', 'ahmed.qudsi@gmail.com', true, v_teacher_uuid),
  (v_school_uuid, 'STD-12-012', 'عمر فادي الخليلي', 'Omar Fadi Al-Khalili', 'male', '2007-12-03', '12', 'A', 'فادي عمر الخليلي', '+968 9116 2222', 'fadi.khalili@gmail.com', true, v_teacher_uuid)
  
  ON CONFLICT (student_id_number, school_id) DO NOTHING;
  
  RAISE NOTICE 'Added 12 students for Grade 12';
  RAISE NOTICE 'Total: 36 students added successfully!';
  
END $$;

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Count students by grade
SELECT 
  grade,
  COUNT(*) as student_count
FROM students
WHERE is_active = true AND school_id = '550e8400-e29b-41d4-a716-446655440000'
GROUP BY grade
ORDER BY grade;

-- List all teachers
SELECT 
  username,
  email,
  full_name_ar,
  role
FROM users
WHERE school_id = '550e8400-e29b-41d4-a716-446655440000'
ORDER BY role, username;

-- Success message
SELECT '✅ Setup complete! You can now login with any teacher account.' as status;
