-- ============================================================================
-- DABT v2 - Supabase Schema Part 2: Core Tables
-- ============================================================================
-- Description: Schools, Users, Students - Foundation tables
-- Version: 1.0
-- Last Updated: 2026-04-16
-- ============================================================================

-- ============================================================================
-- SCHOOLS TABLE (Multi-Tenant Root)
-- ============================================================================

CREATE TABLE schools (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- School Information
  name_en VARCHAR(255) NOT NULL,
  name_ar VARCHAR(255) NOT NULL,
  logo_url TEXT,
  
  -- Settings
  timezone VARCHAR(50) DEFAULT 'Asia/Muscat',
  language VARCHAR(10) DEFAULT 'ar',
  
  -- Contact
  email VARCHAR(255),
  phone VARCHAR(50),
  address TEXT,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Audit
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT schools_name_en_not_empty CHECK (LENGTH(TRIM(name_en)) > 0),
  CONSTRAINT schools_name_ar_not_empty CHECK (LENGTH(TRIM(name_ar)) > 0)
);

COMMENT ON TABLE schools IS 'Multi-tenant root table - each school is isolated';
COMMENT ON COLUMN schools.id IS 'School UUID - used for tenant isolation';
COMMENT ON COLUMN schools.is_active IS 'Soft delete flag for schools';

-- ============================================================================
-- USERS TABLE (SECURITY-ENHANCED - Single Source of Truth)
-- ============================================================================
-- SECURITY DESIGN:
-- - Links to Supabase auth.users (id must match)
-- - Granular role-based access control
-- - Audit trail for all changes
-- - Account lockout capability
-- - Session tracking

CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Multi-Tenant (CRITICAL FOR ISOLATION)
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Role & Identity
  role user_role NOT NULL DEFAULT 'teacher',
  person_id INTEGER, -- Links to teacher/principal record if needed
  
  -- Personal Information
  email VARCHAR(255) NOT NULL UNIQUE,
  full_name_en VARCHAR(255) NOT NULL,
  full_name_ar VARCHAR(255) NOT NULL,
  photo_url TEXT,
  
  -- Contact (Less sensitive than student parent info)
  phone VARCHAR(50) CHECK (phone IS NULL OR phone ~ '^\+?[0-9\s\-\(\)]{8,20}$'),
  
  -- Security & Status
  is_active BOOLEAN DEFAULT true NOT NULL,
  is_locked BOOLEAN DEFAULT false NOT NULL, -- Account lockout for security
  locked_at TIMESTAMPTZ,
  locked_reason TEXT,
  last_login_at TIMESTAMPTZ,
  failed_login_attempts INTEGER DEFAULT 0 NOT NULL CHECK (failed_login_attempts >= 0),
  last_failed_login_at TIMESTAMPTZ,
  
  -- Preferences (Non-sensitive)
  preferred_language VARCHAR(10) DEFAULT 'ar' CHECK (preferred_language IN ('ar', 'en')),
  theme VARCHAR(20) DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'auto')),
  
  -- Audit Trail
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID REFERENCES users(id), -- Who created this user account
  
  -- Constraints
  CONSTRAINT users_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  CONSTRAINT users_full_name_en_not_empty CHECK (LENGTH(TRIM(full_name_en)) > 0),
  CONSTRAINT users_full_name_ar_not_empty CHECK (LENGTH(TRIM(full_name_ar)) > 0),
  CONSTRAINT users_locked_audit CHECK (
    (is_locked = false AND locked_at IS NULL) OR
    (is_locked = true AND locked_at IS NOT NULL)
  ),
  CONSTRAINT users_failed_attempts_limit CHECK (failed_login_attempts <= 10)
);

COMMENT ON TABLE users IS 'SECURITY: Single user table for ALL roles - links to auth.users with enhanced security';
COMMENT ON COLUMN users.id IS 'SECURITY: Must match auth.users.id - primary authentication link';
COMMENT ON COLUMN users.role IS 'RBAC: principal, assistant_principal, teacher, attendance_officer, student_affairs, activities_specialist, parent, staff, admin';
COMMENT ON COLUMN users.school_id IS 'SECURITY: Multi-tenant isolation - user belongs to ONE school ONLY';
COMMENT ON COLUMN users.is_locked IS 'SECURITY: Account lockout flag for security incidents';
COMMENT ON COLUMN users.failed_login_attempts IS 'SECURITY: Track failed login attempts for brute force protection';

