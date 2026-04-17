-- ============================================================================
-- DABT v2 - Supabase Schema Part 8: Seed Data
-- ============================================================================
-- Description: Initial data for testing and development
-- Version: 1.0
-- Last Updated: 2026-04-16
-- ============================================================================

-- ============================================================================
-- SEED SCHOOLS
-- ============================================================================

INSERT INTO schools (id, name_en, name_ar, timezone, language, email, phone, is_active)
VALUES
  (
    '550e8400-e29b-41d4-a716-446655440000'::UUID,
    'Development School',
    'مدرسة التطوير',
    'Asia/Muscat',
    'ar',
    'info@tatweer.edu.om',
    '+968 24123456',
    true
  );

-- ============================================================================
-- SEED EXIT DESTINATIONS (Common to all schools)
-- ============================================================================

INSERT INTO exit_destinations (id, school_id, name_en, name_ar, category, default_duration_minutes, requires_approval, icon, color, is_active)
VALUES
  ('clinic', NULL, 'School Clinic', 'العيادة المدرسية', 'clinic', 20, false, 'heart-pulse', '#EF4444', true),
  ('office', NULL, 'Principal Office', 'مكتب المدير', 'office', 15, true, 'briefcase', '#F97316', true),
  ('library', NULL, 'Library', 'المكتبة', 'library', 30, false, 'book', '#3B82F6', true),
  ('restroom', NULL, 'Restroom', 'دورة المياه', 'restroom', 10, false, 'door-open', '#8B5CF6', true),
  ('lab', NULL, 'Science Lab', 'المختبر', 'lab', 45, false, 'flask', '#10B981', true),
  ('sports', NULL, 'Sports Field', 'الملعب الرياضي', 'sports', 30, false, 'trophy', '#F59E0B', true),
  ('counselor', NULL, 'Counselor Office', 'مكتب المرشد', 'office', 25, false, 'user-check', '#06B6D4', true);

-- ============================================================================
-- SEED SCHEDULE TEMPLATES (8 periods per day)
-- ============================================================================

INSERT INTO schedule_templates (school_id, template_name, is_default, period_number, period_name, period_type, start_time, end_time, day_of_week, is_active)
VALUES
  -- Sunday to Thursday schedule - 8 periods
  ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'Standard Week', true, 1, 'الحصة الأولى', 'class', '07:30', '08:15', NULL, true),
  ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'Standard Week', true, 2, 'الحصة الثانية', 'class', '08:20', '09:05', NULL, true),
  ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'Standard Week', true, 3, 'الحصة الثالثة', 'class', '09:10', '09:55', NULL, true),
  ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'Standard Week', true, 4, 'استراحة', 'break', '09:55', '10:15', NULL, true),
  ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'Standard Week', true, 5, 'الحصة الرابعة', 'class', '10:20', '11:05', NULL, true),
  ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'Standard Week', true, 6, 'الحصة الخامسة', 'class', '11:10', '11:55', NULL, true),
  ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'Standard Week', true, 7, 'الحصة السادسة', 'class', '12:00', '12:45', NULL, true),
  ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'Standard Week', true, 8, 'الحصة السابعة', 'class', '12:50', '13:35', NULL, true),
  ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'Standard Week', true, 9, 'الحصة الثامنة', 'class', '13:40', '14:25', NULL, true);

-- ============================================================================
-- NOTES FOR PRODUCTION DEPLOYMENT
-- ============================================================================

/*
IMPORTANT: This seed data is for DEVELOPMENT/TESTING only.

For PRODUCTION deployment:

1. DO NOT run this seed file in production
2. Create schools through admin interface
3. Let schools configure their own:
   - Exit destinations
   - Schedule templates
   - Class sessions

4. User creation:
   - Users are created via Supabase Auth signup
   - After signup, create corresponding record in users table
   - Set school_id and role appropriately

5. Student import:
   - Provide CSV import functionality
   - Validate data before import
   - Assign to correct school_id

6. Initial admin user:
   - Create via Supabase Auth
   - Manually insert into users table with role='admin'
   - Assign to school_id

EXAMPLE: Creating first admin user

-- 1. User signs up via Supabase Auth (gets UUID)
-- 2. Insert into users table:

INSERT INTO users (id, school_id, role, email, full_name_en, full_name_ar, is_active)
VALUES (
  'auth-user-uuid-from-signup',
  'school-uuid',
  'admin',
  'admin@school.edu.om',
  'Admin User',
  'مستخدم إداري',
  true
);

-- 3. Set JWT claims for the user (via Supabase dashboard or API):
{
  "school_id": "school-uuid",
  "role": "admin",
  "person_id": null
}

*/

