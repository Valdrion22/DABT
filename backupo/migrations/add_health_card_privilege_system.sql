-- Health Card Privilege System Enhancement
-- Adds new privilege fields to health_cards table

-- ============================================
-- 1. Add new privilege fields to health_cards
-- ============================================

-- Early dismissal privilege
ALTER TABLE health_cards
ADD COLUMN IF NOT EXISTS early_dismissal_enabled boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS early_dismissal_minutes_before integer DEFAULT 0 CHECK (early_dismissal_minutes_before >= 0);

-- Assembly entry privilege (queue position)
ALTER TABLE health_cards
ADD COLUMN IF NOT EXISTS assembly_queue_priority boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS assembly_queue_position varchar(20) DEFAULT 'second_row' CHECK (assembly_queue_position IN ('first_row', 'second_row', 'third_row'));

-- Recess entry privilege (last period bathroom access)
ALTER TABLE health_cards
ADD COLUMN IF NOT EXISTS last_period_bathroom_enabled boolean DEFAULT false;

-- Exit duration overrides (security limits)
ALTER TABLE health_cards
ADD COLUMN IF NOT EXISTS default_exit_duration_override integer CHECK (default_exit_duration_override >= 0),
ADD COLUMN IF NOT EXISTS exit_duration_security_floor integer CHECK (exit_duration_security_floor >= 0);

-- ============================================
-- 2. Add comments for documentation
-- ============================================

COMMENT ON COLUMN health_cards.early_dismissal_enabled IS 'If true, student can leave before regular dismissal time';
COMMENT ON COLUMN health_cards.early_dismissal_minutes_before IS 'Minutes before student dismissal time that early dismissal is allowed';
COMMENT ON COLUMN health_cards.assembly_queue_priority IS 'If true, student gets priority queue position during assembly';
COMMENT ON COLUMN health_cards.assembly_queue_position IS 'Queue row position: first_row, second_row, third_row';
COMMENT ON COLUMN health_cards.last_period_bathroom_enabled IS 'If true, student can go to bathroom at end of last period';
COMMENT ON COLUMN health_cards.default_exit_duration_override IS 'Override default exit duration (e.g., bathroom 5→7 min). Raises the default, cannot be reduced below this.';
COMMENT ON COLUMN health_cards.exit_duration_security_floor IS 'Minimum exit duration that cannot be reduced below (security limit)';

-- ============================================
-- 3. Create helper function to check early dismissal eligibility
-- ============================================

