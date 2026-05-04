-- Add arrival verification fields to administrative_referrals
-- Supports QR scan or manual check-in at principal's office

ALTER TABLE administrative_referrals
ADD COLUMN IF NOT EXISTS arrival_verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS arrival_verification_method TEXT CHECK (arrival_verification_method IN ('qr_scan', 'manual')),
ADD COLUMN IF NOT EXISTS travel_time_minutes INTEGER;

-- Update arrival_status enum to include 'arrived'
ALTER TABLE administrative_referrals
DROP CONSTRAINT IF EXISTS administrative_referrals_arrival_status_check;

ALTER TABLE administrative_referrals
ADD CONSTRAINT administrative_referrals_arrival_status_check
CHECK (arrival_status IN ('pending', 'arrived', 'on_time', 'late', 'overdue'));

-- Index for arrival verification queries
CREATE INDEX IF NOT EXISTS idx_admin_referrals_arrival_verified_by 
ON administrative_referrals(arrival_verified_by);

-- Comment
COMMENT ON COLUMN administrative_referrals.arrival_verified_by IS 'User who verified student arrival (principal/admin)';
COMMENT ON COLUMN administrative_referrals.arrival_verification_method IS 'How arrival was verified: qr_scan or manual';
COMMENT ON COLUMN administrative_referrals.travel_time_minutes IS 'Time taken from referral to arrival in minutes';
