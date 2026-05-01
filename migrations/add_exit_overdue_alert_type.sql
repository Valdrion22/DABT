-- Add exit_overdue to alert_type enum
-- This allows the warning escalation system to create alerts for overdue exits

-- Add the new enum value
ALTER TYPE alert_type ADD VALUE IF NOT EXISTS 'exit_overdue';

-- Verify the change
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'exit_overdue' 
    AND enumtypid = 'alert_type'::regtype
  ) THEN
    RAISE NOTICE 'Successfully added exit_overdue to alert_type enum';
  ELSE
    RAISE EXCEPTION 'Failed to add exit_overdue to alert_type enum';
  END IF;
END $$;
