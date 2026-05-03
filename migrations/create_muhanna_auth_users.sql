-- Create auth.users for all Muhanna school users
-- Run in Supabase SQL Editor

DO $$
DECLARE
  v_school_id UUID := '62e9ac1a-9c3b-426a-9847-efa0b0c94345';
  v_password TEXT := 'Muhana@123';
  v_user RECORD;
  v_auth_id UUID;
BEGIN
  FOR v_user IN
    SELECT id, email, username, full_name_ar, full_name_en, role, roles, active_role
    FROM public.users
    WHERE school_id = v_school_id
      AND is_active = true
      AND email LIKE '%@school.om'
    ORDER BY role, full_name_ar
  LOOP
    -- Check if already exists
    SELECT id INTO v_auth_id
    FROM auth.users
    WHERE email = v_user.email
    LIMIT 1;
    
    IF v_auth_id IS NULL THEN
      -- Create new auth.users record
      v_auth_id := v_user.id;
      
      INSERT INTO auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        confirmation_sent_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        confirmation_token,
        recovery_token,
        email_change,
        email_change_token_new,
        email_change_token_current,
        phone_change,
        phone_change_token,
        reauthentication_token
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
        '', '', '', '', '', '', ''
      );
      
      -- Create identity
      INSERT INTO auth.identities (
        id,
        user_id,
        provider_id,
        identity_data,
        provider,
        last_sign_in_at,
        created_at,
        updated_at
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
    ELSE
      -- Update existing auth.users record
      UPDATE auth.users
      SET 
        email = v_user.email,
        encrypted_password = crypt(v_password, gen_salt('bf')),
        email_confirmed_at = NOW(),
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
      WHERE id = v_auth_id;
      
      -- Update identity
      UPDATE auth.identities
      SET 
        identity_data = jsonb_build_object(
          'sub', v_user.id::text,
          'email', v_user.email,
          'email_verified', true
        ),
        updated_at = NOW()
      WHERE user_id = v_auth_id AND provider = 'email';
      
      RAISE NOTICE '✅ Updated: % (%)', v_user.full_name_ar, v_user.email;
    END IF;
  END LOOP;
END $$;
