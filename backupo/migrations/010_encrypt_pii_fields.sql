-- ============================================
-- PHASE 4: Encrypt PII Fields
-- ============================================
-- Fixes: Issue #15, #16, #17
-- Risk: VERY HIGH (requires KMS setup, data migration)
-- Rollback: See bottom of file

-- ============================================
-- CRITICAL WARNING
-- ============================================

/*
This migration encrypts Personally Identifiable Information (PII).

PREREQUISITES:
1. External KMS setup (AWS KMS, HashiCorp Vault, or similar)
2. Encryption keys generated and stored in KMS
3. Application code updated to encrypt/decrypt on read/write
4. Backup of all data before migration
5. Compliance review completed

DO NOT RUN WITHOUT:
- KMS infrastructure ready
- Encryption library integrated in app
- Performance testing completed
- Rollback plan tested
- Legal/compliance approval

ESTIMATED DOWNTIME: 4-8 hours for large databases
*/

-- ============================================
-- 1. Install pgcrypto extension
-- ============================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================
-- 2. Create encryption configuration table
-- ============================================

CREATE TABLE IF NOT EXISTS encryption_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  field_name VARCHAR(100) UNIQUE NOT NULL,
  table_name VARCHAR(100) NOT NULL,
  encryption_algorithm VARCHAR(50) DEFAULT 'aes-256-gcm',
  key_rotation_days INTEGER DEFAULT 90,
  is_searchable BOOLEAN DEFAULT false,
  last_key_rotation TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert PII field configurations
INSERT INTO encryption_config (field_name, table_name, is_searchable)
VALUES
  ('full_name_ar', 'students', true),
  ('full_name_en', 'students', true),
  ('full_name_ar', 'teachers', true),
  ('full_name_en', 'teachers', true),
  ('phone', 'teachers', true),
  ('email', 'users', true),
  ('user_ip_address', 'audit_trail', false),
  ('user_agent', 'audit_trail', false),
  ('ip_address', 'security_events', false)
ON CONFLICT (field_name) DO NOTHING;

-- ============================================
-- 3. Create KMS integration functions
-- ============================================

-- Placeholder for KMS integration
-- Replace with actual KMS API calls

CREATE OR REPLACE FUNCTION kms_encrypt(
  plaintext TEXT,
  key_id TEXT DEFAULT 'default'
)
RETURNS BYTEA AS $$
DECLARE
  encrypted_data BYTEA;
BEGIN
  -- PLACEHOLDER: Replace with actual KMS API call
  -- Example: AWS KMS, HashiCorp Vault, etc.
  
  -- For now, use pgcrypto (NOT PRODUCTION READY)
  -- In production, this should call external KMS
  encrypted_data := pgp_sym_encrypt(
    plaintext,
    current_setting('app.encryption_key', true)
  );
  
  RETURN encrypted_data;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION kms_decrypt(
  encrypted_data BYTEA,
  key_id TEXT DEFAULT 'default'
)
RETURNS TEXT AS $$
DECLARE
  plaintext TEXT;
BEGIN
  -- PLACEHOLDER: Replace with actual KMS API call
  
  -- For now, use pgcrypto (NOT PRODUCTION READY)
  plaintext := pgp_sym_decrypt(
    encrypted_data,
    current_setting('app.encryption_key', true)
  );
  
  RETURN plaintext;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Decryption failed: %', SQLERRM;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 4. Create searchable encryption functions
-- ============================================

-- Generate deterministic hash for searchable fields
CREATE OR REPLACE FUNCTION generate_search_hash(plaintext TEXT)
RETURNS TEXT AS $$
BEGIN
  -- Use HMAC for deterministic hashing
  RETURN encode(
    hmac(
      plaintext,
      current_setting('app.search_key', true),
      'sha256'
    ),
    'hex'
  );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================
-- 5. Migrate students table
-- ============================================

-- Add encrypted columns
ALTER TABLE students 
  ADD COLUMN IF NOT EXISTS full_name_ar_encrypted BYTEA,
  ADD COLUMN IF NOT EXISTS full_name_ar_hash TEXT,
  ADD COLUMN IF NOT EXISTS full_name_en_encrypted BYTEA,
  ADD COLUMN IF NOT EXISTS full_name_en_hash TEXT;

