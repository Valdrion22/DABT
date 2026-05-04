-- Complete fix for Muhanna school auth.users
-- Update existing or create new auth.users with correct structure

DO $$
DECLARE
  v_school_id UUID := '62e9ac1a-9c3b-426a-9847-efa0b0c94345';
  v_password TEXT := 'Muhana@123';
  v_user RECORD;
  v_updated INTEGER := 0;
  v_created INTEGER := 0;
  v_exists BOOLEAN;
BEGIN
  RAISE NOTICE 'Starting Muhanna auth fix...';
  
  FOR v_user IN
    SELECT id, email, username, full_name_ar, full_name_en, role, roles, active_role
    FROM public.users
    WHERE school_id = v_school_id
      AND is_active = true
    ORDER BY role, full_name_ar
  LOOP
    -- Check if auth.users exists
    SELECT EXISTS(SELECT 1 FROM auth.users WHERE id = v_user.id) INTO v_exists;
    
    IF v_exists THEN
      -- Update existing
      UPDATE auth.users
      SET 
        email = v_user.email,
        encrypted_password = crypt(v_password, gen_salt('bf')),
        email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
        raw_app_meta_data = jsonb_build_object(
          'provider', 'email',
          'providers', ARRAY['email']
        ),
        raw_user_meta_data = jsonb_build_object(
          'role', v_user.role::text,
          'roles', COALESCE(v_user.roles::text[], ARRAY[v_user.role::text]),
          'active_role', COALESCE(v_user.active_role::text, v_user.role::text),
          'school_id', v_school_id::text,
          'full_name_ar', v_user.full_name_ar,
          'full_name_en', v_user.full_name_en,
          'username', v_user.username
        ),
        updated_at = NOW()
      WHERE id = v_user.id;
      
      -- Update or create identity
      IF EXISTS(SELECT 1 FROM auth.identities WHERE user_id = v_user.id AND provider = 'email') THEN
        UPDATE auth.identities
        SET 
          identity_data = jsonb_build_object(
            'sub', v_user.id::text,
            'email', v_user.email,
            'email_verified', true
          ),
          updated_at = NOW()
        WHERE user_id = v_user.id AND provider = 'email';
      ELSE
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
        );
      END IF;
      
      v_updated := v_updated + 1;
      RAISE NOTICE '✅ Updated: % (%)', v_user.full_name_ar, v_user.email;
    ELSE
      -- Create new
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
            'providers', ARRAY['email']
          ),
          jsonb_build_object(
            'role', v_user.role::text,
            'roles', COALESCE(v_user.roles::text[], ARRAY[v_user.role::text]),
            'active_role', COALESCE(v_user.active_role::text, v_user.role::text),
            'school_id', v_school_id::text,
            'full_name_ar', v_user.full_name_ar,
            'full_name_en', v_user.full_name_en,
            'username', v_user.username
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
        );
        
        v_created := v_created + 1;
        RAISE NOTICE '✅ Created: % (%)', v_user.full_name_ar, v_user.email;
      EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE '❌ Failed: % - %', v_user.email, SQLERRM;
      END;
    END IF;
  END LOOP;
  
  RAISE NOTICE '';
  RAISE NOTICE '📊 Summary:';
  RAISE NOTICE '   Updated: %', v_updated;
  RAISE NOTICE '   Created: %', v_created;
  RAISE NOTICE '   Password: %', v_password;
  RAISE NOTICE '';
  RAISE NOTICE '✅ All Muhanna accounts ready!';
END $$;
