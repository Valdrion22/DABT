-- Fix behavior_incidents realtime subscription error
-- Add table to supabase_realtime publication if missing

-- 1. Check current publication
SELECT schemaname, tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
  AND tablename = 'behavior_incidents';

-- 2. Add to publication if missing
DO $$
BEGIN
  -- Check if table is already in publication
  IF NOT EXISTS (
    SELECT 1 
    FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
      AND tablename = 'behavior_incidents'
  ) THEN
    -- Add table to publication
    ALTER PUBLICATION supabase_realtime ADD TABLE behavior_incidents;
    RAISE NOTICE 'Added behavior_incidents to supabase_realtime publication';
  ELSE
    RAISE NOTICE 'behavior_incidents already in supabase_realtime publication';
  END IF;
END $$;

-- 3. Enable replica identity (required for realtime)
ALTER TABLE behavior_incidents REPLICA IDENTITY FULL;

-- 4. Verify setup
SELECT 
  'Publication' as check_type,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM pg_publication_tables 
      WHERE pubname = 'supabase_realtime' AND tablename = 'behavior_incidents'
    ) THEN '✅ In publication'
    ELSE '❌ Not in publication'
  END as status
UNION ALL
SELECT 
  'RLS Policies' as check_type,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE tablename = 'behavior_incidents' 
        AND cmd IN ('SELECT', 'ALL')
        AND policyname LIKE '%Realtime%'
    ) THEN '✅ Has realtime SELECT policy'
    ELSE '⚠️ No realtime SELECT policy'
  END as status
UNION ALL
SELECT 
  'Replica Identity' as check_type,
  CASE 
    WHEN (SELECT relreplident FROM pg_class WHERE relname = 'behavior_incidents') = 'f' 
    THEN '✅ FULL'
    ELSE '⚠️ Not FULL'
  END as status;