-- ============================================================================
-- SAMPLE DATA FOR TESTING (Optional - Comment out for production)
-- ============================================================================

-- ============================================================================
-- IMPORTANT: USER CREATION PROCESS
-- ============================================================================
-- Users MUST be created in Supabase Auth first, then added to the users table.
-- 
-- STEP 1: Create auth users via Supabase Dashboard or API:
--   - Go to Authentication > Users > Add User
--   - Create users with these emails:
--     * principal@tatweer.edu.om (يوسف محمد صبح)
--     * assistant@tatweer.edu.om (عبدالرحمن محمد صبح)
--     * arabic1@tatweer.edu.om (محمد محمد صبح)
--     * english@tatweer.edu.om (احمد محمد صبح)
--     * arabic2@tatweer.edu.om (ماجد الحسيني)
--
-- STEP 2: After creating auth users, get their UUIDs and run this INSERT:
--
-- INSERT INTO users (id, school_id, role, email, full_name_en, full_name_ar, is_active)
-- VALUES
--   (
--     'UUID-FROM-AUTH-USERS'::UUID,  -- Replace with actual UUID from auth.users
--     '550e8400-e29b-41d4-a716-446655440000'::UUID,
--     'principal',
--     'principal@tatweer.edu.om',
--     'Youssef Mohammed Sobh',
--     'يوسف محمد صبح',
--     true
--   ),
--   (
--     'UUID-FROM-AUTH-USERS'::UUID,  -- Replace with actual UUID from auth.users
--     '550e8400-e29b-41d4-a716-446655440000'::UUID,
--     'assistant_principal',
--     'assistant@tatweer.edu.om',
--     'Abdulrahman Mohammed Sobh',
--     'عبدالرحمن محمد صبح',
--     true
--   ),
--   (
--     'UUID-FROM-AUTH-USERS'::UUID,  -- Replace with actual UUID from auth.users
--     '550e8400-e29b-41d4-a716-446655440000'::UUID,
--     'teacher',
--     'arabic1@tatweer.edu.om',
--     'Mohammed Mohammed Sobh',
--     'محمد محمد صبح',
--     true
--   ),
--   (
--     'UUID-FROM-AUTH-USERS'::UUID,  -- Replace with actual UUID from auth.users
--     '550e8400-e29b-41d4-a716-446655440000'::UUID,
--     'teacher',
--     'english@tatweer.edu.om',
--     'Ahmed Mohammed Sobh',
--     'احمد محمد صبح',
--     true
--   ),
--   (
--     'UUID-FROM-AUTH-USERS'::UUID,  -- Replace with actual UUID from auth.users
--     '550e8400-e29b-41d4-a716-446655440000'::UUID,
--     'teacher',
--     'arabic2@tatweer.edu.om',
--     'Majed Al-Husseini',
--     'ماجد الحسيني',
--     true
--   );
--
-- ============================================================================

