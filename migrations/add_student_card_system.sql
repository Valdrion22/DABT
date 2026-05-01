-- Add student card token and print tracking
-- Date: 2026-04-27

-- Add card fields to students table
ALTER TABLE students
ADD COLUMN IF NOT EXISTS card_token TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS card_issued_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS card_printed_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS card_printed_by UUID REFERENCES users(id);

-- Create index on card_token for fast lookups
CREATE INDEX IF NOT EXISTS idx_students_card_token ON students(card_token) WHERE card_token IS NOT NULL;

-- Create card_print_log table
CREATE TABLE IF NOT EXISTS card_print_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  printed_by UUID NOT NULL REFERENCES users(id),
  printed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  print_type TEXT NOT NULL CHECK (print_type IN ('single', 'selected', 'class', 'bulk')),
  language TEXT NOT NULL CHECK (language IN ('ar', 'en')),
  card_version INTEGER NOT NULL DEFAULT 1,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for card_print_log
CREATE INDEX IF NOT EXISTS idx_card_print_log_school_id ON card_print_log(school_id);
CREATE INDEX IF NOT EXISTS idx_card_print_log_student_id ON card_print_log(student_id);
CREATE INDEX IF NOT EXISTS idx_card_print_log_printed_by ON card_print_log(printed_by);
CREATE INDEX IF NOT EXISTS idx_card_print_log_printed_at ON card_print_log(printed_at DESC);

-- Enable RLS on card_print_log
ALTER TABLE card_print_log ENABLE ROW LEVEL SECURITY;

-- RLS policy: Users can only access logs from their school
CREATE POLICY "Users can view card print logs from their school"
  ON card_print_log
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

-- RLS policy: Student affairs can insert print logs
CREATE POLICY "Student affairs can insert card print logs"
  ON card_print_log
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role = 'student_affairs'
    )
  );

-- Function to generate secure card token
CREATE OR REPLACE FUNCTION generate_card_token(student_id_param INTEGER)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  token TEXT;
  exists_check INTEGER;
BEGIN
  -- Generate unique token with format: CARD-{random}-{student_id}
  LOOP
    token := 'CARD-' || encode(gen_random_bytes(8), 'hex') || '-' || student_id_param::TEXT;
    
    -- Check if token already exists
    SELECT COUNT(*) INTO exists_check
    FROM students
    WHERE card_token = token;
    
    EXIT WHEN exists_check = 0;
  END LOOP;
  
  RETURN token;
END;
$$;

-- Function to ensure student has card token
CREATE OR REPLACE FUNCTION ensure_card_token()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Generate token if not exists
  IF NEW.card_token IS NULL THEN
    NEW.card_token := generate_card_token(NEW.id);
    NEW.card_issued_at := NOW();
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger to auto-generate card token on insert
DROP TRIGGER IF EXISTS trigger_ensure_card_token ON students;
CREATE TRIGGER trigger_ensure_card_token
  BEFORE INSERT ON students
  FOR EACH ROW
  EXECUTE FUNCTION ensure_card_token();

-- Backfill existing students with card tokens
DO $$
DECLARE
  student_record RECORD;
BEGIN
  FOR student_record IN 
    SELECT id FROM students WHERE card_token IS NULL
  LOOP
    UPDATE students
    SET 
      card_token = generate_card_token(student_record.id),
      card_issued_at = NOW()
    WHERE id = student_record.id;
  END LOOP;
END $$;

-- Grant permissions
GRANT SELECT ON card_print_log TO authenticated;
GRANT INSERT ON card_print_log TO authenticated;

COMMENT ON TABLE card_print_log IS 'Tracks all student card printing activities';
COMMENT ON COLUMN students.card_token IS 'Unique secure token encoded in QR code';
COMMENT ON COLUMN students.card_issued_at IS 'When card token was first generated';
COMMENT ON COLUMN students.card_printed_at IS 'Last time card was printed';
COMMENT ON COLUMN students.card_printed_by IS 'User who last printed the card';
