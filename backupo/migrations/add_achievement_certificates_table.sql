-- ============================================================
-- ADD ACHIEVEMENT CERTIFICATES TABLE
-- ============================================================
-- Stores achievement certificates issued to students
-- Based on honorable behavior incidents
-- Principals can issue certificates for recognition
-- ============================================================

BEGIN;

-- Create achievement certificates table
CREATE TABLE IF NOT EXISTS achievement_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  certificate_type TEXT NOT NULL,
  certificate_number TEXT,
  title TEXT NOT NULL,
  title_ar TEXT,
  description TEXT,
  description_ar TEXT,
  based_on_incidents UUID[] DEFAULT '{}',
  issued_by UUID NOT NULL REFERENCES users(id),
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add metadata column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'achievement_certificates' 
    AND column_name = 'metadata'
  ) THEN
    ALTER TABLE achievement_certificates ADD COLUMN metadata JSONB DEFAULT '{}';
  END IF;
END $$;

-- Add comments
COMMENT ON TABLE achievement_certificates IS 'Achievement certificates issued to students for honorable behavior';
COMMENT ON COLUMN achievement_certificates.certificate_type IS 'Type: honorable_behavior, excellent_conduct, outstanding_student, etc.';
COMMENT ON COLUMN achievement_certificates.certificate_number IS 'Unique certificate number for official records';
COMMENT ON COLUMN achievement_certificates.based_on_incidents IS 'Array of behavior incident IDs this certificate is based on';
COMMENT ON COLUMN achievement_certificates.valid_until IS 'Certificate expiration date (optional)';
COMMENT ON COLUMN achievement_certificates.metadata IS 'Additional certificate data (signatures, seals, etc.)';

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_achievement_certificates_school 
  ON achievement_certificates(school_id, issued_at DESC);

CREATE INDEX IF NOT EXISTS idx_achievement_certificates_student 
  ON achievement_certificates(student_id, issued_at DESC);

CREATE INDEX IF NOT EXISTS idx_achievement_certificates_type 
  ON achievement_certificates(school_id, certificate_type, is_active);

CREATE INDEX IF NOT EXISTS idx_achievement_certificates_issued_by 
  ON achievement_certificates(issued_by, issued_at DESC);

-- Add RLS policies
ALTER TABLE achievement_certificates ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Principals can view all certificates" ON achievement_certificates;
DROP POLICY IF EXISTS "Principals can issue certificates" ON achievement_certificates;
DROP POLICY IF EXISTS "Principals can update certificates" ON achievement_certificates;
DROP POLICY IF EXISTS "Teachers can view certificates" ON achievement_certificates;

-- Principals can view all certificates in their school
CREATE POLICY "Principals can view all certificates" ON achievement_certificates
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'admin')
      AND is_active = true
    )
  );

-- Principals can issue certificates
CREATE POLICY "Principals can issue certificates" ON achievement_certificates
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role = 'principal'
      AND is_active = true
    )
  );

-- Principals can update certificates
CREATE POLICY "Principals can update certificates" ON achievement_certificates
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role = 'principal'
      AND is_active = true
    )
  )
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role = 'principal'
      AND is_active = true
    )
  );

-- Teachers can view certificates for their students
CREATE POLICY "Teachers can view certificates" ON achievement_certificates
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND is_active = true
    )
  );

-- Function to generate certificate number
CREATE OR REPLACE FUNCTION generate_certificate_number(
  p_school_id UUID,
  p_certificate_type TEXT
) RETURNS TEXT AS $$
DECLARE
  v_year TEXT;
  v_count INTEGER;
  v_number TEXT;
BEGIN
  v_year := TO_CHAR(NOW(), 'YYYY');
  
  -- Count certificates of this type this year
  SELECT COUNT(*) INTO v_count
  FROM achievement_certificates
  WHERE school_id = p_school_id
    AND certificate_type = p_certificate_type
    AND EXTRACT(YEAR FROM issued_at) = EXTRACT(YEAR FROM NOW());
  
  -- Format: CERT-TYPE-YEAR-NUMBER (e.g., CERT-HON-2026-001)
  v_number := 'CERT-' || 
              UPPER(LEFT(p_certificate_type, 3)) || '-' || 
              v_year || '-' || 
              LPAD((v_count + 1)::TEXT, 3, '0');
  
  RETURN v_number;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION generate_certificate_number IS 'Generate unique certificate number';

-- Trigger to auto-generate certificate number
CREATE OR REPLACE FUNCTION set_certificate_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.certificate_number IS NULL THEN
    NEW.certificate_number := generate_certificate_number(NEW.school_id, NEW.certificate_type);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_certificate_number ON achievement_certificates;
CREATE TRIGGER trigger_set_certificate_number
  BEFORE INSERT ON achievement_certificates
  FOR EACH ROW
  EXECUTE FUNCTION set_certificate_number();

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_achievement_certificates_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_achievement_certificates_updated_at ON achievement_certificates;
CREATE TRIGGER trigger_achievement_certificates_updated_at
  BEFORE UPDATE ON achievement_certificates
  FOR EACH ROW
  EXECUTE FUNCTION update_achievement_certificates_updated_at();

COMMIT;

DO $$
BEGIN
  RAISE NOTICE '✅ Created achievement_certificates table with RLS policies';
END $$;
