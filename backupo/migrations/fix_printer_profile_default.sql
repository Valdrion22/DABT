-- Auto-set first printer profile as default if no default exists
-- Date: 2026-05-01
-- Issue: Users could create multiple profiles with is_default=false, leaving no default

-- Function to auto-set first profile as default
CREATE OR REPLACE FUNCTION set_first_profile_as_default()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- If this is the first profile for this school/user, make it default
  IF NOT EXISTS (
    SELECT 1 FROM printer_profiles
    WHERE school_id = NEW.school_id
      AND (user_id = NEW.user_id OR (user_id IS NULL AND NEW.user_id IS NULL))
      AND id != NEW.id
  ) THEN
    NEW.is_default := true;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger to set first profile as default on insert
DROP TRIGGER IF EXISTS trigger_set_first_profile_as_default ON printer_profiles;

CREATE TRIGGER trigger_set_first_profile_as_default
  BEFORE INSERT ON printer_profiles
  FOR EACH ROW
  EXECUTE FUNCTION set_first_profile_as_default();

-- Backfill: For users with no default profile, set first one as default
DO $$
DECLARE
  profile_record RECORD;
BEGIN
  -- Find school/user combinations with no default profile
  FOR profile_record IN
    SELECT DISTINCT school_id, user_id
    FROM printer_profiles
    WHERE NOT EXISTS (
      SELECT 1 FROM printer_profiles p2
      WHERE p2.school_id = printer_profiles.school_id
        AND (p2.user_id = printer_profiles.user_id OR (p2.user_id IS NULL AND printer_profiles.user_id IS NULL))
        AND p2.is_default = true
    )
  LOOP
    -- Set first profile as default
    UPDATE printer_profiles
    SET is_default = true
    WHERE id = (
      SELECT id FROM printer_profiles
      WHERE school_id = profile_record.school_id
        AND (user_id = profile_record.user_id OR (user_id IS NULL AND profile_record.user_id IS NULL))
      ORDER BY created_at ASC
      LIMIT 1
    );
  END LOOP;
END $$;

COMMENT ON FUNCTION set_first_profile_as_default() IS 
  'Automatically sets first printer profile as default if no default exists for school/user';
