-- ============================================================
-- ADD ADMINISTRATIVE REFERRALS MISSING COLUMNS
-- ============================================================
-- Adds missing columns for referral arrival tracking
-- ============================================================

BEGIN;

-- Add missing columns if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'administrative_referrals' AND column_name = 'arrival_verified_by') THEN
    ALTER TABLE administrative_referrals ADD COLUMN arrival_verified_by UUID REFERENCES users(id);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'administrative_referrals' AND column_name = 'arrival_verification_method') THEN
    ALTER TABLE administrative_referrals ADD COLUMN arrival_verification_method TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'administrative_referrals' AND column_name = 'travel_time_minutes') THEN
    ALTER TABLE administrative_referrals ADD COLUMN travel_time_minutes INTEGER;
  END IF;
END $$;

-- Add comments
COMMENT ON COLUMN administrative_referrals.arrival_verified_by IS 'User who verified the student arrival';
COMMENT ON COLUMN administrative_referrals.arrival_verification_method IS 'Method: qr_scan, manual_button, auto';
COMMENT ON COLUMN administrative_referrals.travel_time_minutes IS 'Time taken to arrive from referral';

-- Create index for verification tracking
CREATE INDEX IF NOT EXISTS idx_administrative_referrals_verified_by 
  ON administrative_referrals(arrival_verified_by, arrived_at DESC);

COMMIT;

DO $$
BEGIN
  RAISE NOTICE '✅ Added missing columns to administrative_referrals table';
END $$;
