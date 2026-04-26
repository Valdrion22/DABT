-- Add absence_officer role to user_role enum
-- MUST run before part2 and commit before using the new enum value

-- Check if absence_officer already exists in role enum
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'absence_officer' 
    AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')
  ) THEN
    ALTER TYPE user_role ADD VALUE 'absence_officer';
  END IF;
END $$;

COMMENT ON TYPE user_role IS 'User roles including absence_officer for attendance audit';
