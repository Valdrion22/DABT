-- Fix teacher names and update to @school.om
-- ماجد الحسني → ماجد الحسيني
-- معز علاق → عبدالعزيز علاق

DO $$
DECLARE
  v_school_id UUID := '62e9ac1a-9c3b-426a-9847-efa0b0c94345';
  v_majed_id UUID;
  v_abdulaziz_id UUID;
BEGIN
  -- Fix Majed name
  UPDATE public.users
  SET 
    full_name_ar = 'ماجد الحسيني',
    full_name_en = 'Majed Al Husseini',
    email = 'majed.alhasni@school.om',
    updated_at = NOW()
  WHERE school_id = v_school_id
    AND username = 'majed.alhasni';
  
  SELECT id INTO v_majed_id FROM public.users WHERE username = 'majed.alhasni' AND school_id = v_school_id;
  
  -- Update auth.users for Majed
  UPDATE auth.users
  SET 
    email = 'majed.alhasni@school.om',
    raw_user_meta_data = jsonb_set(
      jsonb_set(
        raw_user_meta_data,
        '{full_name_ar}',
        '"ماجد الحسيني"'
      ),
      '{full_name_en}',
      '"Majed Al Husseini"'
    ),
    updated_at = NOW()
  WHERE id = v_majed_id;
  
  -- Update auth.identities for Majed
  UPDATE auth.identities
  SET 
    identity_data = jsonb_set(
      identity_data,
      '{email}',
      '"majed.alhasni@school.om"'
    ),
    updated_at = NOW()
  WHERE user_id = v_majed_id;
  
  RAISE NOTICE '✅ Updated Majed: % → ماجد الحسيني', v_majed_id;
  
  -- Fix Abdulaziz (was Moez)
  UPDATE public.users
  SET 
    full_name_ar = 'عبدالعزيز علاق',
    full_name_en = 'Abdulaziz Allaq',
    username = 'abdulaziz.allaq',
    email = 'abdulaziz.allaq@school.om',
    updated_at = NOW()
  WHERE school_id = v_school_id
    AND (username = 'moez.allaq' OR full_name_ar = 'معز علاق');
  
  SELECT id INTO v_abdulaziz_id FROM public.users WHERE username = 'abdulaziz.allaq' AND school_id = v_school_id;
  
  -- Update auth.users for Abdulaziz
  UPDATE auth.users
  SET 
    email = 'abdulaziz.allaq@school.om',
    raw_user_meta_data = jsonb_set(
      jsonb_set(
        jsonb_set(
          raw_user_meta_data,
          '{full_name_ar}',
          '"عبدالعزيز علاق"'
        ),
        '{full_name_en}',
        '"Abdulaziz Allaq"'
      ),
      '{username}',
      '"abdulaziz.allaq"'
    ),
    updated_at = NOW()
  WHERE id = v_abdulaziz_id;
  
  -- Update auth.identities for Abdulaziz
  UPDATE auth.identities
  SET 
    identity_data = jsonb_set(
      identity_data,
      '{email}',
      '"abdulaziz.allaq@school.om"'
    ),
    updated_at = NOW()
  WHERE user_id = v_abdulaziz_id;
  
  RAISE NOTICE '✅ Updated Abdulaziz: % → عبدالعزيز علاق', v_abdulaziz_id;
  
  -- Update class_sessions teacher references
  UPDATE public.class_sessions
  SET updated_at = NOW()
  WHERE teacher_id IN (v_majed_id, v_abdulaziz_id);
  
  RAISE NOTICE '✅ Updated class_sessions';
END $$;
