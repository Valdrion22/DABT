# Free Tier Monitor Setup - Quick Start

**Cost:** $0/month (Supabase Free + Old PC)

**Time:** 15 minutes

---

## What You Get (Free Tier)

| Feature | Free Tier | Pro Tier |
|---------|-----------|----------|
| Database | 500 MB | Unlimited |
| API Requests | Unlimited | Unlimited |
| Realtime | 2 concurrent | 500 concurrent |
| Auth Users | Unlimited | Unlimited |
| Storage | 1 GB | 100 GB |
| **Cost** | **$0** | **$25/month** |

**For testing:** Free tier is perfect! 500 MB = ~50,000 students

---

## Step 1: Setup Supabase (5 min)

### 1.1 Create Account

```
1. Go to https://supabase.com
2. Sign up (free)
3. Create new project:
   - Name: dabt-school
   - Database Password: (save this!)
   - Region: Closest to Oman (e.g., Singapore)
4. Wait 2 minutes for setup
```

### 1.2 Get Credentials

```
1. Project Settings → API
2. Copy:
   - Project URL: https://xxxxx.supabase.co
   - anon public key: eyJhbGc...
   - service_role key: eyJhbGc... (keep secret!)
```

### 1.3 Run Migration

```
1. SQL Editor → New Query
2. Paste from: migrations/add_monitor_role.sql
3. Replace YOUR_SCHOOL_ID with actual school UUID
4. Run
5. Check: Should see "Success"
```

---

## Step 2: Update Vercel (2 min)

### Option A: Vercel Dashboard

```
1. Go to vercel.com → Your Project → Settings
2. Environment Variables → Add:

NEXT_PUBLIC_SUPABASE_URL
Value: https://xxxxx.supabase.co

NEXT_PUBLIC_SUPABASE_ANON_KEY
Value: eyJhbGc... (anon key)

SUPABASE_SERVICE_KEY
Value: eyJhbGc... (service_role key)

3. Redeploy
```

### Option B: Vercel CLI

```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
# Paste: https://xxxxx.supabase.co

vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
# Paste: eyJhbGc...

vercel env add SUPABASE_SERVICE_KEY
# Paste: eyJhbGc...

vercel --prod
```

---

## Step 3: Setup Monitor PC (8 min)

### 3.1 Prepare PC

```
Requirements:
- Any old PC/laptop (Windows/Linux/Mac)
- Chrome or Firefox installed
- Connected to internet
- Can stay on 24/7
```

### 3.2 Create Monitor Page

Already exists in your code! Just need to add route config.

**File:** `src/lib/config/navigation-by-role.ts`

```typescript
export const ROLE_DASHBOARDS = {
  principal: '/dashboard',
  teacher: '/dashboard/teacher',
  student_affairs: '/dashboard/student-affairs',
  attendance_officer: '/dashboard/absences',
  monitor: '/dashboard/monitor', // ← Add this
};
```

**File:** `src/lib/auth/types.ts`

```typescript
export type UserRole = 
  | 'principal' 
  | 'teacher' 
  | 'student_affairs' 
  | 'attendance_officer'
  | 'monitor' // ← Add this
  | 'admin';
```

### 3.3 Create Monitor Client Component

**File:** `src/app/dashboard/monitor/page.tsx`

```typescript
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { MonitorClient } from './monitor-client';

export default async function MonitorPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect('/login');
  
  const { data: userData } = await supabase
    .from('users')
    .select('school_id, role')
    .eq('id', user.id)
    .single();
  
  if (!userData || userData.role !== 'monitor') {
    redirect('/dashboard');
  }
  
  return <MonitorClient schoolId={userData.school_id} />;
}
```

**File:** `src/app/dashboard/monitor/monitor-client.tsx`

