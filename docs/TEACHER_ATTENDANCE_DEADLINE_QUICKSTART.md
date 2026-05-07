# Teacher Attendance Deadline System - Quick Start Guide

## 🎯 What This System Does

### For Students (القاعدة الجديدة للطلاب)
**يجب أن لا يكون الطالب غاب في أي حصة بدون عذر لكي يحصل على حضور اليوم كامل**

- Student must attend ALL lessons to get full day attendance
- Missing even ONE lesson without excuse = absent for the entire day
- حضر كل الحصص و غاب في حصة = غياب اليوم كامل

### For Teachers (القاعدة الجديدة للمعلمين)
**إذا انشغل أو خرج من الحصة ولم يسجل الغياب يلغى غياب حصته**

- Teacher has 10 minutes after lesson ends to record attendance
- If not recorded within 10 minutes → lesson attendance is cancelled
- Message shown: "غياب حصتك ملغي"
- Repeated violations → notifications sent to:
  - المدير (Principal)
  - مساعد المدير (Vice Principal)  
  - مسؤول الغياب (Attendance Officer)

## 🚀 Quick Setup (5 Steps)

### Step 1: Apply Database Migration

```bash
# Using Supabase CLI
cd your-project-directory
supabase db push
```

Or manually in Supabase SQL Editor:
1. Open Supabase Dashboard → SQL Editor
2. Copy contents of `supabase/migrations/20250507000001_teacher_attendance_deadline.sql`
3. Run the SQL

### Step 2: Set CRON_SECRET

Add to your `.env.local`:
```env
CRON_SECRET=your-secure-random-secret-here
```

Generate a secure secret:
```bash
# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Or using OpenSSL
openssl rand -hex 32
```

### Step 3: Store Secret in Supabase Vault

In Supabase SQL Editor:
```sql
INSERT INTO vault.secrets (name, secret)
VALUES ('cron_secret', 'your-secure-random-secret-here')
ON CONFLICT (name) DO UPDATE SET secret = EXCLUDED.secret;

GRANT USAGE ON SCHEMA vault TO postgres, service_role;
```

### Step 4: Setup Cron Job

In Supabase SQL Editor, run:
```sql
-- Enable pg_cron
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule the job (replace YOUR_DOMAIN with your actual domain)
SELECT cron.schedule(
  'check-attendance-deadlines',
  '*/5 * * * *',
  $$
  SELECT
    net.http_post(
      url := 'https://YOUR_DOMAIN.com/api/cron/check-attendance-deadlines',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('app.settings.cron_secret', true)
      ),
      timeout_milliseconds := 30000
    ) AS request_id;
  $$
);
```

### Step 5: Verify Setup

```sql
-- Check cron job is scheduled
SELECT * FROM cron.job WHERE jobname = 'check-attendance-deadlines';

-- Test the function manually
SELECT * FROM check_and_cancel_overdue_attendance_sessions();

-- Check for any violations
SELECT COUNT(*) FROM teacher_attendance_violations;
```

## ✅ Verification Checklist

- [ ] Migration applied successfully
- [ ] CRON_SECRET set in environment variables
- [ ] Secret stored in Supabase Vault
- [ ] Cron job scheduled and active
- [ ] Test function runs without errors
- [ ] New tables exist: `teacher_attendance_violations`, `notifications`
- [ ] New columns exist in `attendance_sessions`: `recording_deadline_at`, `is_auto_cancelled`, `cancellation_reason`

## 📊 How to Use

### For Teachers

1. **Open attendance session** as usual
2. **Watch the countdown timer** - shows time remaining
3. **Record attendance before deadline** - you have 10 minutes after lesson ends
4. **Finalize session** - click "إنهاء" button

**If you miss the deadline:**
- Session is automatically cancelled
- You'll see: "غياب حصتك ملغي"
- A violation record is created
- Admin staff are notified

### For Admin Staff

**View Violations Dashboard:**
```
/dashboard/attendance/violations
```

**Who can access:**
- Admin
- Principal (المدير)
- Vice Principal (مساعد المدير)
- Attendance Officer (مسؤول الغياب)

**What you'll see:**
- Total violations (last 30 days)
- Teachers with most violations
- Recent violations (last 7 days)
- Detailed violation history per teacher

### For Students

**No action needed** - the system automatically:
- Tracks attendance for each lesson
- Calculates daily attendance
- Applies the strict rule: must attend ALL lessons

## 🔍 Monitoring

### Check Cron Job Status

```sql
-- View recent cron runs
SELECT 
  status,
  return_message,
  start_time,
  end_time
FROM cron.job_run_details
WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'check-attendance-deadlines')
ORDER BY start_time DESC
LIMIT 10;
```

### View Recent Violations

```sql
SELECT 
  v.attendance_date,
  p.full_name_ar as teacher_name,
  per.name as period_name,
  s.name as section_name,
  v.detected_at,
  v.notified_at
FROM teacher_attendance_violations v
JOIN profiles p ON p.id = v.teacher_profile_id
JOIN periods per ON per.id = v.period_id
JOIN sections s ON s.id = v.section_id
ORDER BY v.detected_at DESC
LIMIT 20;
```

### Check Cancellation Rate

```sql
SELECT 
  COUNT(*) FILTER (WHERE is_auto_cancelled = true) as cancelled,
  COUNT(*) as total,
  ROUND(100.0 * COUNT(*) FILTER (WHERE is_auto_cancelled = true) / COUNT(*), 2) as rate_pct
FROM attendance_sessions
WHERE attendance_date >= CURRENT_DATE - INTERVAL '7 days';
```

