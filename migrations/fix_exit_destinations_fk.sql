-- Fix exit_requests.destination_id FK constraint
-- Run AFTER create_exit_destinations.sql

-- Option 1: If FK constraint exists but table missing, drop and recreate
DO $$ 
BEGIN
  -- Drop FK constraint if exists
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'exit_requests_destination_id_fkey'
  ) THEN
    ALTER TABLE exit_requests DROP CONSTRAINT exit_requests_destination_id_fkey;
  END IF;
END $$;

-- Make destination_id nullable (in case it wasn't)
ALTER TABLE exit_requests 
  ALTER COLUMN destination_id DROP NOT NULL;

-- Add FK constraint with proper reference
ALTER TABLE exit_requests
  ADD CONSTRAINT exit_requests_destination_id_fkey
  FOREIGN KEY (destination_id)
  REFERENCES exit_destinations(id)
  ON DELETE SET NULL;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_exit_requests_destination_id 
  ON exit_requests(destination_id);
