-- Enhanced Card Printing System with Printer Profiles
-- Date: 2026-04-30
-- Features: Manual slot selection, paper orientation, test sheets, printer calibration

-- Create printer_profiles table
CREATE TABLE IF NOT EXISTS printer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  device_id TEXT,
  profile_name TEXT NOT NULL,
  
  -- Default settings
  cards_per_page_default INTEGER NOT NULL DEFAULT 8 CHECK (cards_per_page_default IN (6, 8)),
  feed_direction TEXT NOT NULL DEFAULT 'top_to_bottom' CHECK (feed_direction IN ('top_to_bottom', 'bottom_to_top')),
  face_orientation TEXT NOT NULL DEFAULT 'face_up' CHECK (face_orientation IN ('face_up', 'face_down')),
  rotation_degrees INTEGER NOT NULL DEFAULT 0 CHECK (rotation_degrees IN (0, 180)),
  
  -- Calibration offsets (in mm)
  margin_offset_x NUMERIC(5,2) DEFAULT 0,
  margin_offset_y NUMERIC(5,2) DEFAULT 0,
  
  -- Metadata
  is_default BOOLEAN DEFAULT FALSE,
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Unique constraint: one default profile per school/user
  CONSTRAINT unique_default_profile UNIQUE NULLS NOT DISTINCT (school_id, user_id, is_default)
);

-- Indexes for printer_profiles
CREATE INDEX IF NOT EXISTS idx_printer_profiles_school_id ON printer_profiles(school_id);
CREATE INDEX IF NOT EXISTS idx_printer_profiles_user_id ON printer_profiles(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_printer_profiles_device_id ON printer_profiles(device_id) WHERE device_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_printer_profiles_is_default ON printer_profiles(school_id, user_id, is_default) WHERE is_default = TRUE;

-- Enable RLS on printer_profiles
ALTER TABLE printer_profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view printer profiles from their school" ON printer_profiles;
DROP POLICY IF EXISTS "Users can insert their own printer profiles" ON printer_profiles;
DROP POLICY IF EXISTS "Users can update their own printer profiles" ON printer_profiles;
DROP POLICY IF EXISTS "Users can delete their own printer profiles" ON printer_profiles;

-- RLS: Users can view profiles from their school
CREATE POLICY "Users can view printer profiles from their school"
  ON printer_profiles
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
  );

-- RLS: Users can insert their own profiles
CREATE POLICY "Users can insert their own printer profiles"
  ON printer_profiles
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
    AND (user_id = auth.uid() OR user_id IS NULL)
  );

-- RLS: Users can update their own profiles
CREATE POLICY "Users can update their own printer profiles"
  ON printer_profiles
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
    AND (user_id = auth.uid() OR user_id IS NULL)
  );

-- RLS: Users can delete their own profiles
CREATE POLICY "Users can delete their own printer profiles"
  ON printer_profiles
  FOR DELETE
  USING (
    school_id IN (
      SELECT school_id FROM users WHERE id = auth.uid()
    )
    AND (user_id = auth.uid() OR user_id IS NULL)
  );

-- Enhance card_print_log with print settings (for audit only, not for state restoration)
ALTER TABLE card_print_log
ADD COLUMN IF NOT EXISTS cards_per_page INTEGER CHECK (cards_per_page IN (6, 8)),
ADD COLUMN IF NOT EXISTS slots_used INTEGER[], -- Array of slot numbers used (audit only)
ADD COLUMN IF NOT EXISTS printer_profile_id UUID REFERENCES printer_profiles(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS feed_direction TEXT,
ADD COLUMN IF NOT EXISTS face_orientation TEXT,
ADD COLUMN IF NOT EXISTS rotation_degrees INTEGER,
ADD COLUMN IF NOT EXISTS is_test_sheet BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS print_confirmed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ;

-- Create index on printer_profile_id
CREATE INDEX IF NOT EXISTS idx_card_print_log_printer_profile_id ON card_print_log(printer_profile_id) WHERE printer_profile_id IS NOT NULL;

-- Function to update printer profile last_used_at
CREATE OR REPLACE FUNCTION update_printer_profile_last_used()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.printer_profile_id IS NOT NULL THEN
    UPDATE printer_profiles
    SET last_used_at = NOW()
    WHERE id = NEW.printer_profile_id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger to update printer profile usage
DROP TRIGGER IF EXISTS trigger_update_printer_profile_last_used ON card_print_log;
CREATE TRIGGER trigger_update_printer_profile_last_used
  AFTER INSERT ON card_print_log
  FOR EACH ROW
  EXECUTE FUNCTION update_printer_profile_last_used();

-- Function to ensure only one default profile per school/user
CREATE OR REPLACE FUNCTION ensure_single_default_printer_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.is_default = TRUE THEN
    -- Unset other default profiles for same school/user
    UPDATE printer_profiles
    SET is_default = FALSE
    WHERE school_id = NEW.school_id
      AND (user_id = NEW.user_id OR (user_id IS NULL AND NEW.user_id IS NULL))
      AND id != NEW.id
      AND is_default = TRUE;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger to enforce single default profile
DROP TRIGGER IF EXISTS trigger_ensure_single_default_printer_profile ON printer_profiles;
CREATE TRIGGER trigger_ensure_single_default_printer_profile
  BEFORE INSERT OR UPDATE ON printer_profiles
  FOR EACH ROW
  WHEN (NEW.is_default = TRUE)
  EXECUTE FUNCTION ensure_single_default_printer_profile();

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON printer_profiles TO authenticated;

-- Comments
COMMENT ON TABLE printer_profiles IS 'Stores printer calibration settings and preferences for card printing';
COMMENT ON COLUMN printer_profiles.cards_per_page_default IS 'Default layout: 6 or 8 cards per A4 page';
COMMENT ON COLUMN printer_profiles.feed_direction IS 'Paper feed direction: top_to_bottom or bottom_to_top';
COMMENT ON COLUMN printer_profiles.face_orientation IS 'Printed side orientation: face_up or face_down';
COMMENT ON COLUMN printer_profiles.rotation_degrees IS 'Paper rotation: 0 or 180 degrees';
COMMENT ON COLUMN printer_profiles.margin_offset_x IS 'Horizontal margin adjustment in mm';
COMMENT ON COLUMN printer_profiles.margin_offset_y IS 'Vertical margin adjustment in mm';
COMMENT ON COLUMN card_print_log.slots_used IS 'Array of A4 slot numbers used (audit only - NOT used to restore paper state)';
COMMENT ON COLUMN card_print_log.is_test_sheet IS 'Whether this was a test/calibration print';
COMMENT ON COLUMN card_print_log.print_confirmed IS 'Whether user confirmed successful physical print';

-- IMPORTANT: slots_used is for audit/history only
-- System does NOT track which physical paper slots are empty
-- User manually selects empty slots every print session