-- Sample students for مدرسة التطوير (Grades 10, 11, 12 - Section A for each)
-- All male students with Omani, Egyptian, and Saudi names
-- NOTE: Students require created_by field. Replace 'ADMIN-USER-UUID' with actual admin user UUID
--
-- After creating an admin user, uncomment and run:
--
-- INSERT INTO students (school_id, student_id_number, full_name_en, full_name_ar, gender, date_of_birth, grade, section, risk_score, is_active, created_by)
-- VALUES
--   -- Grade 10A Students (Boys only - Mixed nationalities)
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU10A001', 'Ali Hassan Al-Maamari', 'علي حسن المعمري', 'male', '2010-03-15', '10', 'A', 0.15, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU10A002', 'Ahmed Mohamed Ibrahim', 'أحمد محمد إبراهيم', 'male', '2010-07-22', '10', 'A', 0.05, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU10A003', 'Khalid Saif Al-Hinai', 'خالد سيف الهنائي', 'male', '2010-11-10', '10', 'A', 0.45, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU10A004', 'Faisal Abdullah Al-Ghamdi', 'فيصل عبدالله الغامدي', 'male', '2010-05-18', '10', 'A', 0.10, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU10A005', 'Omar Abdullah Al-Lawati', 'عمر عبدالله اللواتي', 'male', '2010-09-25', '10', 'A', 0.20, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU10A006', 'Mahmoud Hassan Abdel-Aziz', 'محمود حسن عبدالعزيز', 'male', '2010-04-12', '10', 'A', 0.12, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU10A007', 'Sultan Rashid Al-Busaidi', 'سلطان راشد البوسعيدي', 'male', '2010-08-30', '10', 'A', 0.18, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU10A008', 'Turki Nasser Al-Otaibi', 'تركي ناصر العتيبي', 'male', '2010-06-05', '10', 'A', 0.22, true, 'ADMIN-USER-UUID'::UUID),
--   
--   -- Grade 11A Students (Boys only - Mixed nationalities)
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU11A001', 'Youssef Ahmed Farouk', 'يوسف أحمد فاروق', 'male', '2009-02-14', '11', 'A', 0.08, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU11A002', 'Hamza Youssef Al-Busaidi', 'حمزة يوسف البوسعيدي', 'male', '2009-06-30', '11', 'A', 0.25, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU11A003', 'Khaled Ibrahim Al-Habsi', 'خالد إبراهيم الحبسي', 'male', '2009-10-12', '11', 'A', 0.12, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU11A004', 'Tariq Rashid Al-Amri', 'طارق راشد العامري', 'male', '2009-04-08', '11', 'A', 0.35, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU11A005', 'Abdulrahman Khalid Al-Zadjali', 'عبدالرحمن خالد الزدجالي', 'male', '2009-08-20', '11', 'A', 0.06, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU11A006', 'Karim Mostafa El-Sayed', 'كريم مصطفى السيد', 'male', '2009-03-17', '11', 'A', 0.14, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU11A007', 'Saud Mohammed Al-Qahtani', 'سعود محمد القحطاني', 'male', '2009-09-22', '11', 'A', 0.19, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU11A008', 'Zaid Salem Al-Kindi', 'زيد سالم الكندي', 'male', '2009-05-11', '11', 'A', 0.11, true, 'ADMIN-USER-UUID'::UUID),
--   
--   -- Grade 12A Students (Boys only - Mixed nationalities)
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU12A001', 'Hassan Hamad Al-Ghafri', 'حسن حمد الغافري', 'male', '2008-01-10', '12', 'A', 0.18, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU12A002', 'Saeed Nasser Al-Balushi', 'سعيد ناصر البلوشي', 'male', '2008-05-22', '12', 'A', 0.40, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU12A003', 'Amr Salim Al-Harthi', 'عمرو سالم الحارثي', 'male', '2008-09-15', '12', 'A', 0.09, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU12A004', 'Majid Fahad Al-Siyabi', 'ماجد فهد السيابي', 'male', '2008-03-28', '12', 'A', 0.28, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU12A005', 'Waleed Jamal Al-Rawahi', 'وليد جمال الرواحي', 'male', '2008-07-05', '12', 'A', 0.14, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU12A006', 'Omar Adel Mansour', 'عمر عادل منصور', 'male', '2008-02-19', '12', 'A', 0.21, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU12A007', 'Fahad Saad Al-Shammari', 'فهد سعد الشمري', 'male', '2008-11-08', '12', 'A', 0.16, true, 'ADMIN-USER-UUID'::UUID),
--   ('550e8400-e29b-41d4-a716-446655440000'::UUID, 'STU12A008', 'Talal Mansour Al-Balushi', 'طلال منصور البلوشي', 'male', '2008-06-14', '12', 'A', 0.13, true, 'ADMIN-USER-UUID'::UUID);