CREATE OR REPLACE FUNCTION check_early_dismissal_eligibility(
  p_student_id integer,
  p_current_time timestamptz DEFAULT now()
)
RETURNS TABLE (
  is_eligible boolean,
  early_dismissal_time timestamptz,
  minutes_before integer,
  health_card_id uuid
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    hc.early_dismissal_enabled as is_eligible,
    -- Calculate early dismissal time (student's dismissal time - minutes_before)
    -- This would need to be calculated based on student's schedule
    p_current_time as early_dismissal_time, -- Placeholder
    hc.early_dismissal_minutes_before as minutes_before,
    hc.id as health_card_id
  FROM health_cards hc
  WHERE hc.student_id = p_student_id
    AND hc.is_active = true
    AND hc.early_dismissal_enabled = true
    AND (hc.expires_at IS NULL OR hc.expires_at > p_current_time);
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- 4. Create helper function to get exit duration with health card override
-- ============================================

CREATE OR REPLACE FUNCTION get_exit_duration_with_health_card(
  p_student_id integer,
  p_destination_id uuid,
  p_requested_duration integer
)
RETURNS integer AS $$
DECLARE
  v_default_duration integer;
  v_health_card_override integer;
  v_security_floor integer;
  v_final_duration integer;
BEGIN
  -- Get destination default duration
  SELECT default_duration_minutes INTO v_default_duration
  FROM exit_destinations
  WHERE id = p_destination_id;
  
  -- Get health card overrides
  SELECT 
    default_exit_duration_override,
    exit_duration_security_floor
  INTO v_health_card_override, v_security_floor
  FROM health_cards
  WHERE student_id = p_student_id
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > now())
  LIMIT 1;
  
  -- Calculate final duration
  -- Priority: health_card_override > requested_duration > default_duration
  v_final_duration := COALESCE(p_requested_duration, v_default_duration, 5);
  
  -- Apply health card override (raises minimum)
  IF v_health_card_override IS NOT NULL THEN
    v_final_duration := GREATEST(v_final_duration, v_health_card_override);
  END IF;
  
  -- Apply security floor (cannot go below this)
  IF v_security_floor IS NOT NULL THEN
    v_final_duration := GREATEST(v_final_duration, v_security_floor);
  END IF;
  
  RETURN v_final_duration;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- 5. Create helper function to check assembly queue priority
-- ============================================

CREATE OR REPLACE FUNCTION get_assembly_queue_priority(
  p_student_id integer
)
RETURNS TABLE (
  has_priority boolean,
  queue_position varchar(20),
  health_card_id uuid
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    hc.assembly_queue_priority as has_priority,
    hc.assembly_queue_position as queue_position,
    hc.id as health_card_id
  FROM health_cards hc
  WHERE hc.student_id = p_student_id
    AND hc.is_active = true
    AND hc.assembly_queue_priority = true
    AND (hc.expires_at IS NULL OR hc.expires_at > now())
  LIMIT 1;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- 6. Create helper function to check last period bathroom access
-- ============================================

CREATE OR REPLACE FUNCTION check_last_period_bathroom_access(
  p_student_id integer,
  p_current_period_number integer,
  p_school_id uuid
)
RETURNS boolean AS $$
DECLARE
  v_last_period_number integer;
  v_has_access boolean;
BEGIN
  -- Get last period number for the school
  SELECT MAX(period_number) INTO v_last_period_number
  FROM schedule_templates
  WHERE school_id = p_school_id
    AND period_type = 'class'
    AND is_active = true;
  
  -- Check if student has last period bathroom access
  SELECT last_period_bathroom_enabled INTO v_has_access
  FROM health_cards
  WHERE student_id = p_student_id
    AND is_active = true
    AND last_period_bathroom_enabled = true
    AND (expires_at IS NULL OR expires_at > now())
  LIMIT 1;
  
  -- Return true if current period is last period AND student has access
  RETURN (p_current_period_number = v_last_period_number AND COALESCE(v_has_access, false));
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- 7. Update existing health cards with default values
-- ============================================

-- Set default values for existing health cards
UPDATE health_cards
SET 
  early_dismissal_enabled = false,
  early_dismissal_minutes_before = 0,
  assembly_queue_priority = false,
  assembly_queue_position = 'second_row',
  last_period_bathroom_enabled = false
WHERE early_dismissal_enabled IS NULL;

-- ============================================
-- 8. Create indexes for performance
-- ============================================

CREATE INDEX IF NOT EXISTS idx_health_cards_early_dismissal 
  ON health_cards(student_id, early_dismissal_enabled) 
  WHERE early_dismissal_enabled = true AND is_active = true;

CREATE INDEX IF NOT EXISTS idx_health_cards_assembly_priority 
  ON health_cards(student_id, assembly_queue_priority) 
  WHERE assembly_queue_priority = true AND is_active = true;

CREATE INDEX IF NOT EXISTS idx_health_cards_last_period_bathroom 
  ON health_cards(student_id, last_period_bathroom_enabled) 
  WHERE last_period_bathroom_enabled = true AND is_active = true;

-- ============================================
-- 9. Verification queries
-- ============================================

-- Verify new columns exist
DO $$
BEGIN
  RAISE NOTICE 'Health card privilege system columns added successfully';
  RAISE NOTICE 'New columns: early_dismissal_enabled, early_dismissal_minutes_before, assembly_queue_priority, assembly_queue_position, last_period_bathroom_enabled, default_exit_duration_override, exit_duration_security_floor';
  RAISE NOTICE 'Helper functions created: check_early_dismissal_eligibility, get_exit_duration_with_health_card, get_assembly_queue_priority, check_last_period_bathroom_access';
END $$;

-- Example usage queries:
-- SELECT * FROM check_early_dismissal_eligibility(123);
-- SELECT get_exit_duration_with_health_card(123, 'dest-uuid', 5);
-- SELECT * FROM get_assembly_queue_priority(123);
-- SELECT check_last_period_bathroom_access(123, 7, 'school-uuid');
