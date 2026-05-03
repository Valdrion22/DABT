-- Add username column to users table
-- Required for username-first authentication

DO $$
BEGIN
  -- Add username column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'users'
      AND column_name = 'username'
  ) THEN
    ALTER TABLE public.users
      ADD COLUMN username TEXT;
    
    RAISE NOTICE '✅ Added username column to public.users';
  ELSE
    RAISE NOTICE '⚠️ username column already exists';
  END IF;

  -- Add unique constraint on username
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'users_username_key'
      AND conrelid = 'public.users'::regclass
  ) THEN
    ALTER TABLE public.users
      ADD CONSTRAINT users_username_key UNIQUE (username);
    
    RAISE NOTICE '✅ Added unique constraint on username';
  ELSE
    RAISE NOTICE '⚠️ username unique constraint already exists';
  END IF;

  -- Add index on username for fast lookups
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = 'public'
      AND tablename = 'users'
      AND indexname = 'idx_users_username_lower'
  ) THEN
    CREATE INDEX idx_users_username_lower ON public.users (LOWER(username));
    
    RAISE NOTICE '✅ Added index on LOWER(username)';
  ELSE
    RAISE NOTICE '⚠️ username index already exists';
  END IF;
END $$;
