-- Before running this script, save the following values in Supabase Vault:
--   waitlist_project_url: https://<project-ref>.supabase.co
--   waitlist_publishable_key: the project's public/publishable key
--   waitlist_cron_secret: the same random value configured as the
--     WAITLIST_CRON_SECRET Edge Function secret
-- pg_cron, pg_net, and Vault must be enabled in the Supabase project.

SELECT cron.unschedule(jobid)
FROM cron.job
WHERE jobname = 'process-waitlist-expirations';

SELECT cron.schedule(
  'process-waitlist-expirations',
  '* * * * *',
  $$
    SELECT net.http_post(
      url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'waitlist_project_url')
        || '/functions/v1/process-waitlist-expirations',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'apikey', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'waitlist_publishable_key'),
        'x-waitlist-cron-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'waitlist_cron_secret')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 10000
    ) AS request_id;
  $$
);
