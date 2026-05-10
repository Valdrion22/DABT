-- ============================================================================
-- Critical Fixes Migration - PART 1: Enum Fix
-- This MUST be run first and committed before running part 2
-- ============================================================================

-- Add 'approved' to the exit_status enum if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'approved' 
    AND enumtypid = 'public.exit_status'::regtype
  ) THEN
    ALTER TYPE public.exit_status ADD VALUE 'approved';
    RAISE NOTICE '✓ Added approved value to exit_status enum';
  ELSE
    RAISE NOTICE '✓ approved value already exists in exit_status enum';
  END IF;
END $$;

-- Verify the enum was updated
DO $$
DECLARE
  enum_values text[];
BEGIN
  SELECT array_agg(enumlabel::text ORDER BY enumsortorder)
  INTO enum_values
  FROM pg_enum
  WHERE enumtypid = 'public.exit_status'::regtype;
  
  RAISE NOTICE 'exit_status enum values: %', enum_values;
END $$;
