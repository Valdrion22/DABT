-- Remove deprecated `assistant_principal` role from database.
-- Use enum value rename to avoid ALTER COLUMN TYPE issues with RLS policies.

BEGIN;

DO $$
DECLARE
  has_enum boolean;
  has_old_value boolean;
  has_new_value boolean;
BEGIN
  -- Check enum existence.
  SELECT EXISTS (
    SELECT 1
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'user_role' AND n.nspname = 'public'
  )
  INTO has_enum;

  -- If user_role enum exists, prefer RENAME VALUE (safe with policies).
  IF has_enum THEN
    SELECT EXISTS (
      SELECT 1
      FROM pg_enum e
      JOIN pg_type t ON t.oid = e.enumtypid
      JOIN pg_namespace n ON n.oid = t.typnamespace
      WHERE n.nspname = 'public'
        AND t.typname = 'user_role'
        AND e.enumlabel = 'assistant_principal'
    )
    INTO has_old_value;

    SELECT EXISTS (
      SELECT 1
      FROM pg_enum e
      JOIN pg_type t ON t.oid = e.enumtypid
      JOIN pg_namespace n ON n.oid = t.typnamespace
      WHERE n.nspname = 'public'
        AND t.typname = 'user_role'
        AND e.enumlabel = 'vice_principal'
    )
    INTO has_new_value;

    IF has_old_value AND NOT has_new_value THEN
      EXECUTE 'ALTER TYPE public.user_role RENAME VALUE ''assistant_principal'' TO ''vice_principal''';
    END IF;
  END IF;
END $$;

-- Migrate application user records (covers text/varchar role columns too).
UPDATE public.users
SET role = 'vice_principal'
WHERE role::text = 'assistant_principal';

-- Migrate auth metadata role keys
UPDATE auth.users
SET raw_app_meta_data = jsonb_set(raw_app_meta_data, '{role}', '"vice_principal"'::jsonb, true)
WHERE raw_app_meta_data ->> 'role' = 'assistant_principal';

UPDATE auth.users
SET raw_user_meta_data = jsonb_set(raw_user_meta_data, '{role}', '"vice_principal"'::jsonb, true)
WHERE raw_user_meta_data ->> 'role' = 'assistant_principal';

COMMIT;
