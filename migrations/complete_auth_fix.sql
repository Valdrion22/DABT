-- Complete fix for Muhanna school auth issues
-- 1. Delete all @dabt.local duplicates from auth.users
-- 2. Update all @school.om auth.users with correct password
-- 3. Create missing auth.users records

DO $$
DECLARE
  v_school_id UUID := '62e9ac1a-9c3b-426a-9847-efa0b0c94345';
  v_password TEXT := 'Muhana@123';
  v_user RECORD;
  v_auth_exists BOOLEAN;
BEGIN
  RAISE NOTICE 'Starting complete auth fix...';
  
  -- Step 1: Delete @dabt.local auth.users (keep @school.om)
  FOR v_user IN
    SELECT id, email FROM auth.users WHERE email LIKE '%@dabt.local'
  LOOP
    DELETE FROM auth.identities WHERE user_id = v_user.id;
    DELETE FROM auth.users WHERE id = v_user.id;
    RAISE NOTICE '🗑️ Deleted @dabt.local: %', v_user.email;
  END LOOP;
  
  -- Step 2: For each public.users, ensure auth.users exists
  FOR v_user IN
    SELECT id, email, username, full_name_ar, full_name_en, role, roles, active_role
    FROM public.users
    WHERE school_id = v_school_id
      AND is_active = true
      AND email LIKE '%@school.om'
    ORDER BY role, full_name_ar
  LOOP
    -- Check if auth.users exists
    SELECT EXISTS(SELECT 1 FROM auth.users WHERE id = v_user.id) INTO v_auth_exists;
    
    IF NOT v_auth_exists THEN
      -- Create auth.users
      BEGIN
        INSERT INTO auth.users (
          instance_id, id, aud, role, email, encrypted_password,
          email_confirmed_at, confirmation_sent_at,
          raw_app_meta_data, raw_user_meta_data,
          created_at, updated_at, confirmation_token, recovery_token
        ) VALUES (
          '00000000-0000-0000-0000-000000000000',
          v_user.id,
          'authenticated',
          'authenticated',
          v_user.email,
          crypt(v_password, gen_salt('bf')),
          NOW(),
          NOW(),
          jsonb_build_object(
            'provider', 'email',
            'providers', ARRAY['email'],
            'role', v_user.role::text,
            'roles', COALESCE(v_user.roles::text[], ARRAY[v_user.role::text]),
            'school_id', v_school_id::text
          ),
          jsonb_build_object(
            'role', v_user.role::text,
            'roles', COALESCE(v_user.roles::text[], ARRAY[v_user.role::text]),
            'active_role', COALESCE(v_user.active_role::text, v_user.role::text),
            'school_id', v_school_id::text,
            'full_name_ar', v_user.full_name_ar,
            'full_name_en', v_user.full_name_en,
            'username', v_user.username,
            'must_change_password', true
          ),
          NOW(),
          NOW(),
          '',
          ''
        );
        
        -- Create identity
        INSERT INTO auth.identities (
          id, user_id, provider_id, identity_data, provider,
          last_sign_in_at, created_at, updated_at
        ) VALUES (
          gen_random_uuid(),
          v_user.id,
          v_user.id::text,
          jsonb_build_object(
            'sub', v_user.id::text,
            'email', v_user.email,
            'email_verified', true
          ),
          'email',
          NOW(),
          NOW(),
          NOW()
        )
        ON CONFLICT (provider, provider_id) DO NOTHING;
        
        RAISE NOTICE '✅ Created: % (%)', v_user.full_name_ar, v_user.email;
      EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE '❌ Failed to create %: %', v_user.email, SQLERRM;
      END;
    ELSE
      -- Update existing auth.users
      UPDATE auth.users
      SET 
        email = v_user.email,
        encrypted_password = crypt(v_password, gen_salt('bf')),
        email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
        raw_user_meta_data = jsonb_build_object(
          'role', v_user.role::text,
          'roles', COALESCE(v_user.roles::text[], ARRAY[v_user.role::text]),
          'active_role', COALESCE(v_user.active_role::text, v_user.role::text),
          'school_id', v_school_id::text,
          'full_name_ar', v_user.full_name_ar,
          'full_name_en', v_user.full_name_en,
          'username', v_user.username,
          'must_change_password', true
        ),
        raw_app_meta_data = jsonb_build_object(
          'provider', 'email',
          'providers', ARRAY['email'],
          'role', v_user.role::text,
          'roles', COALESCE(v_user.roles::text[], ARRAY[v_user.role::text]),
          'school_id', v_school_id::text
        ),
        updated_at = NOW()
      WHERE id = v_user.id;
      
      -- Update identity
      UPDATE auth.identities
      SET 
        identity_data = jsonb_build_object(
          'sub', v_user.id::text,
          'email', v_user.email,
          'email_verified', true
        ),
        updated_at = NOW()
      WHERE user_id = v_user.id AND provider = 'email';
      
      RAISE NOTICE '✅ Updated: % (%)', v_user.full_name_ar, v_user.email;
    END IF;
  END LOOP;
  
  RAISE NOTICE '✅ Complete! All users ready with password: %', v_password;
END $$;
