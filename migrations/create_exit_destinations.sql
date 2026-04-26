-- Populate exit_destinations table with default destinations
-- Table already exists - just insert missing rows

-- Insert ALL destinations from frontend step-2-destination.tsx
-- Use exact enum values: restroom, clinic, office, library, lab, sports, other
INSERT INTO exit_destinations (id, name_en, name_ar, category, icon) VALUES
  -- Learning Areas
  ('classroom', 'Classroom', 'الفصل الدراسي', 'other', '🏫'),
  ('science_lab', 'Science Lab', 'مختبر العلوم', 'lab', '🔬'),
  ('computer_lab', 'Computer Lab', 'مختبر الحاسوب', 'lab', '💻'),
  ('language_lab', 'Language Lab', 'مختبر اللغات', 'lab', '🗣️'),
  ('resource_center', 'Learning Resource Center', 'مركز مصادر التعلم', 'library', '📖'),
  
  -- Activities & Creative Spaces
  ('art_room', 'Art Room', 'غرفة الفنون', 'other', '🎨'),
  ('music_room', 'Music Room', 'غرفة الموسيقى', 'other', '🎵'),
  ('theater', 'School Theater', 'المسرح المدرسي', 'other', '🎭'),
  
  -- Sports Areas
  ('football_field', 'Football Field', 'ملعب كرة القدم', 'sports', '⚽'),
  ('basketball_court', 'Basketball Court', 'ملعب كرة السلة', 'sports', '🏀'),
  ('volleyball_court', 'Volleyball Court', 'ملعب الكرة الطائرة', 'sports', '🏐'),
  
  -- Daily Services
  ('cafeteria', 'Cafeteria', 'الكافتيريا', 'other', '🍽️'),
  ('restroom', 'Restroom', 'دورة المياه', 'restroom', '🚻'),
  ('clinic', 'School Clinic', 'العيادة', 'clinic', '🏥'),
  
  -- Administrative Areas
  ('principal_office', 'Principal Office', 'مكتب المدير', 'office', '👔'),
  ('vice_principal_office', 'Vice Principal Office', 'مكتب الوكيل', 'office', '📋'),
  ('teachers_room', 'Teachers Room', 'غرفة المعلمين', 'office', '👨‍🏫'),
  ('student_affairs', 'Student Affairs Office', 'شؤون الطلاب', 'office', '📝'),
  
  -- Special Cases
  ('going_to_teacher', 'Going to a Teacher', 'الذهاب إلى معلم', 'other', '👨‍🏫'),
  ('home', 'Going Home', 'المنزل', 'other', '🏠'),
  
  -- Legacy/fallback
  ('library', 'Library', 'المكتبة', 'library', '📚'),
  ('office', 'Office', 'المكتب', 'office', '🏢'),
  ('other', 'Other', 'أخرى', 'other', '📍')
ON CONFLICT (id) DO NOTHING;

-- RLS policies (skip if already exist)
DO $$ 
BEGIN
  -- Enable RLS if not already enabled
  ALTER TABLE exit_destinations ENABLE ROW LEVEL SECURITY;
  
  -- Create policies only if they don't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'exit_destinations' 
    AND policyname = 'Anyone can view destinations'
  ) THEN
    CREATE POLICY "Anyone can view destinations"
    ON exit_destinations
    FOR SELECT
    TO authenticated
    USING (true);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'exit_destinations' 
    AND policyname = 'Admins can manage destinations'
  ) THEN
    CREATE POLICY "Admins can manage destinations"
    ON exit_destinations
    FOR ALL
    TO authenticated
    USING (
      EXISTS (
        SELECT 1 FROM users
        WHERE users.id = auth.uid()
        AND users.role = 'admin'
        AND users.is_active = true
      )
    );
  END IF;
END $$;
