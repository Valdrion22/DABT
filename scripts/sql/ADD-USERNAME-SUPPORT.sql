-- ============================================================================
-- ADD USERNAME SUPPORT FOR LOGIN
-- ============================================================================
-- This migration adds username field to users table and creates helper functions
-- for username-based authentication
-- Run this FIRST before creating users
-- ============================================================================

-- ============================================================================
-- STEP 1: Add username column to users table
-- ============================================================================

-- Drop the unique constraint first if it exists (in case of re-run)
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_username_key;

-- Add username column (allow NULL initially)
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS username VARCHAR(50);

COMMENT ON COLUMN users.username IS 'Unique username for login (alternative to email)';

-- Create index for fast username lookups
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- Add constraint to ensure username is lowercase and alphanumeric with underscores/dots
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_username_format;
ALTER TABLE users 
ADD CONSTRAINT users_username_format 
CHECK (username IS NULL OR username ~ '^[a-z0-9._]{3,50}$');

-- Update existing users with usernames from email prefix
UPDATE users
SET username = LOWER(SPLIT_PART(email, '@', 1))
WHERE username IS NULL
AND email IS NOT NULL;

-- Now add unique constraint after data is populated
ALTER TABLE users 
ADD CONSTRAINT users_username_key UNIQUE (username);

-- ============================================================================
-- STEP 2: Create function to get email from username
-- ============================================================================

CREATE OR REPLACE FUNCTION get_email_from_username(input_username TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_email TEXT;
BEGIN
  SELECT email INTO user_email
  FROM users
  WHERE username = LOWER(input_username)
  AND is_active = true
  AND is_locked = false;
  
  RETURN user_email;
END;
$$;

COMMENT ON FUNCTION get_email_from_username IS 'Lookup email address from username for authentication';

-- ============================================================================
-- STEP 3: Verify username column was added
-- ============================================================================

SELECT 
  'Username Column Check' as check_name,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name = 'username'
    ) THEN '✅ Username column exists'
    ELSE '❌ Username column missing'
  END as status;

-- ============================================================================
-- STEP 4: Check existing users and show their new usernames
-- ============================================================================

SELECT 
  'Existing Users with Usernames' as check_name,
  COUNT(*) as user_count
FROM users
WHERE username IS NOT NULL;

-- Show all users with their usernames
SELECT 
  username,
  email,
  full_name_ar,
  role,
  is_active
FROM users
ORDER BY role, username;

-- ============================================================================
-- STEP 5: INSTRUCTIONS - Create test users via Supabase Dashboard
-- ============================================================================
/*

✅ USERNAME COLUMN ADDED SUCCESSFULLY!

Now create test users:

1. Go to Supabase Dashboard → Authentication → Users
2. Click "Add User" → "Create new user"
3. Create these 3 users:

   ┌─────────────────────────────────────────────────────────────┐
   │ USER 1: Principal                                            │
   ├─────────────────────────────────────────────────────────────┤
   │ Email:          principal@test.local                        │
   │ Password:       Test123456!                                 │
   │ Auto Confirm:   ✓ YES (IMPORTANT!)                         │
   └─────────────────────────────────────────────────────────────┘

   ┌─────────────────────────────────────────────────────────────┐
   │ USER 2: Assistant                                            │
   ├─────────────────────────────────────────────────────────────┤
   │ Email:          assistant@test.local                        │
   │ Password:       Test123456!                                 │
   │ Auto Confirm:   ✓ YES (IMPORTANT!)                         │
   └─────────────────────────────────────────────────────────────┘

   ┌─────────────────────────────────────────────────────────────┐
   │ USER 3: Teacher                                              │
   ├─────────────────────────────────────────────────────────────┤
   │ Email:          teacher@test.local                          │
   │ Password:       Test123456!                                 │
   │ Auto Confirm:   ✓ YES (IMPORTANT!)                         │
   └─────────────────────────────────────────────────────────────┘

4. After creating, copy each user's UUID
5. Run the INSERT statements in CREATE-USERS-WITH-USERNAMES.sql

*/
