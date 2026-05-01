-- ============================================================
-- CREATE PRINCIPAL AND VICE PRINCIPAL TEST USERS
-- ============================================================
-- Run this after creating auth users via Supabase dashboard or script
-- ============================================================

-- Get the school ID (replace with your actual school ID)
DO $$
DECLARE
  v_school_id UUID;
  v_principal_auth_id UUID;
  v_vice_principal_auth_id UUID;
BEGIN
  -- Get first school (or specify your school ID)
  SELECT id INTO v_school_id FROM schools LIMIT 1;
  
  IF v_school_id IS NULL THEN
    RAISE EXCEPTION 'No school found. Create a school first.';
  END IF;

  RAISE NOTICE 'Using school_id: %', v_school_id;

  -- ============================================================
  -- PRINCIPAL USER
  -- ============================================================
  -- Email: principal@school.om
  -- Password: principal123 (set via Supabase Auth)
  
  -- Check if principal auth user exists
  SELECT id INTO v_principal_auth_id 
  FROM auth.users 
  WHERE email = 'principal@school.om';
  
  IF v_principal_auth_id IS NULL THEN
    RAISE NOTICE 'Principal auth user not found. Create via Supabase dashboard first with email: principal@school.om';
  ELSE
    RAISE NOTICE 'Found principal auth user: %', v_principal_auth_id;
    
    -- Insert or update principal user record
    INSERT INTO public.users (
      id,
      school_id,
      email,
      username,
      full_name_ar,
      full_name_en,
      role,
      is_active,
      created_at,
      updated_at
    ) VALUES (
      v_principal_auth_id,
      v_school_id,
      'principal@school.om',
      'principal',
      'أحمد المدير',
      'Ahmed Al-Mudir',
      'principal',
      true,
      NOW(),
      NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      school_id = EXCLUDED.school_id,
      role = EXCLUDED.role,
      full_name_ar = EXCLUDED.full_name_ar,
      full_name_en = EXCLUDED.full_name_en,
      is_active = EXCLUDED.is_active,
      updated_at = NOW();
    
    RAISE NOTICE 'Principal user record created/updated';
  END IF;

  -- ============================================================
  -- VICE PRINCIPAL USER
  -- ============================================================
  -- Email: vice.principal@school.om
  -- Password: vice123 (set via Supabase Auth)
  
  -- Check if vice principal auth user exists
  SELECT id INTO v_vice_principal_auth_id 
  FROM auth.users 
  WHERE email = 'vice.principal@school.om';
  
  IF v_vice_principal_auth_id IS NULL THEN
    RAISE NOTICE 'Vice principal auth user not found. Create via Supabase dashboard first with email: vice.principal@school.om';
  ELSE
    RAISE NOTICE 'Found vice principal auth user: %', v_vice_principal_auth_id;
    
    -- Insert or update vice principal user record
    INSERT INTO public.users (
      id,
      school_id,
      email,
      username,
      full_name_ar,
      full_name_en,
      role,
      is_active,
      created_at,
      updated_at
    ) VALUES (
      v_vice_principal_auth_id,
      v_school_id,
      'vice.principal@school.om',
      'vice_principal',
      'محمد نائب المدير',
      'Mohammed Al-Naib',
      'assistant_principal',
      true,
      NOW(),
      NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      school_id = EXCLUDED.school_id,
      role = EXCLUDED.role,
      full_name_ar = EXCLUDED.full_name_ar,
      full_name_en = EXCLUDED.full_name_en,
      is_active = EXCLUDED.is_active,
      updated_at = NOW();
    
    RAISE NOTICE 'Vice principal user record created/updated';
  END IF;

  RAISE NOTICE '============================================================';
  RAISE NOTICE 'SETUP COMPLETE';
  RAISE NOTICE '============================================================';
  RAISE NOTICE 'Principal: principal@school.om / principal123';
  RAISE NOTICE 'Vice Principal: vice.principal@school.om / vice123';
  RAISE NOTICE '============================================================';
  
END $$;
