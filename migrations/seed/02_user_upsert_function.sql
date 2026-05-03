-- Seed: User upsert function
-- Idempotent user creation for seed data

CREATE EXTENSION IF NOT EXISTS pgcrypto;

ALTER TABLE public.users ADD COLUMN IF NOT EXISTS roles user_role[] DEFAULT NULL;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS active_role user_role DEFAULT NULL;

CREATE OR REPLACE FUNCTION public.seed_imam_muhanna_upsert_user(
  p_email TEXT,
  p_username TEXT,
  p_full_name_ar TEXT,
  p_full_name_en TEXT,
  p_role user_role,
  p_roles user_role[],
  p_school_id UUID,
  p_password TEXT
) RETURNS UUID AS $$
DECLARE
  v_user_id UUID;
BEGIN
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = lower(p_email)
  LIMIT 1;

  IF v_user_id IS NULL THEN
    SELECT id INTO v_user_id
    FROM public.users
    WHERE email = lower(p_email)
    LIMIT 1;
  END IF;

  IF v_user_id IS NULL THEN
    v_user_id := gen_random_uuid();
  END IF;

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, confirmation_sent_at, raw_app_meta_data,
    raw_user_meta_data, created_at, updated_at
  )
  VALUES (
    '00000000-0000-0000-0000-000000000000',
    v_user_id,
    'authenticated',
    'authenticated',
    lower(p_email),
    crypt(p_password, gen_salt('bf')),
    NOW(),
    NOW(),
    jsonb_build_object('provider', 'email', 'providers', ARRAY['email'], 'role', p_role::text, 'roles', p_roles::text[], 'school_id', p_school_id, 'seed_account', true, 'must_change_password', true, 'must_update_email', true),
    jsonb_build_object('role', p_role::text, 'roles', p_roles::text[], 'active_role', p_role::text, 'school_id', p_school_id, 'full_name_ar', p_full_name_ar, 'full_name_en', p_full_name_en, 'seed_account', true, 'seed_email_placeholder', true, 'must_change_password', true, 'must_update_email', true),
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    raw_app_meta_data = EXCLUDED.raw_app_meta_data,
    raw_user_meta_data = EXCLUDED.raw_user_meta_data,
    updated_at = NOW();

  INSERT INTO auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  )
  VALUES (
    gen_random_uuid(),
    v_user_id,
    v_user_id::text,
    jsonb_build_object('sub', v_user_id::text, 'email', lower(p_email), 'email_verified', true, 'seed_email_placeholder', true, 'must_update_email', true),
    'email',
    NOW(),
    NOW(),
    NOW()
  )
  ON CONFLICT (provider, provider_id) DO UPDATE SET
    identity_data = EXCLUDED.identity_data,
    updated_at = NOW();

  INSERT INTO public.users (
    id, school_id, email, username, full_name_ar, full_name_en,
    role, roles, active_role, preferred_language, is_active, is_locked,
    failed_login_attempts, created_at, updated_at
  )
  VALUES (
    v_user_id, p_school_id, lower(p_email), p_username, p_full_name_ar, p_full_name_en,
    p_role, p_roles, p_role, 'ar', true, false, 0, NOW(), NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    school_id = EXCLUDED.school_id,
    email = EXCLUDED.email,
    username = EXCLUDED.username,
    full_name_ar = EXCLUDED.full_name_ar,
    full_name_en = EXCLUDED.full_name_en,
    role = EXCLUDED.role,
    roles = EXCLUDED.roles,
    active_role = CASE
      WHEN public.users.active_role = ANY(EXCLUDED.roles) THEN public.users.active_role
      ELSE EXCLUDED.active_role
    END,
    preferred_language = 'ar',
    is_active = true,
    is_locked = false,
    updated_at = NOW();

  RETURN v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