-- ============================================================================
-- STUDENTS TABLE (SECURITY-ENHANCED)
-- ============================================================================
-- SECURITY DESIGN:
-- - Sensitive PII separated for potential encryption
-- - Parent contact info marked as sensitive
-- - Audit trail for all changes
-- - Strict constraints on data validity

CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  
  -- Multi-Tenant (CRITICAL FOR ISOLATION)
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  
  -- Identity
  person_id INTEGER, -- Could link to a persons table if needed
  student_id_number VARCHAR(50) NOT NULL, -- School-specific student ID (REQUIRED for security)
  
  -- Personal Information (SENSITIVE - Consider encryption at app level)
  full_name_en VARCHAR(255) NOT NULL,
  full_name_ar VARCHAR(255) NOT NULL,
  gender gender NOT NULL,
  date_of_birth DATE NOT NULL,
  photo_url TEXT, -- Store securely, validate URL format
  
  -- Academic (Non-sensitive)
  grade VARCHAR(10) NOT NULL CHECK (grade ~ '^[0-9]{1,2}$'), -- e.g., "10", "11", "12"
  section VARCHAR(10) NOT NULL CHECK (section ~ '^[A-Z]$'), -- e.g., "A", "B", "C"
  
  -- Risk Scoring (Calculated, not user-editable)
  risk_score DECIMAL(3,2) DEFAULT 0.00 CHECK (risk_score >= 0 AND risk_score <= 1),
  risk_explanation_ar TEXT,
  risk_last_calculated_at TIMESTAMPTZ,
  
  -- Status Tracking
  last_scan_at TIMESTAMPTZ,
  current_status VARCHAR(50) DEFAULT 'unknown' CHECK (current_status IN ('in-class', 'on-exit', 'absent', 'unknown')),
  
  -- Parent/Guardian Contact (HIGHLY SENSITIVE)
  -- SECURITY: This data should be encrypted at application level
  -- SECURITY: Access restricted via RLS to authorized roles only
  parent_name VARCHAR(255),
  parent_phone VARCHAR(50) CHECK (parent_phone IS NULL OR parent_phone ~ '^\+?[0-9\s\-\(\)]{8,20}$'),
  parent_email VARCHAR(255) CHECK (parent_email IS NULL OR parent_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  
  -- Emergency Contact (Additional security layer)
  emergency_contact_name VARCHAR(255),
  emergency_contact_phone VARCHAR(50) CHECK (emergency_contact_phone IS NULL OR emergency_contact_phone ~ '^\+?[0-9\s\-\(\)]{8,20}$'),
  emergency_contact_relationship VARCHAR(100),
  
  -- Status
  is_active BOOLEAN DEFAULT true NOT NULL,
  is_deleted BOOLEAN DEFAULT false NOT NULL, -- Soft delete for audit trail
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES users(id),
  
  -- Audit Trail (MANDATORY for sensitive data)
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID NOT NULL REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  
  -- Constraints
  CONSTRAINT students_full_name_en_not_empty CHECK (LENGTH(TRIM(full_name_en)) > 0),
  CONSTRAINT students_full_name_ar_not_empty CHECK (LENGTH(TRIM(full_name_ar)) > 0),
  CONSTRAINT students_grade_not_empty CHECK (LENGTH(TRIM(grade)) > 0),
  CONSTRAINT students_section_not_empty CHECK (LENGTH(TRIM(section)) > 0),
  CONSTRAINT students_dob_valid CHECK (date_of_birth <= CURRENT_DATE AND date_of_birth >= '1990-01-01'),
  CONSTRAINT students_dob_reasonable CHECK (date_of_birth >= CURRENT_DATE - INTERVAL '25 years'),
  CONSTRAINT students_unique_school_student_id UNIQUE (school_id, student_id_number),
  CONSTRAINT students_deleted_audit CHECK (
    (is_deleted = false AND deleted_at IS NULL AND deleted_by IS NULL) OR
    (is_deleted = true AND deleted_at IS NOT NULL AND deleted_by IS NOT NULL)
  )
);