-- Create indexes on hash columns for searching
CREATE INDEX IF NOT EXISTS idx_students_name_ar_hash ON students(full_name_ar_hash);
CREATE INDEX IF NOT EXISTS idx_students_name_en_hash ON students(full_name_en_hash);

-- Encrypt existing data (run in batches)
/*
DO $$
DECLARE
  batch_size INTEGER := 1000;
  offset_val INTEGER := 0;
  total_rows INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_rows FROM students;
  
  WHILE offset_val < total_rows LOOP
    UPDATE students
    SET 
      full_name_ar_encrypted = kms_encrypt(full_name_ar),
      full_name_ar_hash = generate_search_hash(full_name_ar),
      full_name_en_encrypted = kms_encrypt(full_name_en),
      full_name_en_hash = generate_search_hash(full_name_en)
    WHERE id IN (
      SELECT id FROM students
      ORDER BY id
      LIMIT batch_size OFFSET offset_val
    )
    AND full_name_ar_encrypted IS NULL;
    
    offset_val := offset_val + batch_size;
    RAISE NOTICE 'Encrypted % of % students', offset_val, total_rows;
    
    -- Commit batch
    COMMIT;
  END LOOP;
END $$;
*/

-- ============================================
-- 6. Migrate teachers table
-- ============================================

ALTER TABLE teachers 
  ADD COLUMN IF NOT EXISTS full_name_ar_encrypted BYTEA,
  ADD COLUMN IF NOT EXISTS full_name_ar_hash TEXT,
  ADD COLUMN IF NOT EXISTS full_name_en_encrypted BYTEA,
  ADD COLUMN IF NOT EXISTS full_name_en_hash TEXT,
  ADD COLUMN IF NOT EXISTS phone_encrypted BYTEA,
  ADD COLUMN IF NOT EXISTS phone_hash TEXT;

CREATE INDEX IF NOT EXISTS idx_teachers_name_ar_hash ON teachers(full_name_ar_hash);
CREATE INDEX IF NOT EXISTS idx_teachers_name_en_hash ON teachers(full_name_en_hash);
CREATE INDEX IF NOT EXISTS idx_teachers_phone_hash ON teachers(phone_hash);

-- ============================================
-- 7. Migrate users table
-- ============================================

ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS email_encrypted BYTEA,
  ADD COLUMN IF NOT EXISTS email_hash TEXT,
  ADD COLUMN IF NOT EXISTS full_name_ar_encrypted BYTEA,
  ADD COLUMN IF NOT EXISTS full_name_en_encrypted BYTEA;

CREATE INDEX IF NOT EXISTS idx_users_email_hash ON users(email_hash);

-- ============================================
-- 8. Create encrypted views for app access
-- ============================================

-- Students view with decrypted data
CREATE OR REPLACE VIEW students_decrypted AS
SELECT 
  id,
  school_id,
  class_id,
  kms_decrypt(full_name_ar_encrypted) as full_name_ar,
  kms_decrypt(full_name_en_encrypted) as full_name_en,
  grade,
  section,
  gender,
  card_type,
  pulse_uuid,
  risk_score,
  attendance_status,
  last_scan_at,
  is_active,
  created_at,
  updated_at
FROM students;

-- Teachers view with decrypted data
CREATE OR REPLACE VIEW teachers_decrypted AS
SELECT 
  id,
  school_id,
  user_id,
  kms_decrypt(full_name_ar_encrypted) as full_name_ar,
  kms_decrypt(full_name_en_encrypted) as full_name_en,
  username,
  kms_decrypt(phone_encrypted) as phone,
  role,
  active,
  created_at,
  updated_at
FROM teachers;

-- ============================================
-- 9. Create search functions
-- ============================================