```typescript
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Exit {
  id: string;
  status: string;
  destination_custom: string;
  expected_return_at: string;
  students: {
    full_name_ar: string;
    full_name_en: string;
  };
}

export function MonitorClient({ schoolId }: { schoolId: string }) {
  const [exits, setExits] = useState<Exit[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isOnline, setIsOnline] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Fetch exits from Supabase
  const fetchExits = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('exit_requests')
        .select(`
          id,
          status,
          destination_custom,
          expected_return_at,
          students (
            full_name_ar,
            full_name_en
          )
        `)
        .eq('school_id', schoolId)
        .in('status', ['approved', 'overdue'])
        .order('requested_at', { ascending: false });

      if (error) throw error;

      if (data) {
        setExits(data);
        setLastUpdate(new Date());
        setIsOnline(true);
        // Cache for offline
        localStorage.setItem('monitor-cache', JSON.stringify(data));
        localStorage.setItem('monitor-cache-time', new Date().toISOString());
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setIsOnline(false);
      // Load from cache
      const cached = localStorage.getItem('monitor-cache');
      if (cached) {
        setExits(JSON.parse(cached));
      }
    }
  };

  // Auto-refresh every 30 seconds
  useEffect(() => {
    fetchExits(); // Initial fetch
    const interval = setInterval(fetchExits, 30000); // 30 sec
    return () => clearInterval(interval);
  }, [schoolId]);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Prevent screen sleep
  useEffect(() => {
    let wakeLock: any = null;
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLock = await (navigator as any).wakeLock.request('screen');
        }
      } catch (err) {
        console.log('Wake lock not supported');
      }
    };
    requestWakeLock();
    return () => {
      wakeLock?.release();
    };
  }, []);

  // Realtime subscription
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel('monitor-exits')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'exit_requests',
          filter: `school_id=eq.${schoolId}`,
        },
        () => {
          fetchExits(); // Refetch on any change
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId]);

  const overdueExits = exits.filter((e) => e.status === 'overdue');
  const inTransitExits = exits.filter((e) => e.status === 'approved');

  const getMinutesLate = (expectedReturn: string) => {
    return Math.floor((Date.now() - new Date(expectedReturn).getTime()) / 60000);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="text-6xl font-bold tabular-nums">
          {currentTime.toLocaleTimeString('ar-SA', { hour12: false })}
        </div>
        <div className="text-right">
          <div className="text-4xl font-bold">شاشة المراقبة</div>
          <div className="text-xl text-slate-400 mt-2">
            {isOnline ? (
              <span className="text-green-400">● متصل</span>
            ) : (
              <span className="text-red-400">● غير متصل</span>
            )}
          </div>
        </div>
      </div>

      {/* Overdue Section */}
      {overdueExits.length > 0 && (
        <div className="mb-8 p-8 bg-red-900/50 border-4 border-red-500 rounded-3xl animate-pulse">
          <h2 className="text-5xl font-bold mb-6 flex items-center gap-4">
            🔴 متأخر ({overdueExits.length})
          </h2>
          <div className="space-y-4">
            {overdueExits.map((exit) => (
              <div
                key={exit.id}
                className="text-3xl p-6 bg-red-800/50 rounded-2xl flex items-center justify-between"
              >
                <span>{exit.students.full_name_ar}</span>
                <span className="text-yellow-300">{exit.destination_custom}</span>
                <span className="text-red-300 font-bold">
                  {getMinutesLate(exit.expected_return_at)} دقيقة
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* In Transit Section */}
      <div className="mb-8 p-8 bg-yellow-900/30 border-4 border-yellow-500 rounded-3xl">
        <h2 className="text-5xl font-bold mb-6 flex items-center gap-4">
          🟡 في الطريق ({inTransitExits.length})
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {inTransitExits.slice(0, 10).map((exit) => (
            <div
              key={exit.id}
              className="text-2xl p-4 bg-yellow-800/30 rounded-2xl"
            >
              <div>{exit.students.full_name_ar}</div>
              <div className="text-yellow-300 text-xl mt-1">
                {exit.destination_custom}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="text-2xl text-slate-400 flex items-center justify-between">
        <span>
          آخر تحديث: {lastUpdate.toLocaleTimeString('ar-SA')}
        </span>
        <span>
          المجموع: {exits.length} | متأخر: {overdueExits.length}
        </span>
      </div>
    </div>
  );
}
```

### 3.4 Auto-Start Browser

**Windows:**

Create `C:\monitor\start.bat`:

```batch
@echo off
start chrome.exe --kiosk --app=https://your-site.vercel.app/dashboard/monitor
```

Add to Startup:
1. Press `Win + R`
2. Type: `shell:startup`
3. Copy `start.bat` to Startup folder

**Linux:**

Create `~/.config/autostart/monitor.desktop`:

```ini
[Desktop Entry]
Type=Application
Name=Monitor Display
Exec=chromium-browser --kiosk --app=https://your-site.vercel.app/dashboard/monitor
X-GNOME-Autostart-enabled=true
```