## 🐛 Troubleshooting

### Problem: Cron job not running

**Solution:**
```sql
-- Check if pg_cron is enabled
SELECT * FROM pg_extension WHERE extname = 'pg_cron';

-- Check job status
SELECT * FROM cron.job WHERE jobname = 'check-attendance-deadlines';

-- Check for errors in job runs
SELECT * FROM cron.job_run_details 
WHERE status = 'failed' 
ORDER BY start_time DESC 
LIMIT 5;
```

### Problem: Notifications not sent

**Solution:**
```sql
-- Check if notifications table exists
SELECT COUNT(*) FROM notifications;

-- Check if recipients exist
SELECT 
  pr.role,
  COUNT(*) as count
FROM profile_roles pr
WHERE pr.role IN ('principal', 'vice_principal', 'attendance_officer')
GROUP BY pr.role;

-- Manually trigger notification function
SELECT * FROM notify_teacher_attendance_violations();
```

### Problem: Deadline not set on sessions

**Solution:**
```sql
-- Check if trigger exists
SELECT * FROM pg_trigger WHERE tgname = 'set_recording_deadline';

-- Check period end times
SELECT * FROM periods WHERE ends_at IS NULL;

-- Manually set deadline for a session
UPDATE attendance_sessions
SET recording_deadline_at = (attendance_date + (
  SELECT ends_at FROM periods WHERE id = period_id
) + INTERVAL '10 minutes')
WHERE id = 'YOUR_SESSION_ID';
```

### Problem: Sessions not being cancelled

**Solution:**
```sql
-- Check for overdue sessions
SELECT 
  id,
  attendance_date,
  recording_deadline_at,
  status,
  is_auto_cancelled
FROM attendance_sessions
WHERE status = 'open'
  AND recording_deadline_at < NOW()
  AND is_auto_cancelled = false;

-- Manually run the check function
SELECT * FROM check_and_cancel_overdue_attendance_sessions();
```

## 📱 UI Components

### Add Deadline Warning to Scanner

In your attendance scanner component, import and use:

```tsx
import { SessionDeadlineWarning } from '@/components/attendance/session-deadline-warning';

// In your component:
<SessionDeadlineWarning
  sessionId={session.id}
  recordingDeadlineAt={session.recording_deadline_at}
  status={session.status}
  isAutoCancelled={session.is_auto_cancelled}
  cancellationReason={session.cancellation_reason}
/>
```

This will show:
- Countdown timer when session is open
- Urgent warning when < 5 minutes remaining
- Cancellation message if session was auto-cancelled

## 🔐 Security Notes

1. **CRON_SECRET** must be kept secure
2. Only store in:
   - `.env.local` (not committed to git)
   - Supabase Vault
3. Never expose in client-side code
4. Rotate periodically (every 90 days recommended)

## 📈 Expected Behavior

### Timeline Example

```
10:00 AM - Lesson starts
10:45 AM - Lesson ends
10:55 AM - Deadline (10 minutes after lesson end)
11:00 AM - Cron job runs (every 5 minutes)
         - Finds session past deadline
         - Cancels session
         - Creates violation record
         - Sends notifications
```

### Notification Example

**Title:** تنبيه: عدم تسجيل حضور الحصة

**Message:**
```
المعلم: أحمد محمد
الصف: الصف العاشر - 7 - أ
الحصة: الحصة الثانية
التاريخ: 2025-05-07

لم يتم تسجيل حضور الطلاب خلال 10 دقائق من انتهاء الحصة.
تم إلغاء حضور الحصة تلقائياً.

عدد المخالفات في آخر 7 أيام: 2
```

## 🎓 Training Materials

### For Teachers (للمعلمين)

**ما الجديد؟**
- لديك 10 دقائق بعد انتهاء الحصة لتسجيل الحضور
- سترى مؤقت يعد تنازلياً
- إذا لم تسجل خلال المهلة، سيتم إلغاء حضور الحصة تلقائياً

**ماذا أفعل؟**
1. افتح جلسة الحضور كالمعتاد
2. امسح بطاقات الطلاب
3. انتبه للمؤقت
4. اضغط "إنهاء" قبل انتهاء الوقت

### For Students (للطلاب)

**ما الجديد؟**
- يجب حضور جميع الحصص للحصول على حضور اليوم كامل
- الغياب في حصة واحدة = غياب اليوم كامل
- إلا إذا كان لديك عذر رسمي

## 📞 Support

If you encounter issues:

1. Check this guide first
2. Review the troubleshooting section
3. Check Supabase logs
4. Review cron job run details
5. Contact system administrator

## 🔄 Updates

To update the system:

1. Pull latest changes
2. Apply new migrations: `supabase db push`
3. Update environment variables if needed
4. Restart application
5. Verify cron job is still scheduled

## 📚 Additional Resources

- Full documentation: `docs/TEACHER_ATTENDANCE_DEADLINE_SYSTEM.md`
- Setup script: `scripts/setup-attendance-deadline-cron.sql`
- Migration file: `supabase/migrations/20250507000001_teacher_attendance_deadline.sql`
- Cron endpoint: `src/app/api/cron/check-attendance-deadlines/route.ts`
- Violations dashboard: `src/app/dashboard/attendance/violations/page.tsx`
- UI component: `src/components/attendance/session-deadline-warning.tsx`
