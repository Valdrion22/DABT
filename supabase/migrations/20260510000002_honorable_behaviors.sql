-- Add explicit honorable-behavior support so the principal can highlight a student
-- with a "شرف / honorable" record that lives in the student's profile for all years.
--
-- The existing schema already has behavior_type ('positive'|'negative'), but principals
-- need a stronger signal than "positive": a separate is_honorable flag with notes and
-- the principal's signature stays on the record, separate from regular positive entries.

ALTER TABLE public.behavior_records
  ADD COLUMN IF NOT EXISTS is_honorable boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS honorable_notes text,
  ADD COLUMN IF NOT EXISTS honorable_marked_by uuid REFERENCES public.profiles(id),
  ADD COLUMN IF NOT EXISTS honorable_marked_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS academic_year_id uuid REFERENCES public.academic_years(id);

-- Backfill academic_year_id for existing rows where occurred_at falls within a year.
UPDATE public.behavior_records br
SET academic_year_id = ay.id
FROM public.academic_years ay
WHERE br.academic_year_id IS NULL
  AND ay.school_id = br.school_id
  AND br.occurred_at::date BETWEEN ay.starts_on AND ay.ends_on;

-- Lifetime profile lookups: by student, ordered by date.
CREATE INDEX IF NOT EXISTS idx_behavior_records_student_occurred
  ON public.behavior_records (student_id, occurred_at DESC);

-- Honorable wall queries (principal dashboard listings).
CREATE INDEX IF NOT EXISTS idx_behavior_records_school_honorable
  ON public.behavior_records (school_id, is_honorable, occurred_at DESC)
  WHERE is_honorable = true;

-- Year filtering on student profile timeline.
CREATE INDEX IF NOT EXISTS idx_behavior_records_student_year
  ON public.behavior_records (student_id, academic_year_id);

-- Trigger: keep behavior_type and is_honorable consistent. An honorable record
-- is always positive.
CREATE OR REPLACE FUNCTION public.behavior_records_normalize_honorable()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.is_honorable THEN
    NEW.behavior_type := 'positive';
    IF NEW.honorable_marked_at IS NULL THEN
      NEW.honorable_marked_at := now();
    END IF;
  END IF;

  -- Auto-fill academic_year_id from occurred_at when missing.
  IF NEW.academic_year_id IS NULL AND NEW.occurred_at IS NOT NULL THEN
    SELECT id INTO NEW.academic_year_id
    FROM public.academic_years
    WHERE school_id = NEW.school_id
      AND NEW.occurred_at::date BETWEEN starts_on AND ends_on
    LIMIT 1;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_behavior_records_normalize_honorable ON public.behavior_records;
CREATE TRIGGER trg_behavior_records_normalize_honorable
  BEFORE INSERT OR UPDATE ON public.behavior_records
  FOR EACH ROW
  EXECUTE FUNCTION public.behavior_records_normalize_honorable();
