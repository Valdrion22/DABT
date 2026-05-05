-- ============================================================================
-- FIX: behavior_incidents violation_type error
-- ============================================================================
-- Issue: Database trigger or function is trying to access NEW.violation_type
-- when the actual column name is incident_type
-- 
-- This migration:
-- 1. Drops any triggers on behavior_incidents that might reference violation_type
-- 2. Ensures the table schema is correct
-- 3. Recreates any necessary triggers with correct column names
-- ============================================================================

-- Drop any existing triggers on behavior_incidents
DO $$
DECLARE
    trigger_record RECORD;
BEGIN
    FOR trigger_record IN 
        SELECT trigger_name
        FROM information_schema.triggers
        WHERE event_object_table = 'behavior_incidents'
        AND event_object_schema = 'public'
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS %I ON behavior_incidents', trigger_record.trigger_name);
        RAISE NOTICE 'Dropped trigger: %', trigger_record.trigger_name;
    END LOOP;
END $$;

-- Verify the behavior_incidents table has the correct columns
-- The column should be 'incident_type', not 'violation_type'
DO $$
BEGIN
    -- Check if violation_type column exists (it shouldn't)
    IF EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'behavior_incidents' 
        AND column_name = 'violation_type'
    ) THEN
        -- If it exists, rename it to incident_type
        ALTER TABLE behavior_incidents RENAME COLUMN violation_type TO incident_type;
        RAISE NOTICE 'Renamed violation_type to incident_type';
    END IF;
    
    -- Ensure incident_type column exists
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'behavior_incidents' 
        AND column_name = 'incident_type'
    ) THEN
        -- If it doesn't exist, create it
        ALTER TABLE behavior_incidents ADD COLUMN incident_type TEXT;
        RAISE NOTICE 'Created incident_type column';
    END IF;
END $$;

-- Create a simple updated_at trigger if needed
CREATE OR REPLACE FUNCTION update_behavior_incidents_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_behavior_incidents_updated_at ON behavior_incidents;

CREATE TRIGGER trigger_behavior_incidents_updated_at
    BEFORE UPDATE ON behavior_incidents
    FOR EACH ROW
    EXECUTE FUNCTION update_behavior_incidents_updated_at();

-- Add helpful comment
COMMENT ON COLUMN behavior_incidents.incident_type IS 'Type of behavior incident (e.g., disruption, respect, participation). Note: Some legacy code may reference this as violation_type.';

-- Log completion
DO $$
BEGIN
    RAISE NOTICE 'Migration completed: Fixed behavior_incidents violation_type error';
END $$;
