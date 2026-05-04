-- Student Affairs Health Card Wizard v2 (practical, role-safe)
-- Date: 2026-05-03
--
-- Additive migration only: extends existing health_cards table to support:
-- - Simple card types: permanent / temporary / annual (mapped to duration_type)
-- - Clear permission toggles (stored as booleans)
-- - Separate teacher-visible vs internal notes
-- - Optional emergency instruction
-- - Future-proof: academic_year_id
--
-- NOTE: Existing app code still relies on legacy columns (allow_* / extra_time_minutes / etc).
-- This migration does not remove or rename anything.

ALTER TABLE health_cards
ADD COLUMN IF NOT EXISTS card_type TEXT CHECK (card_type IN ('permanent', 'temporary', 'annual')),
ADD COLUMN IF NOT EXISTS start_date DATE,
ADD COLUMN IF NOT EXISTS end_date DATE,
ADD COLUMN IF NOT EXISTS academic_year_id UUID,
ADD COLUMN IF NOT EXISTS internal_note TEXT,
ADD COLUMN IF NOT EXISTS teacher_visible_note TEXT,
ADD COLUMN IF NOT EXISTS emergency_instruction TEXT,
ADD COLUMN IF NOT EXISTS allow_multiple_exits_without_misuse_flag BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS allow_bathroom_any_time BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS allow_two_extra_bathroom_exits BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS allow_early_building_entry BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS allow_leave_5_min_before_recess BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS allow_leave_5_min_before_school_end BOOLEAN DEFAULT FALSE;

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_health_cards_student_active_v2
  ON health_cards(student_id, is_active)
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_health_cards_school_active_v2
  ON health_cards(school_id, is_active)
  WHERE is_active = true;

-- Basic check: if both provided, end_date must be >= start_date
ALTER TABLE health_cards
  DROP CONSTRAINT IF EXISTS chk_health_card_dates_order,
  ADD CONSTRAINT chk_health_card_dates_order
    CHECK (
      start_date IS NULL OR
      end_date IS NULL OR
      end_date >= start_date
    );

