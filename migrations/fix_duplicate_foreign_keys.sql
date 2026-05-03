-- Fix duplicate foreign key constraints
-- Run this in Supabase SQL Editor
-- Strategy: Keep standard Postgres naming (*_fkey), drop custom naming (fk_*)

BEGIN;

-- ============================================
-- EXIT_REQUESTS: Drop 4 duplicate constraints
-- ============================================

-- 1. approved_by (keep exit_requests_approved_by_fkey)
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'fk_exit_approved_by' 
    AND table_name = 'exit_requests'
  ) THEN
    ALTER TABLE exit_requests DROP CONSTRAINT fk_exit_approved_by;
    RAISE NOTICE '✓ Dropped fk_exit_approved_by';
  END IF;
END $$;

-- 2. requested_by (keep exit_requests_requested_by_fkey)
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'fk_exit_requested_by' 
    AND table_name = 'exit_requests'
  ) THEN
    ALTER TABLE exit_requests DROP CONSTRAINT fk_exit_requested_by;
    RAISE NOTICE '✓ Dropped fk_exit_requested_by';
  END IF;
END $$;

-- 3. return_verified_by (keep exit_requests_return_verified_by_fkey)
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'fk_exit_return_verified_by' 
    AND table_name = 'exit_requests'
  ) THEN
    ALTER TABLE exit_requests DROP CONSTRAINT fk_exit_return_verified_by;
    RAISE NOTICE '✓ Dropped fk_exit_return_verified_by';
  END IF;
END $$;

-- 4. school_id (keep exit_requests_school_id_fkey)
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'fk_exit_school' 
    AND table_name = 'exit_requests'
  ) THEN
    ALTER TABLE exit_requests DROP CONSTRAINT fk_exit_school;
    RAISE NOTICE '✓ Dropped fk_exit_school';
  END IF;
END $$;

-- ============================================
-- HEALTH_CARDS: Drop 2 duplicate constraints
-- ============================================

-- 5. issued_by (keep health_cards_issued_by_fkey)
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'fk_health_cards_issued_by' 
    AND table_name = 'health_cards'
  ) THEN
    ALTER TABLE health_cards DROP CONSTRAINT fk_health_cards_issued_by;
    RAISE NOTICE '✓ Dropped fk_health_cards_issued_by';
  END IF;
END $$;

-- 6. school_id (keep health_cards_school_id_fkey)
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'fk_health_cards_school' 
    AND table_name = 'health_cards'
  ) THEN
    ALTER TABLE health_cards DROP CONSTRAINT fk_health_cards_school;
    RAISE NOTICE '✓ Dropped fk_health_cards_school';
  END IF;
END $$;

COMMIT;

-- ============================================
-- VERIFY: Should see only *_fkey constraints
-- ============================================
SELECT 
  tc.table_name,
  tc.constraint_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_name IN ('health_cards', 'exit_requests')
ORDER BY tc.table_name, tc.constraint_name;
