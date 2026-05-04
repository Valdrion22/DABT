-- Setup pg_cron for overdue exit checks
-- Replaces Vercel Cron (now that pg_cron available on free tier)

-- STEP 1: Run this in Supabase SQL Editor to enable extension
-- CREATE EXTENSION IF NOT EXISTS pg_cron;

-- STEP 2: Use Supabase Dashboard Cron UI instead of SQL
-- Go to: Database > Cron Jobs > Create a new cron job
-- 
-- Name: check-overdue-exits
-- Schedule: */5 * * * *
-- Type: SQL Snippet
-- SQL:

WITH overdue_exits AS (
  SELECT 
    er.id,
    er.expected_return_at,
    er.student_id,
    hc.extra_time_minutes,
    EXTRACT(EPOCH FROM (NOW() - er.expected_return_at)) / 60 AS minutes_overdue
  FROM exit_requests er
  LEFT JOIN health_cards hc 
    ON hc.student_id = er.student_id 
    AND hc.is_active = true
  WHERE er.status = 'approved'
    AND er.expected_return_at < NOW()
)
UPDATE exit_requests
SET 
  status = 'overdue',
  overdue_level = CASE
    WHEN oe.minutes_overdue - COALESCE(oe.extra_time_minutes, 0) BETWEEN 5 AND 10 THEN 'yellow'
    WHEN oe.minutes_overdue - COALESCE(oe.extra_time_minutes, 0) BETWEEN 10 AND 15 THEN 'orange'
    WHEN oe.minutes_overdue - COALESCE(oe.extra_time_minutes, 0) > 15 THEN 'red'
    ELSE 'yellow'
  END
FROM overdue_exits oe
WHERE exit_requests.id = oe.id
  AND oe.minutes_overdue - COALESCE(oe.extra_time_minutes, 0) >= 5;
