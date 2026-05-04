-- Sync teachers table to users table
-- Creates users records for all teachers that don't have one

DO $$
DECLARE
  v_teacher_record RECORD;
  v_count INTEGER := 0;
BEGIN
  RAISE NOTICE 'Starting teacher → users sync...';
  
  -- Find teachers without users records
  FOR v_teacher_record IN
    SELECT 
      t.id as teacher_id,
      t.user_id,
      t.school_id,
      t.full_name_ar,
      t.full_name_en,
      t.email,
      t.active
    FROM public.teachers t
    WHERE t.active = true
      AND NOT EXISTS (
        SELECT 1 FROM public.users u
        WHERE u.id = t.user_id
      )
    ORDER BY t.school_id, t.full_name_ar
  LOOP
    -- Create users record
    INSERT INTO public.users (
      id,
      school_id,
      person_id,
      email,
      username,
      full_name_ar,
      full_name_en,
      role,
      person_type,
      is_active
    ) VALUES (
      v_teacher_record.user_id,
      v_teacher_record.school_id,
      v_teacher_record.teacher_id,
      v_teacher_record.email,
      COALESCE(
        SPLIT_PART(v_teacher_record.email, '@', 1),
        'teacher_' || v_teacher_record.teacher_id
      ),
      v_teacher_record.full_name_ar,
      v_teacher_record.full_name_en,
      'teacher',
      'teacher',
      v_teacher_record.active
    )
    ON CONFLICT (id) DO NOTHING;
    
    v_count := v_count + 1;
    
    RAISE NOTICE 'Created user for: % (%) - user_id: %',
      v_teacher_record.full_name_ar,
      v_teacher_record.email,
      v_teacher_record.user_id;
  END LOOP;
  
  RAISE NOTICE '✅ Synced % teachers to users table', v_count;
  
  -- Show summary
  RAISE NOTICE '---';
  RAISE NOTICE 'Summary by school:';
  FOR v_teacher_record IN
    SELECT 
      s.name_ar as school_name,
      COUNT(*) as teacher_count
    FROM public.users u
    JOIN public.schools s ON s.id = u.school_id
    WHERE u.role = 'teacher'
      AND u.is_active = true
    GROUP BY s.name_ar
    ORDER BY teacher_count DESC
  LOOP
    RAISE NOTICE 'School: % - Teachers: %',
      v_teacher_record.school_name,
      v_teacher_record.teacher_count;
  END LOOP;
END $$;