-- ============================================================================
-- CLASS SESSIONS (Schedule for each grade/section with teachers)
-- ============================================================================
-- NOTE: This section requires teachers to be created first in the users table.
-- Uncomment and update teacher UUIDs after creating auth users.
--
-- EXAMPLE: After creating teachers in auth and users table, run:
--
-- DO $$
-- DECLARE
--   school_uuid UUID := '550e8400-e29b-41d4-a716-446655440000'::UUID;
--   arabic1_teacher UUID := 'UUID-OF-محمد-محمد-صبح'::UUID;  -- Get from users table
--   english_teacher UUID := 'UUID-OF-احمد-محمد-صبح'::UUID;  -- Get from users table
--   arabic2_teacher UUID := 'UUID-OF-ماجد-الحسيني'::UUID;   -- Get from users table
--   
--   student_rec RECORD;
-- BEGIN
--   -- Create class sessions for Grade 10A (Arabic with محمد محمد صبح, English with احمد محمد صبح)
--   INSERT INTO class_sessions (school_id, teacher_id, subject_name_en, subject_name_ar, grade, section, day_of_week, period_number, is_active)
--   VALUES 
--     -- Grade 10A - Sunday (8 periods)
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '10', 'A', 0, 1, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '10', 'A', 0, 2, true),
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '10', 'A', 0, 3, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '10', 'A', 0, 5, true),
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '10', 'A', 0, 6, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '10', 'A', 0, 7, true),
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '10', 'A', 0, 8, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '10', 'A', 0, 9, true),
--     
--     -- Grade 10A - Monday (8 periods)
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '10', 'A', 1, 1, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '10', 'A', 1, 2, true),
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '10', 'A', 1, 3, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '10', 'A', 1, 5, true),
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '10', 'A', 1, 6, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '10', 'A', 1, 7, true),
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '10', 'A', 1, 8, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '10', 'A', 1, 9, true),
--   
--     -- Grade 11A - Tuesday (8 periods)
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '11', 'A', 2, 1, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '11', 'A', 2, 2, true),
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '11', 'A', 2, 3, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '11', 'A', 2, 5, true),
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '11', 'A', 2, 6, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '11', 'A', 2, 7, true),
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '11', 'A', 2, 8, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '11', 'A', 2, 9, true),
--     
--     -- Grade 11A - Wednesday (8 periods)
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '11', 'A', 3, 1, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '11', 'A', 3, 2, true),
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '11', 'A', 3, 3, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '11', 'A', 3, 5, true),
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '11', 'A', 3, 6, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '11', 'A', 3, 7, true),
--     (school_uuid, arabic1_teacher, 'Arabic Language', 'اللغة العربية', '11', 'A', 3, 8, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '11', 'A', 3, 9, true),
--   
--     -- Grade 12A - Thursday (8 periods)
--     (school_uuid, arabic2_teacher, 'Arabic Language', 'اللغة العربية', '12', 'A', 4, 1, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '12', 'A', 4, 2, true),
--     (school_uuid, arabic2_teacher, 'Arabic Language', 'اللغة العربية', '12', 'A', 4, 3, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '12', 'A', 4, 5, true),
--     (school_uuid, arabic2_teacher, 'Arabic Language', 'اللغة العربية', '12', 'A', 4, 6, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '12', 'A', 4, 7, true),
--     (school_uuid, arabic2_teacher, 'Arabic Language', 'اللغة العربية', '12', 'A', 4, 8, true),
--     (school_uuid, english_teacher, 'English Language', 'اللغة الإنجليزية', '12', 'A', 4, 9, true);
--   
--   -- Enroll Grade 10A students in their sessions
--   FOR student_rec IN 
--     SELECT id FROM students WHERE school_id = school_uuid AND grade = '10' AND section = 'A'
--   LOOP
--     INSERT INTO class_session_students (session_id, student_id)
--     SELECT id, student_rec.id FROM class_sessions 
--     WHERE school_id = school_uuid AND grade = '10' AND section = 'A';
--   END LOOP;
--   
--   -- Enroll Grade 11A students in their sessions
--   FOR student_rec IN 
--     SELECT id FROM students WHERE school_id = school_uuid AND grade = '11' AND section = 'A'
--   LOOP
--     INSERT INTO class_session_students (session_id, student_id)
--     SELECT id, student_rec.id FROM class_sessions 
--     WHERE school_id = school_uuid AND grade = '11' AND section = 'A';
--   END LOOP;
--   
--   -- Enroll Grade 12A students in their sessions
--   FOR student_rec IN 
--     SELECT id FROM students WHERE school_id = school_uuid AND grade = '12' AND section = 'A'
--   LOOP
--     INSERT INTO class_session_students (session_id, student_id)
--     SELECT id, student_rec.id FROM class_sessions 
--     WHERE school_id = school_uuid AND grade = '12' AND section = 'A';
--   END LOOP;
--   
-- END $$;
--
-- ============================================================================

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Check schools
-- SELECT * FROM schools;

-- Check exit destinations
-- SELECT * FROM exit_destinations ORDER BY id;

-- Check schedule templates
-- SELECT * FROM schedule_templates ORDER BY period_number;

-- Check users (will be empty until Supabase Auth users are created)
-- SELECT * FROM users;

-- Check students (will be empty until imported)
-- SELECT * FROM students;