-- Search students by name (uses hash)
CREATE OR REPLACE FUNCTION search_students_by_name(
  search_term TEXT,
  p_school_id UUID
)
RETURNS TABLE (
  id UUID,
  full_name_ar TEXT,
  full_name_en TEXT,
  grade INTEGER,
  section VARCHAR
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    s.id,
    kms_decrypt(s.full_name_ar_encrypted) as full_name_ar,
    kms_decrypt(s.full_name_en_encrypted) as full_name_en,
    s.grade,
    s.section
  FROM students s
  WHERE s.school_id = p_school_id
    AND (
      s.full_name_ar_hash = generate_search_hash(search_term) OR
      s.full_name_en_hash = generate_search_hash(search_term)
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 10. Create audit logging for PII access
-- ============================================

CREATE TABLE IF NOT EXISTS pii_access_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  table_name VARCHAR(100) NOT NULL,
  record_id UUID NOT NULL,
  field_name VARCHAR(100) NOT NULL,
  access_type VARCHAR(20) NOT NULL, -- 'read', 'write', 'search'
  ip_address INET,
  user_agent TEXT,
  accessed_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Index for compliance queries
  INDEX idx_pii_access_user (user_id, accessed_at DESC),
  INDEX idx_pii_access_record (table_name, record_id, accessed_at DESC)
);

-- Function to log PII access
CREATE OR REPLACE FUNCTION log_pii_access(
  p_table_name VARCHAR,
  p_record_id UUID,
  p_field_name VARCHAR,
  p_access_type VARCHAR
)
RETURNS void AS $$
BEGIN
  INSERT INTO pii_access_log (
    user_id,
    table_name,
    record_id,
    field_name,
    access_type,
    ip_address
  )
  VALUES (
    auth.uid(),
    p_table_name,
    p_record_id,
    p_field_name,
    p_access_type,
    inet_client_addr()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 11. Create triggers for automatic encryption
-- ============================================

-- Trigger function for students
CREATE OR REPLACE FUNCTION encrypt_student_pii()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.full_name_ar IS NOT NULL AND NEW.full_name_ar != OLD.full_name_ar THEN
    NEW.full_name_ar_encrypted := kms_encrypt(NEW.full_name_ar);
    NEW.full_name_ar_hash := generate_search_hash(NEW.full_name_ar);
  END IF;
  
  IF NEW.full_name_en IS NOT NULL AND NEW.full_name_en != OLD.full_name_en THEN
    NEW.full_name_en_encrypted := kms_encrypt(NEW.full_name_en);
    NEW.full_name_en_hash := generate_search_hash(NEW.full_name_en);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger
DROP TRIGGER IF EXISTS trigger_encrypt_student_pii ON students;
CREATE TRIGGER trigger_encrypt_student_pii
  BEFORE INSERT OR UPDATE ON students
  FOR EACH ROW
  EXECUTE FUNCTION encrypt_student_pii();

-- ============================================
-- 12. Key rotation function
-- ============================================

CREATE OR REPLACE FUNCTION rotate_encryption_keys()
RETURNS void AS $$
DECLARE
  config_record RECORD;
BEGIN
  FOR config_record IN 
    SELECT * FROM encryption_config 
    WHERE last_key_rotation IS NULL 
       OR last_key_rotation < NOW() - (key_rotation_days || ' days')::INTERVAL
  LOOP
    -- Re-encrypt all records with new key
    -- This is a placeholder - implement based on your KMS
    RAISE NOTICE 'Rotating keys for %.%', config_record.table_name, config_record.field_name;
    
    -- Update rotation timestamp
    UPDATE encryption_config
    SET last_key_rotation = NOW()
    WHERE id = config_record.id;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- VALIDATION QUERIES
-- ============================================

-- Check encryption status
SELECT 
  'students' as table_name,
  COUNT(*) as total_records,
  COUNT(full_name_ar_encrypted) as encrypted_ar,
  COUNT(full_name_en_encrypted) as encrypted_en
FROM students
UNION ALL
SELECT 
  'teachers',
  COUNT(*),
  COUNT(full_name_ar_encrypted),
  COUNT(full_name_en_encrypted)
FROM teachers;

-- Test encryption/decryption
SELECT 
  id,
  full_name_en as original,
  kms_decrypt(full_name_en_encrypted) as decrypted,
  full_name_en = kms_decrypt(full_name_en_encrypted) as matches
FROM students
LIMIT 5;

-- Check PII access logs
SELECT 
  user_id,
  table_name,
  field_name,
  access_type,
  COUNT(*) as access_count
FROM pii_access_log
WHERE accessed_at >= NOW() - INTERVAL '24 hours'
GROUP BY user_id, table_name, field_name, access_type
ORDER BY access_count DESC;

-- ============================================
-- CLEANUP (after migration verified)
-- ============================================

/*
-- Drop plaintext columns (ONLY after app fully migrated)
ALTER TABLE students DROP COLUMN IF EXISTS full_name_ar;
ALTER TABLE students DROP COLUMN IF EXISTS full_name_en;
ALTER TABLE teachers DROP COLUMN IF EXISTS full_name_ar;
ALTER TABLE teachers DROP COLUMN IF EXISTS full_name_en;
ALTER TABLE teachers DROP COLUMN IF EXISTS phone;
ALTER TABLE users DROP COLUMN IF EXISTS email;
ALTER TABLE users DROP COLUMN IF EXISTS full_name_ar;
ALTER TABLE users DROP COLUMN IF EXISTS full_name_en;

-- Rename encrypted columns to original names
ALTER TABLE students RENAME COLUMN full_name_ar_encrypted TO full_name_ar;
ALTER TABLE students RENAME COLUMN full_name_en_encrypted TO full_name_en;
-- ... repeat for other tables
*/

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

/*
-- Drop encrypted columns
ALTER TABLE students DROP COLUMN IF EXISTS full_name_ar_encrypted;
ALTER TABLE students DROP COLUMN IF EXISTS full_name_ar_hash;
ALTER TABLE students DROP COLUMN IF EXISTS full_name_en_encrypted;
ALTER TABLE students DROP COLUMN IF EXISTS full_name_en_hash;
ALTER TABLE teachers DROP COLUMN IF EXISTS full_name_ar_encrypted;
ALTER TABLE teachers DROP COLUMN IF EXISTS full_name_ar_hash;
ALTER TABLE teachers DROP COLUMN IF EXISTS full_name_en_encrypted;
ALTER TABLE teachers DROP COLUMN IF EXISTS full_name_en_hash;
ALTER TABLE teachers DROP COLUMN IF EXISTS phone_encrypted;
ALTER TABLE teachers DROP COLUMN IF EXISTS phone_hash;
ALTER TABLE users DROP COLUMN IF EXISTS email_encrypted;
ALTER TABLE users DROP COLUMN IF EXISTS email_hash;
ALTER TABLE users DROP COLUMN IF EXISTS full_name_ar_encrypted;
ALTER TABLE users DROP COLUMN IF EXISTS full_name_en_encrypted;

-- Drop views
DROP VIEW IF EXISTS students_decrypted;
DROP VIEW IF EXISTS teachers_decrypted;

-- Drop functions
DROP FUNCTION IF EXISTS kms_encrypt(TEXT, TEXT);
DROP FUNCTION IF EXISTS kms_decrypt(BYTEA, TEXT);
DROP FUNCTION IF EXISTS generate_search_hash(TEXT);
DROP FUNCTION IF EXISTS search_students_by_name(TEXT, UUID);
DROP FUNCTION IF EXISTS log_pii_access(VARCHAR, UUID, VARCHAR, VARCHAR);
DROP FUNCTION IF EXISTS encrypt_student_pii();
DROP FUNCTION IF EXISTS rotate_encryption_keys();

-- Drop triggers
DROP TRIGGER IF EXISTS trigger_encrypt_student_pii ON students;

-- Drop tables
DROP TABLE IF EXISTS encryption_config;
DROP TABLE IF EXISTS pii_access_log;
*/

-- ============================================
-- NOTES
-- ============================================

/*
ENCRYPTION STRATEGY:

1. Field-Level Encryption:
   - Encrypt sensitive fields at rest
   - Decrypt only when needed
   - Use KMS for key management

2. Searchable Encryption:
   - Store deterministic hash for exact match searches
   - Cannot do LIKE queries on encrypted data
   - Trade-off: searchability vs security

3. Key Rotation:
   - Rotate keys every 90 days
   - Re-encrypt data with new keys
   - Keep old keys for decryption during transition

4. Access Logging:
   - Log every PII access
   - Required for GDPR/compliance
   - Audit trail for security incidents

5. Performance Impact:
   - Encryption/decryption adds ~10-50ms per operation
   - Use caching to minimize impact
   - Consider encrypting only most sensitive fields

COMPLIANCE:
- GDPR Article 32: Security of processing
- HIPAA: Encryption of ePHI
- PCI DSS: Encryption of cardholder data
- Local data protection laws

ALTERNATIVES:
- Application-level encryption (recommended for most cases)
- Transparent Data Encryption (TDE) at database level
- Column-level encryption with database native features
*/
