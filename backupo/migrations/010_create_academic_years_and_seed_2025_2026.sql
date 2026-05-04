-- Academic Years foundation for Health Cards (Annual type)
-- Date: 2026-05-03

CREATE TABLE IF NOT EXISTS academic_years (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  year_label TEXT NOT NULL, -- e.g. 2025/2026
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_academic_year_dates CHECK (end_date >= start_date)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_academic_years_school_label
  ON academic_years(school_id, year_label);

CREATE UNIQUE INDEX IF NOT EXISTS idx_academic_years_current_per_school
  ON academic_years(school_id)
  WHERE is_current = true AND is_active = true;

-- Link health_cards.academic_year_id to academic_years (additive and safe)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_name = 'fk_health_cards_academic_year'
      AND table_name = 'health_cards'
  ) THEN
    ALTER TABLE health_cards
      ADD CONSTRAINT fk_health_cards_academic_year
      FOREIGN KEY (academic_year_id)
      REFERENCES academic_years(id)
      ON DELETE SET NULL;
  END IF;
END $$;

-- Seed all schools with 2025/2026 and mark as current.
-- Also clear other current flags to guarantee one current year per school.
UPDATE academic_years
SET is_current = FALSE
WHERE is_current = TRUE;

INSERT INTO academic_years (school_id, year_label, start_date, end_date, is_current, is_active)
SELECT s.id, '2025/2026', DATE '2025-09-01', DATE '2026-06-30', TRUE, TRUE
FROM schools s
ON CONFLICT (school_id, year_label)
DO UPDATE SET
  start_date = EXCLUDED.start_date,
  end_date = EXCLUDED.end_date,
  is_current = TRUE,
  is_active = TRUE,
  updated_at = NOW();

