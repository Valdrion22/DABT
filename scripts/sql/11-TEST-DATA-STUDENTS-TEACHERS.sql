-- ============================================================================
-- DABT v2 - Test Data: Students and Teachers
-- ============================================================================
-- Description: Add test students (grades 10, 11, 12) and teachers
-- Version: 1.0
-- Last Updated: 2026-04-16
-- ============================================================================

-- IMPORTANT: Before running this script:
-- 1. Create users in Supabase Auth Dashboard
-- 2. Copy their UUIDs
-- 3. Replace the UUIDs in this script with the actual ones
-- 4. Run this script

-- ============================================================================
-- VARIABLES - REPLACE TEACHER/PRINCIPAL UUIDs WITH YOUR ACTUAL VALUES
-- ============================================================================

-- School UUID (already filled in)
-- Teacher UUIDs: Create these users in Supabase Auth first, then paste their UUIDs below
DO $$
DECLARE
  v_school_id UUID := '550e8400-e29b-41d4-a716-446655440000'; -- مدرسة التطوير
  
  -- Teacher UUIDs (create these users in Supabase Auth first)
  v_teacher1_uuid UUID := 'TEACHER1_UUID_HERE'; -- ahmed.harthi / أحمد محمد الحارثي
  v_teacher2_uuid UUID := 'TEACHER2_UUID_HERE'; -- fatima.saeedi / فاطمة علي السعيدي
  v_teacher3_uuid UUID := 'TEACHER3_UUID_HERE'; -- mohammed.balushi / محمد سالم البلوشي
  v_teacher4_uuid UUID := 'TEACHER4_UUID_HERE'; -- noura.shehhi / نورة خالد الشحي
  v_teacher5_uuid UUID := 'TEACHER5_UUID_HERE'; -- saeed.maamari / سعيد أحمد المعمري
  
  -- Principal UUID
  v_principal_uuid UUID := 'PRINCIPAL_UUID_HERE'; -- abdullah.hinai / عبدالله راشد الهنائي
  
BEGIN

-- ============================================================================
-- 1. INSERT TEACHERS INTO USERS TABLE
-- ============================================================================

