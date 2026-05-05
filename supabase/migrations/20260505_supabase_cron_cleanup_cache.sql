-- Move cache cleanup scheduling from Vercel Cron to Supabase Cron.
-- Before this job runs, store the production cron secret in Supabase Vault:
--   select vault.create_secret('your-cron-secret', 'cron_secret');

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM cron.job
    WHERE jobname = 'dabt-cleanup-cache-every-6-hours'
  ) THEN
    PERFORM cron.unschedule('dabt-cleanup-cache-every-6-hours');
  END IF;
END $$;

SELECT cron.schedule(
  'dabt-cleanup-cache-every-6-hours',
  '0 */6 * * *',
  $$
  SELECT net.http_post(
    url := 'https://dabtedu.vercel.app/api/cron/cleanup-cache',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        SELECT decrypted_secret
        FROM vault.decrypted_secrets
        WHERE name = 'cron_secret'
      )
    ),
    body := jsonb_build_object('source', 'supabase-cron', 'time', now()),
    timeout_milliseconds := 30000
  );
  $$
);
