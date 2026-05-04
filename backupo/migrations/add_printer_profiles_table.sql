-- ============================================================
-- ADD PRINTER PROFILES TABLE
-- ============================================================
-- Stores printer configuration profiles for QR card printing
-- Users can save printer settings for quick access
-- ============================================================

BEGIN;

-- Create printer profiles table
CREATE TABLE IF NOT EXISTS printer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add columns if they don't exist
DO $$ 
BEGIN
  -- Printer settings
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'printer_name') THEN
    ALTER TABLE printer_profiles ADD COLUMN printer_name TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'paper_size') THEN
    ALTER TABLE printer_profiles ADD COLUMN paper_size TEXT DEFAULT 'A4';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'orientation') THEN
    ALTER TABLE printer_profiles ADD COLUMN orientation TEXT DEFAULT 'portrait';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'cards_per_page') THEN
    ALTER TABLE printer_profiles ADD COLUMN cards_per_page INTEGER DEFAULT 10;
  END IF;
  
  -- Card dimensions
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'card_width_mm') THEN
    ALTER TABLE printer_profiles ADD COLUMN card_width_mm NUMERIC(5,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'card_height_mm') THEN
    ALTER TABLE printer_profiles ADD COLUMN card_height_mm NUMERIC(5,2);
  END IF;
  
  -- Margins
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'margin_top_mm') THEN
    ALTER TABLE printer_profiles ADD COLUMN margin_top_mm NUMERIC(5,2) DEFAULT 10;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'margin_bottom_mm') THEN
    ALTER TABLE printer_profiles ADD COLUMN margin_bottom_mm NUMERIC(5,2) DEFAULT 10;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'margin_left_mm') THEN
    ALTER TABLE printer_profiles ADD COLUMN margin_left_mm NUMERIC(5,2) DEFAULT 10;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'margin_right_mm') THEN
    ALTER TABLE printer_profiles ADD COLUMN margin_right_mm NUMERIC(5,2) DEFAULT 10;
  END IF;
  
  -- Spacing
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'spacing_horizontal_mm') THEN
    ALTER TABLE printer_profiles ADD COLUMN spacing_horizontal_mm NUMERIC(5,2) DEFAULT 5;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'spacing_vertical_mm') THEN
    ALTER TABLE printer_profiles ADD COLUMN spacing_vertical_mm NUMERIC(5,2) DEFAULT 5;
  END IF;
  
  -- Display options
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'include_logo') THEN
    ALTER TABLE printer_profiles ADD COLUMN include_logo BOOLEAN DEFAULT true;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'include_qr') THEN
    ALTER TABLE printer_profiles ADD COLUMN include_qr BOOLEAN DEFAULT true;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'include_photo') THEN
    ALTER TABLE printer_profiles ADD COLUMN include_photo BOOLEAN DEFAULT true;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'qr_size_mm') THEN
    ALTER TABLE printer_profiles ADD COLUMN qr_size_mm NUMERIC(5,2) DEFAULT 30;
  END IF;
  
  -- Font sizes
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'font_size_name') THEN
    ALTER TABLE printer_profiles ADD COLUMN font_size_name INTEGER DEFAULT 14;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'font_size_details') THEN
    ALTER TABLE printer_profiles ADD COLUMN font_size_details INTEGER DEFAULT 10;
  END IF;
  
  -- Flags
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'is_default') THEN
    ALTER TABLE printer_profiles ADD COLUMN is_default BOOLEAN DEFAULT false;
  END IF;
  
  -- Settings JSON
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'printer_profiles' AND column_name = 'settings') THEN
    ALTER TABLE printer_profiles ADD COLUMN settings JSONB DEFAULT '{}';
  END IF;
END $$;

-- Add comments
COMMENT ON TABLE printer_profiles IS 'Printer configuration profiles for QR card printing';
COMMENT ON COLUMN printer_profiles.profile_name IS 'User-friendly name for this profile';
COMMENT ON COLUMN printer_profiles.cards_per_page IS 'Number of cards to print per page';
COMMENT ON COLUMN printer_profiles.settings IS 'Additional printer-specific settings';
COMMENT ON COLUMN printer_profiles.is_default IS 'Whether this is the users default profile';

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_printer_profiles_school 
  ON printer_profiles(school_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_printer_profiles_user 
  ON printer_profiles(user_id, is_default DESC);

-- Ensure only one default profile per user
CREATE UNIQUE INDEX IF NOT EXISTS idx_printer_profiles_user_default 
  ON printer_profiles(user_id) 
  WHERE is_default = true;

-- Add RLS policies
ALTER TABLE printer_profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own printer profiles" ON printer_profiles;
DROP POLICY IF EXISTS "Users can create own printer profiles" ON printer_profiles;
DROP POLICY IF EXISTS "Users can update own printer profiles" ON printer_profiles;
DROP POLICY IF EXISTS "Users can delete own printer profiles" ON printer_profiles;

-- Users can view their own profiles
CREATE POLICY "Users can view own printer profiles" ON printer_profiles
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can create their own profiles
CREATE POLICY "Users can create own printer profiles" ON printer_profiles
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Users can update their own profiles
CREATE POLICY "Users can update own printer profiles" ON printer_profiles
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can delete their own profiles
CREATE POLICY "Users can delete own printer profiles" ON printer_profiles
  FOR DELETE
  USING (user_id = auth.uid());

-- Function to ensure only one default profile per user
CREATE OR REPLACE FUNCTION ensure_single_default_printer_profile()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_default = true THEN
    -- Unset other default profiles for this user
    UPDATE printer_profiles
    SET is_default = false
    WHERE user_id = NEW.user_id
      AND id != NEW.id
      AND is_default = true;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_ensure_single_default_printer_profile ON printer_profiles;
CREATE TRIGGER trigger_ensure_single_default_printer_profile
  BEFORE INSERT OR UPDATE ON printer_profiles
  FOR EACH ROW
  WHEN (NEW.is_default = true)
  EXECUTE FUNCTION ensure_single_default_printer_profile();

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_printer_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_printer_profiles_updated_at ON printer_profiles;
CREATE TRIGGER trigger_printer_profiles_updated_at
  BEFORE UPDATE ON printer_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_printer_profiles_updated_at();

COMMIT;

DO $$
BEGIN
  RAISE NOTICE '✅ Created printer_profiles table with RLS policies';
END $$;
