-- Add school grade configuration
-- Schools can define which grades they have (e.g., 1-12, 7-12, 1-6)

-- 1. Add grade configuration to schools table
ALTER TABLE schools
ADD COLUMN IF NOT EXISTS min_grade INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS max_grade INTEGER DEFAULT 12;

-- 2. Add check constraint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'check_grade_range'
      AND conrelid = 'public.schools'::regclass
  ) THEN
    ALTER TABLE schools
    ADD CONSTRAINT check_grade_range CHECK (min_grade >= 1 AND max_grade <= 12 AND min_grade <= max_grade);
  END IF;
END $$;

-- 3. Update existing schools to have full range (1-12) by default
UPDATE schools
SET min_grade = 1, max_grade = 12
WHERE min_grade IS NULL OR max_grade IS NULL;

-- 4. Add comment
COMMENT ON COLUMN schools.min_grade IS 'Minimum grade level in school (e.g., 1 for elementary, 7 for middle school)';
COMMENT ON COLUMN schools.max_grade IS 'Maximum grade level in school (e.g., 6 for elementary, 12 for high school)';

-- 5. Create function to get school grades
CREATE OR REPLACE FUNCTION get_school_grades(p_school_id UUID)
RETURNS TABLE(grade INTEGER) AS $$
BEGIN
  RETURN QUERY
  SELECT generate_series(s.min_grade, s.max_grade) AS grade
  FROM schools s
  WHERE s.id = p_school_id;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 6. Create function to validate student grade
CREATE OR REPLACE FUNCTION validate_student_grade()
RETURNS TRIGGER AS $$
DECLARE
  v_min_grade INTEGER;
  v_max_grade INTEGER;
BEGIN
  -- Get school grade range
  SELECT min_grade, max_grade INTO v_min_grade, v_max_grade
  FROM schools
  WHERE id = NEW.school_id;
  
  -- Validate grade is within school range (cast varchar to integer)
  IF NEW.grade::integer < v_min_grade OR NEW.grade::integer > v_max_grade THEN
    RAISE EXCEPTION 'Grade % is outside school range (%-%)' , NEW.grade, v_min_grade, v_max_grade;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 7. Add trigger to validate student grades
DROP TRIGGER IF EXISTS trigger_validate_student_grade ON students;
CREATE TRIGGER trigger_validate_student_grade
  BEFORE INSERT OR UPDATE OF grade ON students
  FOR EACH ROW
  EXECUTE FUNCTION validate_student_grade();

COMMENT ON FUNCTION get_school_grades IS 'Returns array of valid grades for a school based on min_grade and max_grade';
COMMENT ON FUNCTION validate_student_grade IS 'Validates student grade is within school grade range';