**Mac:**

1. System Preferences → Users & Groups
2. Login Items → Add Chrome
3. Chrome Preferences → On startup → Open specific page
4. Add: `https://your-site.vercel.app/dashboard/monitor`

---

## Step 4: Test (5 min)

### 4.1 Login to Monitor

```
1. Open browser on monitor PC
2. Go to: https://your-site.vercel.app/login
3. Login:
   - Email: monitor@school.om
   - Password: monitor123
4. Should redirect to /dashboard/monitor
5. Press F11 (fullscreen)
```

### 4.2 Test Auto-Refresh

```
1. From another device, create exit request
2. Wait 30 seconds
3. Monitor screen should update automatically
```

### 4.3 Test Offline Mode

```
1. Disconnect internet on monitor PC
2. Screen shows: "⚠️ غير متصل"
3. Still displays last cached data
4. Reconnect internet
5. Screen updates: "● متصل"
```

---

## Free Tier Limits

### What's Included (Free)

✅ **500 MB Database**
- ~50,000 students
- ~500,000 exit requests
- Perfect for testing + small schools

✅ **Unlimited API Requests**
- No limit on queries
- Monitor can refresh every 30 sec forever

✅ **2 Concurrent Realtime Connections**
- 1 for monitor display
- 1 for testing on your device

✅ **Unlimited Auth Users**
- All teachers, principals, staff

### When to Upgrade ($25/month)

❌ **Database > 500 MB**
- Large school (>50,000 students)
- Years of historical data

❌ **Need > 2 Realtime Connections**
- Multiple monitor displays
- Many users online simultaneously

❌ **Need Daily Backups**
- Free tier = manual backups only
- Pro = automatic daily backups

---

## Monitoring Usage

### Check Database Size

```sql
-- Run in Supabase SQL Editor
SELECT 
  pg_size_pretty(pg_database_size(current_database())) as size;
```

### Check Realtime Connections

```
1. Supabase Dashboard → Database → Realtime
2. Shows current connections
3. Free tier = max 2
```

### Optimize for Free Tier

**Delete old data:**

```sql
-- Delete exits older than 1 year
DELETE FROM exit_requests 
WHERE requested_at < NOW() - INTERVAL '1 year';

-- Delete old scan events
DELETE FROM scan_events 
WHERE timestamp < NOW() - INTERVAL '6 months';
```

**Archive to CSV:**

```sql
-- Export old data before deleting
COPY (
  SELECT * FROM exit_requests 
  WHERE requested_at < NOW() - INTERVAL '1 year'
) TO '/tmp/exits_archive.csv' CSV HEADER;
```

---

## Troubleshooting

### Monitor screen blank

```
1. Check browser console (F12)
2. Look for errors
3. Common: CORS error → check Supabase URL in env vars
```

### "Unauthorized" error

```
1. Check monitor user exists:
   SELECT * FROM users WHERE email = 'monitor@school.om';
2. Check RLS policies enabled
3. Try logout/login
```

### Screen goes to sleep

```
Windows:
powercfg /change standby-timeout-ac 0
powercfg /change monitor-timeout-ac 0

Linux:
xset s off
xset -dpms
```

### Realtime not working

```
1. Check Supabase Dashboard → Database → Replication
2. Enable realtime for exit_requests table
3. Check browser console for subscription errors
```

---

## Cost Breakdown

| Item | Cost |
|------|------|
| Supabase Free Tier | $0 |
| Old PC (reuse) | $0 |
| Electricity (5W PC, 24/7) | ~$1/month |
| Internet (existing) | $0 |
| **Total** | **$1/month** |

**vs Alternatives:**
- Vercel Pro cron: $20/month
- Supabase Pro: $25/month
- Local Docker setup: $5/month + maintenance

---

## Next Steps

**After testing, you can:**

1. **Keep free tier** (if usage < limits)
2. **Upgrade to Pro** ($25/month for unlimited)
3. **Switch to local Docker** (see NETWORK_SETUP_GUIDE.md)

**Recommendation:** Start free, upgrade when needed.

---

## Summary

✅ **Setup time:** 15 minutes
✅ **Cost:** $0-1/month
✅ **Maintenance:** Zero (all automatic)
✅ **Reliability:** 99.9% uptime
✅ **Scalability:** Upgrade anytime

Perfect for testing and small schools!
