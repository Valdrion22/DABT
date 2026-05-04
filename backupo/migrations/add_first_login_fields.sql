-- ============================================================
-- ADD FIRST LOGIN FIELDS TO USERS TABLE
-- ============================================================
-- Adds fields to track first login and force profile completion
-- ============================================================

-- Add columns for first login tracking
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS is_first_login BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS must_complete_profile BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS profile_completed_at TIMESTAMPTZ DEFAULT NULL;

-- Add comment
COMMENT ON COLUMN users.is_first_login IS 'True if user has never logged in before';
COMMENT ON COLUMN users.must_change_password IS 'True if user must change password on next login';
COMMENT ON COLUMN users.must_complete_profile IS 'True if user must add real email and full name';
COMMENT ON COLUMN users.profile_completed_at IS 'Timestamp when user completed their profile';

-- Create index for querying incomplete profiles
CREATE INDEX IF NOT EXISTS idx_users_incomplete_profiles 
  ON users(school_id, must_complete_profile) 
  WHERE must_complete_profile = true;

DO $$
BEGIN
  RAISE NOTICE '✅ Added first login tracking fields to users table';
END $$;
