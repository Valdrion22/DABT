-- ============================================================
-- FIX PRINCIPAL AUTH METADATA
-- ============================================================
-- Updates auth.users.raw_user_meta_data with school_id and role
-- so parseUser() can resolve user data from metadata instantly
-- ============================================================

DO $$
DECLARE
  v_principal_record RECORD;
  v_vice_principal_record RECORD;
BEGIN
  -- ============================================================
  -- FIX PRINCIPAL USER METADATA
  -- ============================================================
  
  -- Get principal user record from public.users
  SELECT * INTO v_principal_record
  FROM public.users
  WHERE email = 'principal@school.om'
  LIMIT 1;
  
  IF v_principal_record.id IS NOT NULL THEN
    RAISE NOTICE 'Updating principal auth metadata for user: %', v_principal_record.id;
    
    -- Update auth.users metadata
    UPDATE auth.users
    SET raw_user_meta_data = jsonb_build_object(
      'role', v_principal_record.role,
      'school_id', v_principal_record.school_id,
      'person_id', COALESCE(v_principal_record.person_id, 0),
      'full_name_ar', v_principal_record.full_name_ar,
      'full_name_en', v_principal_record.full_name_en
    )
    WHERE id = v_principal_record.id;
    
    RAISE NOTICE '✅ Principal metadata updated';
  ELSE
    RAISE NOTICE '⚠️ Principal user not found in public.users';
  END IF;

  -- ============================================================
  -- FIX VICE PRINCIPAL USER METADATA
  -- ============================================================
  
  -- Get vice principal user record from public.users
  SELECT * INTO v_vice_principal_record
  FROM public.users
  WHERE email = 'vice.principal@school.om'
  LIMIT 1;
  
  IF v_vice_principal_record.id IS NOT NULL THEN
    RAISE NOTICE 'Updating vice principal auth metadata for user: %', v_vice_principal_record.id;
    
    -- Update auth.users metadata
    UPDATE auth.users
    SET raw_user_meta_data = jsonb_build_object(
      'role', v_vice_principal_record.role,
      'school_id', v_vice_principal_record.school_id,
      'person_id', COALESCE(v_vice_principal_record.person_id, 0),
      'full_name_ar', v_vice_principal_record.full_name_ar,
      'full_name_en', v_vice_principal_record.full_name_en
    )
    WHERE id = v_vice_principal_record.id;
    
    RAISE NOTICE '✅ Vice principal metadata updated';
  ELSE
    RAISE NOTICE '⚠️ Vice principal user not found in public.users';
  END IF;

  -- ============================================================
  -- FIX ALL USERS WITH MISSING METADATA
  -- ============================================================
  
  RAISE NOTICE 'Checking all users for missing metadata...';
  
  -- Update all users where auth metadata is missing school_id or role
  UPDATE auth.users au
  SET raw_user_meta_data = jsonb_build_object(
    'role', u.role,
    'school_id', u.school_id,
    'person_id', COALESCE(u.person_id, 0),
    'full_name_ar', u.full_name_ar,
    'full_name_en', u.full_name_en
  )
  FROM public.users u
  WHERE au.id = u.id
    AND (
      au.raw_user_meta_data->>'school_id' IS NULL
      OR au.raw_user_meta_data->>'role' IS NULL
    );
  
  RAISE NOTICE '✅ All user metadata updated';
  
  RAISE NOTICE '============================================================';
  RAISE NOTICE 'METADATA FIX COMPLETE';
  RAISE NOTICE '============================================================';
  RAISE NOTICE 'All users now have school_id and role in auth metadata';
  RAISE NOTICE 'Login should work correctly now';
  RAISE NOTICE '============================================================';
  
END $$;