COMMENT ON TABLE students IS 'Student records with enhanced security - PII protection and audit trail';
COMMENT ON COLUMN students.school_id IS 'SECURITY: Multi-tenant isolation key - NEVER expose cross-school';
COMMENT ON COLUMN students.student_id_number IS 'SECURITY: Required unique identifier per school';
COMMENT ON COLUMN students.parent_phone IS 'SENSITIVE: Parent contact - restrict access via RLS';
COMMENT ON COLUMN students.parent_email IS 'SENSITIVE: Parent email - restrict access via RLS';
COMMENT ON COLUMN students.risk_score IS 'Calculated risk score 0.0-1.0 - auto-updated, not user-editable';
COMMENT ON COLUMN students.current_status IS 'Real-time status: in-class, on-exit, absent, unknown';
COMMENT ON COLUMN students.is_deleted IS 'Soft delete flag - preserves audit trail';
COMMENT ON COLUMN students.created_by IS 'AUDIT: User who created this record';

-- ============================================================================
-- SECURITY-ENHANCED INDEXES FOR CORE TABLES
-- ============================================================================

-- Schools indexes
CREATE INDEX idx_schools_active ON schools(is_active) WHERE is_active = true;

-- Users indexes (SECURITY-CRITICAL)
CREATE INDEX idx_users_school_id ON users(school_id); -- Multi-tenant queries
CREATE INDEX idx_users_role ON users(role); -- Role-based filtering
CREATE INDEX idx_users_email ON users(email); -- Login lookups
CREATE INDEX idx_users_school_role ON users(school_id, role); -- Combined filtering
CREATE INDEX idx_users_active ON users(is_active) WHERE is_active = true; -- Active users only
CREATE INDEX idx_users_locked ON users(is_locked) WHERE is_locked = true; -- Security monitoring
CREATE INDEX idx_users_failed_logins ON users(failed_login_attempts) WHERE failed_login_attempts > 0; -- Brute force detection

-- Students indexes (SECURITY-CRITICAL)
CREATE INDEX idx_students_school_id ON students(school_id); -- Multi-tenant queries (MOST IMPORTANT)
CREATE INDEX idx_students_school_grade_section ON students(school_id, grade, section); -- Class queries
CREATE INDEX idx_students_risk_score ON students(risk_score DESC); -- Risk monitoring
CREATE INDEX idx_students_active ON students(is_active) WHERE is_active = true AND is_deleted = false; -- Active students only
CREATE INDEX idx_students_deleted ON students(is_deleted) WHERE is_deleted = true; -- Soft delete queries
CREATE INDEX idx_students_name_ar_trgm ON students USING gin(full_name_ar gin_trgm_ops); -- Fuzzy search
CREATE INDEX idx_students_name_en_trgm ON students USING gin(full_name_en gin_trgm_ops); -- Fuzzy search
CREATE INDEX idx_students_current_status ON students(current_status); -- Status tracking
CREATE INDEX idx_students_student_id_number ON students(student_id_number); -- Quick lookups
CREATE INDEX idx_students_created_by ON students(created_by); -- Audit queries
CREATE INDEX idx_students_parent_email ON students(parent_email) WHERE parent_email IS NOT NULL; -- Parent lookups (careful with PII)

-- ============================================================================
-- SECURITY TRIGGERS FOR AUDIT TRAIL
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to set updated_by on UPDATE
CREATE OR REPLACE FUNCTION set_updated_by()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_by = auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to prevent modification of created_at and created_by
CREATE OR REPLACE FUNCTION protect_audit_fields()
RETURNS TRIGGER AS $$
BEGIN
  -- Prevent modification of created_at
  IF OLD.created_at IS DISTINCT FROM NEW.created_at THEN
    RAISE EXCEPTION 'created_at cannot be modified';
  END IF;
  
  -- Prevent modification of created_by
  IF OLD.created_by IS DISTINCT FROM NEW.created_by THEN
    RAISE EXCEPTION 'created_by cannot be modified';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to log sensitive data access (for future audit log)
CREATE OR REPLACE FUNCTION log_sensitive_access()
RETURNS TRIGGER AS $$
BEGIN
  -- This can be extended to log to an audit table
  -- For now, it's a placeholder for future implementation
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply triggers to schools
CREATE TRIGGER update_schools_updated_at BEFORE UPDATE ON schools
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Apply triggers to users
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Apply triggers to students
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_students_updated_by BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION set_updated_by();

CREATE TRIGGER protect_students_audit_fields BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION protect_audit_fields();