-- Teacher 1: أحمد محمد الحارثي (Math Teacher)
INSERT INTO users (
  id, school_id, role, username, email, full_name_ar, full_name_en, 
  phone, is_active, preferred_language, theme, created_at
) VALUES (
  v_teacher1_uuid,
  v_school_id,
  'teacher',
  'ahmed.harthi',
  'ahmed.harthi@school.om',
  'أحمد محمد الحارثي',
  'Ahmed Mohammed Al-Harthi',
  '+968 9123 4567',
  true,
  'ar',
  'light',
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  school_id = EXCLUDED.school_id,
  role = EXCLUDED.role,
  username = EXCLUDED.username,
  email = EXCLUDED.email,
  full_name_ar = EXCLUDED.full_name_ar,
  full_name_en = EXCLUDED.full_name_en,
  is_active = true;

-- Teacher 2: فاطمة علي السعيدي (English Teacher)
INSERT INTO users (
  id, school_id, role, username, email, full_name_ar, full_name_en, 
  phone, is_active, preferred_language, theme, created_at
) VALUES (
  v_teacher2_uuid,
  v_school_id,
  'teacher',
  'fatima.saeedi',
  'fatima.saeedi@school.om',
  'فاطمة علي السعيدي',
  'Fatima Ali Al-Saeedi',
  '+968 9234 5678',
  true,
  'ar',
  'light',
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  school_id = EXCLUDED.school_id,
  role = EXCLUDED.role,
  username = EXCLUDED.username,
  email = EXCLUDED.email,
  full_name_ar = EXCLUDED.full_name_ar,
  full_name_en = EXCLUDED.full_name_en,
  is_active = true;

-- Teacher 3: محمد سالم البلوشي (Science Teacher)
INSERT INTO users (
  id, school_id, role, username, email, full_name_ar, full_name_en, 
  phone, is_active, preferred_language, theme, created_at
) VALUES (
  v_teacher3_uuid,
  v_school_id,
  'teacher',
  'mohammed.balushi',
  'mohammed.balushi@school.om',
  'محمد سالم البلوشي',
  'Mohammed Salem Al-Balushi',
  '+968 9345 6789',
  true,
  'ar',
  'light',
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  school_id = EXCLUDED.school_id,
  role = EXCLUDED.role,
  username = EXCLUDED.username,
  email = EXCLUDED.email,
  full_name_ar = EXCLUDED.full_name_ar,
  full_name_en = EXCLUDED.full_name_en,
  is_active = true;

-- Teacher 4: نورة خالد الشحي (Arabic Teacher)
INSERT INTO users (
  id, school_id, role, username, email, full_name_ar, full_name_en, 
  phone, is_active, preferred_language, theme, created_at
) VALUES (
  v_teacher4_uuid,
  v_school_id,
  'teacher',
  'noura.shehhi',
  'noura.shehhi@school.om',
  'نورة خالد الشحي',
  'Noura Khalid Al-Shehhi',
  '+968 9456 7890',
  true,
  'ar',
  'light',
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  school_id = EXCLUDED.school_id,
  role = EXCLUDED.role,
  username = EXCLUDED.username,
  email = EXCLUDED.email,
  full_name_ar = EXCLUDED.full_name_ar,
  full_name_en = EXCLUDED.full_name_en,
  is_active = true;

-- Teacher 5: سعيد أحمد المعمري (Islamic Studies Teacher)
INSERT INTO users (
  id, school_id, role, username, email, full_name_ar, full_name_en, 
  phone, is_active, preferred_language, theme, created_at
) VALUES (
  v_teacher5_uuid,
  v_school_id,
  'teacher',
  'saeed.maamari',
  'saeed.maamari@school.om',
  'سعيد أحمد المعمري',
  'Saeed Ahmed Al-Maamari',
  '+968 9567 8901',
  true,
  'ar',
  'light',
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  school_id = EXCLUDED.school_id,
  role = EXCLUDED.role,
  username = EXCLUDED.username,
  email = EXCLUDED.email,
  full_name_ar = EXCLUDED.full_name_ar,
  full_name_en = EXCLUDED.full_name_en,
  is_active = true;

-- Principal: عبدالله راشد الهنائي
INSERT INTO users (
  id, school_id, role, username, email, full_name_ar, full_name_en, 
  phone, is_active, preferred_language, theme, created_at
) VALUES (
  v_principal_uuid,
  v_school_id,
  'principal',
  'abdullah.hinai',
  'abdullah.hinai@school.om',
  'عبدالله راشد الهنائي',
  'Abdullah Rashid Al-Hinai',
  '+968 9678 9012',
  true,
  'ar',
  'light',
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  school_id = EXCLUDED.school_id,
  role = EXCLUDED.role,
  username = EXCLUDED.username,
  email = EXCLUDED.email,
  full_name_ar = EXCLUDED.full_name_ar,
  full_name_en = EXCLUDED.full_name_en,
  is_active = true;

-- ============================================================================
-- 2. INSERT STUDENTS - GRADE 10
-- ============================================================================

-- Omani Students - Grade 10
INSERT INTO students (
  school_id, student_id_number, full_name_ar, full_name_en, 
  gender, date_of_birth, grade, section, 
  parent_name, parent_phone, parent_email,
  is_active, created_by, created_at
) VALUES
-- Boys
(v_school_id, 'STD-10-001', 'خالد سعيد الشكيلي', 'Khalid Saeed Al-Shkaili', 'male', '2009-03-15', '10', 'A', 'سعيد خالد الشكيلي', '+968 9111 1111', 'saeed.shkaili@gmail.com', true, v_teacher1_uuid, NOW()),
(v_school_id, 'STD-10-002', 'عمر محمد الحبسي', 'Omar Mohammed Al-Habsi', 'male', '2009-05-20', '10', 'A', 'محمد عمر الحبسي', '+968 9111 2222', 'mohammed.habsi@gmail.com', true, v_teacher1_uuid, NOW()),
(v_school_id, 'STD-10-003', 'يوسف أحمد الرواحي', 'Yousuf Ahmed Al-Rawahi', 'male', '2009-07-10', '10', 'A', 'أحمد يوسف الرواحي', '+968 9111 3333', 'ahmed.rawahi@gmail.com', true, v_teacher1_uuid, NOW()),
(v_school_id, 'STD-10-004', 'سلطان علي المقبالي', 'Sultan Ali Al-Maqbali', 'male', '2009-02-28', '10', 'A', 'علي سلطان المقبالي', '+968 9111 4444', 'ali.maqbali@gmail.com', true, v_teacher1_uuid, NOW()),
(v_school_id, 'STD-10-005', 'حمد سالم البلوشي', 'Hamad Salem Al-Balushi', 'male', '2009-09-12', '10', 'A', 'سالم حمد البلوشي', '+968 9111 5555', 'salem.balushi@gmail.com', true, v_teacher1_uuid, NOW()),
(v_school_id, 'STD-10-006', 'راشد خميس الهنائي', 'Rashid Khamis Al-Hinai', 'male', '2009-11-05', '10', 'A', 'خميس راشد الهنائي', '+968 9111 6666', 'khamis.hinai@gmail.com', true, v_teacher1_uuid, NOW()),
(v_school_id, 'STD-10-007', 'طارق ناصر الشحي', 'Tariq Nasser Al-Shehhi', 'male', '2009-04-18', '10', 'A', 'ناصر طارق الشحي', '+968 9111 7777', 'nasser.shehhi@gmail.com', true, v_teacher1_uuid, NOW()),
(v_school_id, 'STD-10-008', 'ماجد عبدالله السعيدي', 'Majid Abdullah Al-Saeedi', 'male', '2009-08-22', '10', 'A', 'عبدالله ماجد السعيدي', '+968 9111 8888', 'abdullah.saeedi@gmail.com', true, v_teacher1_uuid, NOW()),

-- Egyptian Students - Grade 10
(v_school_id, 'STD-10-009', 'محمد أحمد حسن', 'Mohamed Ahmed Hassan', 'male', '2009-06-14', '10', 'A', 'أحمد محمد حسن', '+968 9111 9999', 'ahmed.hassan@gmail.com', true, v_teacher1_uuid, NOW()),
(v_school_id, 'STD-10-010', 'عمرو خالد إبراهيم', 'Amr Khaled Ibrahim', 'male', '2009-10-30', '10', 'A', 'خالد عمرو إبراهيم', '+968 9112 0000', 'khaled.ibrahim@gmail.com', true, v_teacher1_uuid, NOW()),

-- Jordanian Students - Grade 10
(v_school_id, 'STD-10-011', 'زيد محمود العمري', 'Zaid Mahmoud Al-Omari', 'male', '2009-01-25', '10', 'A', 'محمود زيد العمري', '+968 9112 1111', 'mahmoud.omari@gmail.com', true, v_teacher1_uuid, NOW()),
(v_school_id, 'STD-10-012', 'كريم فيصل الحسيني', 'Kareem Faisal Al-Husseini', 'male', '2009-12-08', '10', 'A', 'فيصل كريم الحسيني', '+968 9112 2222', 'faisal.husseini@gmail.com', true, v_teacher1_uuid, NOW());

-- ============================================================================
-- 3. INSERT STUDENTS - GRADE 11
-- ============================================================================

-- Omani Students - Grade 11
INSERT INTO students (
  school_id, student_id_number, full_name_ar, full_name_en, 
  gender, date_of_birth, grade, section, 
  parent_name, parent_phone, parent_email,
  is_active, created_by, created_at
) VALUES
-- Boys
(v_school_id, 'STD-11-001', 'عبدالرحمن سعيد المعمري', 'Abdulrahman Saeed Al-Maamari', 'male', '2008-03-10', '11', 'A', 'سعيد عبدالرحمن المعمري', '+968 9113 1111', 'saeed.maamari@gmail.com', true, v_teacher2_uuid, NOW()),
(v_school_id, 'STD-11-002', 'فهد محمد الفارسي', 'Fahad Mohammed Al-Farsi', 'male', '2008-05-15', '11', 'A', 'محمد فهد الفارسي', '+968 9113 2222', 'mohammed.farsi@gmail.com', true, v_teacher2_uuid, NOW()),
(v_school_id, 'STD-11-003', 'بدر علي الكلباني', 'Badr Ali Al-Kalbani', 'male', '2008-07-20', '11', 'A', 'علي بدر الكلباني', '+968 9113 3333', 'ali.kalbani@gmail.com', true, v_teacher2_uuid, NOW()),
(v_school_id, 'STD-11-004', 'ناصر خالد الحارثي', 'Nasser Khalid Al-Harthi', 'male', '2008-02-25', '11', 'A', 'خالد ناصر الحارثي', '+968 9113 4444', 'khalid.harthi@gmail.com', true, v_teacher2_uuid, NOW()),
(v_school_id, 'STD-11-005', 'سيف سالم الشكيلي', 'Saif Salem Al-Shkaili', 'male', '2008-09-18', '11', 'A', 'سالم سيف الشكيلي', '+968 9113 5555', 'salem.shkaili@gmail.com', true, v_teacher2_uuid, NOW()),
(v_school_id, 'STD-11-006', 'هلال أحمد البلوشي', 'Hilal Ahmed Al-Balushi', 'male', '2008-11-12', '11', 'A', 'أحمد هلال البلوشي', '+968 9113 6666', 'ahmed.balushi@gmail.com', true, v_teacher2_uuid, NOW()),
(v_school_id, 'STD-11-007', 'مازن عبدالله السعيدي', 'Mazen Abdullah Al-Saeedi', 'male', '2008-04-08', '11', 'A', 'عبدالله مازن السعيدي', '+968 9113 7777', 'abdullah.saeedi2@gmail.com', true, v_teacher2_uuid, NOW()),
(v_school_id, 'STD-11-008', 'وليد محمد الهنائي', 'Waleed Mohammed Al-Hinai', 'male', '2008-08-30', '11', 'A', 'محمد وليد الهنائي', '+968 9113 8888', 'mohammed.hinai@gmail.com', true, v_teacher2_uuid, NOW()),

-- Egyptian Students - Grade 11
(v_school_id, 'STD-11-009', 'يوسف محمد علي', 'Youssef Mohamed Ali', 'male', '2008-06-22', '11', 'A', 'محمد يوسف علي', '+968 9113 9999', 'mohamed.ali@gmail.com', true, v_teacher2_uuid, NOW()),
(v_school_id, 'STD-11-010', 'أحمد حسن محمود', 'Ahmed Hassan Mahmoud', 'male', '2008-10-15', '11', 'A', 'حسن أحمد محمود', '+968 9114 0000', 'hassan.mahmoud@gmail.com', true, v_teacher2_uuid, NOW()),

-- Syrian Students - Grade 11
(v_school_id, 'STD-11-011', 'عمار فراس الشامي', 'Ammar Firas Al-Shami', 'male', '2008-01-20', '11', 'A', 'فراس عمار الشامي', '+968 9114 1111', 'firas.shami@gmail.com', true, v_teacher2_uuid, NOW()),
(v_school_id, 'STD-11-012', 'باسل نبيل الحلبي', 'Basel Nabil Al-Halabi', 'male', '2008-12-05', '11', 'A', 'نبيل باسل الحلبي', '+968 9114 2222', 'nabil.halabi@gmail.com', true, v_teacher2_uuid, NOW());

-- ============================================================================
-- 4. INSERT STUDENTS - GRADE 12
-- ============================================================================

-- Omani Students - Grade 12
INSERT INTO students (
  school_id, student_id_number, full_name_ar, full_name_en, 
  gender, date_of_birth, grade, section, 
  parent_name, parent_phone, parent_email,
  is_active, created_by, created_at
) VALUES
-- Boys
(v_school_id, 'STD-12-001', 'عبدالله محمد الرواحي', 'Abdullah Mohammed Al-Rawahi', 'male', '2007-03-05', '12', 'A', 'محمد عبدالله الرواحي', '+968 9115 1111', 'mohammed.rawahi@gmail.com', true, v_teacher3_uuid, NOW()),
(v_school_id, 'STD-12-002', 'سلطان سعيد المقبالي', 'Sultan Saeed Al-Maqbali', 'male', '2007-05-12', '12', 'A', 'سعيد سلطان المقبالي', '+968 9115 2222', 'saeed.maqbali@gmail.com', true, v_teacher3_uuid, NOW()),
(v_school_id, 'STD-12-003', 'حمود علي الحبسي', 'Hamoud Ali Al-Habsi', 'male', '2007-07-18', '12', 'A', 'علي حمود الحبسي', '+968 9115 3333', 'ali.habsi@gmail.com', true, v_teacher3_uuid, NOW()),
(v_school_id, 'STD-12-004', 'طلال خالد الشحي', 'Talal Khalid Al-Shehhi', 'male', '2007-02-22', '12', 'A', 'خالد طلال الشحي', '+968 9115 4444', 'khalid.shehhi@gmail.com', true, v_teacher3_uuid, NOW()),
(v_school_id, 'STD-12-005', 'راشد أحمد البلوشي', 'Rashid Ahmed Al-Balushi', 'male', '2007-09-14', '12', 'A', 'أحمد راشد البلوشي', '+968 9115 5555', 'ahmed.balushi2@gmail.com', true, v_teacher3_uuid, NOW()),
(v_school_id, 'STD-12-006', 'ماجد سالم الهنائي', 'Majid Salem Al-Hinai', 'male', '2007-11-08', '12', 'A', 'سالم ماجد الهنائي', '+968 9115 6666', 'salem.hinai@gmail.com', true, v_teacher3_uuid, NOW()),
(v_school_id, 'STD-12-007', 'خميس محمد السعيدي', 'Khamis Mohammed Al-Saeedi', 'male', '2007-04-16', '12', 'A', 'محمد خميس السعيدي', '+968 9115 7777', 'mohammed.saeedi@gmail.com', true, v_teacher3_uuid, NOW()),
(v_school_id, 'STD-12-008', 'ناصر عبدالله المعمري', 'Nasser Abdullah Al-Maamari', 'male', '2007-08-25', '12', 'A', 'عبدالله ناصر المعمري', '+968 9115 8888', 'abdullah.maamari@gmail.com', true, v_teacher3_uuid, NOW()),

-- Lebanese Students - Grade 12
(v_school_id, 'STD-12-009', 'كريم وليد الخوري', 'Karim Walid Al-Khoury', 'male', '2007-06-20', '12', 'A', 'وليد كريم الخوري', '+968 9115 9999', 'walid.khoury@gmail.com', true, v_teacher3_uuid, NOW()),
(v_school_id, 'STD-12-010', 'طارق سمير حداد', 'Tariq Samir Haddad', 'male', '2007-10-12', '12', 'A', 'سمير طارق حداد', '+968 9116 0000', 'samir.haddad@gmail.com', true, v_teacher3_uuid, NOW()),

-- Palestinian Students - Grade 12
(v_school_id, 'STD-12-011', 'محمود أحمد القدسي', 'Mahmoud Ahmed Al-Qudsi', 'male', '2007-01-18', '12', 'A', 'أحمد محمود القدسي', '+968 9116 1111', 'ahmed.qudsi@gmail.com', true, v_teacher3_uuid, NOW()),
(v_school_id, 'STD-12-012', 'عمر فادي الخليلي', 'Omar Fadi Al-Khalili', 'male', '2007-12-03', '12', 'A', 'فادي عمر الخليلي', '+968 9116 2222', 'fadi.khalili@gmail.com', true, v_teacher3_uuid, NOW());

RAISE NOTICE 'Test data inserted successfully!';
RAISE NOTICE 'Total Students: 36 (12 per grade)';
RAISE NOTICE 'Total Teachers: 5';
RAISE NOTICE 'Total Principal: 1';

END $$;

-- ============================================================================
-- 5. VERIFICATION QUERIES
-- ============================================================================

-- Count students by grade
SELECT 
  grade,
  section,
  COUNT(*) as student_count
FROM students
WHERE is_active = true
GROUP BY grade, section
ORDER BY grade, section;

-- Count teachers
SELECT 
  role,
  COUNT(*) as count
FROM users
WHERE is_active = true AND role IN ('teacher', 'principal')
GROUP BY role;

-- List all students
SELECT 
  student_id_number,
  full_name_ar,
  full_name_en,
  grade,
  section,
  parent_name,
  parent_phone
FROM students
WHERE is_active = true
ORDER BY grade, student_id_number;

-- List all teachers
SELECT 
  full_name_ar,
  full_name_en,
  email,
  role,
  phone
FROM users
WHERE is_active = true AND role IN ('teacher', 'principal')
ORDER BY role, full_name_ar;

-- ============================================================================
-- NOTES
-- ============================================================================

/*
BEFORE RUNNING THIS SCRIPT:

1. Create users in Supabase Auth Dashboard:
   - Go to Authentication > Users
   - Click "Add user"
   - Create accounts for:
     * 5 Teachers (ahmed.harthi@school.om, fatima.saeedi@school.om, etc.)
     * 1 Principal (abdullah.hinai@school.om)
   - Set passwords (e.g., "Teacher123!" for all)
   - Copy each user's UUID

2. Get your school UUID:
   SELECT id FROM schools LIMIT 1;

3. Replace UUIDs in this script:
   - v_school_id
   - v_teacher1_uuid through v_teacher5_uuid
   - v_principal_uuid

4. Run this script in Supabase SQL Editor

STUDENT DISTRIBUTION:
- Grade 10: 12 students (8 Omani, 2 Egyptian, 2 Jordanian)
- Grade 11: 12 students (8 Omani, 2 Egyptian, 2 Syrian)
- Grade 12: 12 students (8 Omani, 2 Lebanese, 2 Palestinian)
- All in Section A
- All male students
- Mix of Omani and Arab nationalities

TEACHER ACCOUNTS:
- ahmed.harthi@school.om (Math Teacher)
- fatima.saeedi@school.om (English Teacher)
- mohammed.balushi@school.om (Science Teacher)
- noura.shehhi@school.om (Arabic Teacher)
- saeed.maamari@school.om (Islamic Studies Teacher)

PRINCIPAL ACCOUNT:
- abdullah.hinai@school.om

All accounts are active and ready for testing!
*/
