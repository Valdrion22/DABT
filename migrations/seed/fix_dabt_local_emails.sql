-- Fix @dabt.local emails to @school.om
-- Supabase Auth has issues with @dabt.local domain

DO $$
DECLARE
  v_school_id UUID;
  v_user RECORD;
BEGIN
  -- Get Imam Muhanna school ID
  SELECT id INTO v_school_id
  FROM public.schools
  WHERE name_ar = 'مدرسة الإمام المهنا بن سلطان'
  LIMIT 1;
  
  IF v_school_id IS NULL THEN
    RAISE EXCEPTION 'School not found';
  END IF;
  
  RAISE NOTICE 'Fixing emails for school: %', v_school_id;
  
  -- Update all @dabt.local emails to @school.om in public.users
  UPDATE public.users
  SET email = REPLACE(email, '@dabt.local', '@school.om'),
      updated_at = NOW()
  WHERE school_id = v_school_id
    AND email LIKE '%@dabt.local';
  
  RAISE NOTICE 'Updated % users in public.users', FOUND;
  
END $$;
