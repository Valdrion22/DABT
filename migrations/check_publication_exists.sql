-- Check if supabase_realtime publication exists
SELECT 
  pubname,
  pubowner::regrole as owner,
  puballtables,
  pubinsert,
  pubupdate,
  pubdelete,
  pubtruncate
FROM pg_publication
WHERE pubname = 'supabase_realtime';

-- If empty result, publication doesn't exist
-- If shows result, publication exists

-- List all tables currently in publication
SELECT 
  schemaname,
  tablename
FROM pg_publication_tables
WHERE pubname = 'supabase_realtime'
ORDER BY tablename;

-- If empty, no tables added yet
