-- Seed: Multi-role support
-- Adds role switching function and constraints

DO $$
BEGIN
  ALTER TABLE public.users ADD COLUMN IF NOT EXISTS roles user_role[] DEFAULT NULL;
  ALTER TABLE public.users ADD COLUMN IF NOT EXISTS active_role user_role DEFAULT NULL;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'check_active_role_in_roles'
      AND conrelid = 'public.users'::regclass
  ) THEN
    ALTER TABLE public.users
      ADD CONSTRAINT check_active_role_in_roles
      CHECK (active_role = ANY(roles));
  END IF;

  UPDATE public.users
  SET roles = ARRAY[role]::user_role[],
      active_role = role
  WHERE roles IS NULL;

  CREATE OR REPLACE FUNCTION public.switch_user_role(
    p_user_id UUID,
    p_new_role user_role
  ) RETURNS BOOLEAN AS $fn$
  DECLARE
    v_available_roles user_role[];
  BEGIN
    IF p_user_id <> auth.uid() THEN
      RETURN FALSE;
    END IF;

    SELECT roles INTO v_available_roles
    FROM public.users
    WHERE id = p_user_id
      AND is_active = true;

    IF p_new_role = ANY(v_available_roles) THEN
      UPDATE public.users
      SET active_role = p_new_role,
          updated_at = NOW()
      WHERE id = p_user_id;

      RETURN TRUE;
    END IF;

    RETURN FALSE;
  END;
  $fn$ LANGUAGE plpgsql SECURITY DEFINER;

  GRANT EXECUTE ON FUNCTION public.switch_user_role(UUID, user_role) TO authenticated;
END $$;
