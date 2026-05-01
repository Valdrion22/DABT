-- Username-first authentication
-- - Sync auth.users.email -> public.users.email automatically
-- - Update get_email_from_username RPC to be case-insensitive on input

-- 1) Sync auth email -> public users email on update.
CREATE OR REPLACE FUNCTION public.sync_user_email_from_auth()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email IS DISTINCT FROM OLD.email THEN
    UPDATE public.users
    SET email = NEW.email,
        updated_at = NOW()
    WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sync_user_email_from_auth ON auth.users;
CREATE TRIGGER sync_user_email_from_auth
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_user_email_from_auth();

-- 2) Insert sync: when auth user created with synthetic email, ensure public.users.email matches.
CREATE OR REPLACE FUNCTION public.sync_user_email_on_auth_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.users
  SET email = NEW.email
  WHERE id = NEW.id AND (email IS NULL OR email IS DISTINCT FROM NEW.email);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sync_user_email_on_auth_insert ON auth.users;
CREATE TRIGGER sync_user_email_on_auth_insert
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_user_email_on_auth_insert();

-- 3) RPC: case-insensitive username lookup, returns email used for sign-in.
CREATE OR REPLACE FUNCTION public.get_email_from_username(input_username text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_email TEXT;
BEGIN
  IF input_username IS NULL OR length(trim(input_username)) = 0 THEN
    RETURN NULL;
  END IF;

  SELECT email INTO user_email
  FROM public.users
  WHERE username = LOWER(trim(input_username))
    AND is_active = true
    AND is_locked = false;

  RETURN user_email;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_email_from_username(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_email_from_username(text) TO authenticated, anon;
