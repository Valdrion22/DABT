# Monitor System Implementation Plan

**Purpose:** 24/7 exit monitoring using dedicated PC at school (free alternative to Vercel Pro cron)

**Status:** Planned - Not Implemented

**Last Updated:** 2026-04-26

---

## Overview

Dedicated PC at school runs browser 24/7 displaying monitor dashboard. Client-side polling checks overdue exits every 30 seconds. No server-side cron needed.

---

## Architecture

```
┌─────────────────────────────────────────┐
│  School PC (Always On)                  │
│  ┌───────────────────────────────────┐  │
│  │  Browser (Kiosk Mode)             │  │
│  │  /dashboard/monitor               │  │
│  │                                   │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │  Auto-Refresh (30 sec)      │  │  │
│  │  │  checkOverdueExitsClient()  │  │  │
│  │  └─────────────────────────────┘  │  │
│  │                                   │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │  Realtime Subscriptions     │  │  │
│  │  │  (Supabase)                 │  │  │
│  │  └─────────────────────────────┘  │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
           │
           ▼
    ┌──────────────┐
    │  Supabase    │
    │  Database    │
    └──────────────┘
```

---

## Components to Build

### 1. Database Changes

**File:** `migrations/add_monitor_role.sql`

```sql
-- Add monitor role to enum
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'monitor';

-- Create monitor user
INSERT INTO auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_user_meta_data
) VALUES (
  gen_random_uuid(),
  'monitor@school.om',
  crypt('monitor123', gen_salt('bf')),
  NOW(),
  jsonb_build_object(
    'role', 'monitor',
    'school_id', 'YOUR_SCHOOL_ID',
    'person_id', NULL,
    'full_name_ar', 'شاشة المراقبة',
    'full_name_en', 'Monitor Display'
  )
);

-- Insert into users table
INSERT INTO users (
  id,
  school_id,
  email,
  username,
  full_name_ar,
  full_name_en,
  role,
  active
)
SELECT
  id,
  (raw_user_meta_data->>'school_id')::uuid,
  email,
  'monitor',
  'شاشة المراقبة',
  'Monitor Display',
  'monitor',
  true
FROM auth.users
WHERE email = 'monitor@school.om';

-- RLS policies for monitor role
CREATE POLICY "monitor_read_all_exits"
ON exit_requests FOR SELECT
TO authenticated
USING (
  auth.jwt() ->> 'role' = 'monitor'
  AND school_id::text = auth.jwt() ->> 'school_id'
);

CREATE POLICY "monitor_read_students"
ON students FOR SELECT
TO authenticated
USING (
  auth.jwt() ->> 'role' = 'monitor'
  AND school_id::text = auth.jwt() ->> 'school_id'
);

CREATE POLICY "monitor_read_health_cards"
ON health_cards FOR SELECT
TO authenticated
USING (
  auth.jwt() ->> 'role' = 'monitor'
  AND school_id::text = auth.jwt() ->> 'school_id'
);

-- No INSERT/UPDATE/DELETE policies for monitor (read-only)
```

**Notes:**
- Replace `YOUR_SCHOOL_ID` with actual school UUID
- Monitor has read-only access
- Can see all exits in school (no teacher_id filter)

---

### 2. Frontend Pages

#### A. Monitor Dashboard Page

**File:** `src/app/dashboard/monitor/page.tsx`

```tsx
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

#### B. Monitor Client Component

**File:** `src/app/dashboard/monitor/monitor-client.tsx`

**Features:**
- Fullscreen layout (no sidebar/topbar)
- Large text (readable from distance)
- Auto-refresh every 30 sec
- Overdue exits highlighted (red pulse animation)
- Current time display (large)
- Prevents screen sleep
- Auto-reconnect on internet drop
- Realtime updates via Supabase

**Layout:**
```
┌─────────────────────────────────────────┐
│  🕐 14:35:42          شاشة المراقبة     │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  🔴 OVERDUE (3)                   │  │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │  │
│  │  أحمد محمد - العيادة - 25 دقيقة  │  │
│  │  فاطمة علي - المكتبة - 18 دقيقة  │  │
│  │  سعيد خالد - الإدارة - 12 دقيقة  │  │
│  └───────────────────────────────────┘  │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  🟡 IN TRANSIT (5)                │  │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │  │
│  │  محمد سالم - الملعب - 5 دقائق    │  │
│  │  نورة أحمد - العيادة - 3 دقائق   │  │
│  │  ...                              │  │
│  └───────────────────────────────────┘  │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  📊 TODAY'S STATS                 │  │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │  │
│  │  Total: 45  |  Returned: 37      │  │
│  │  In Transit: 5  |  Overdue: 3    │  │
│  └───────────────────────────────────┘  │
│                                         │
│  Last updated: 14:35:42               │
└─────────────────────────────────────────┘
```

**Key Code:**
```tsx
'use client';

import { useEffect, useState } from 'react';
import { checkOverdueExitsClient } from '@/lib/exits/check-overdue';
import { createClient } from '@/lib/supabase/client';

export function MonitorClient({ schoolId }: { schoolId: string }) {
  const [exits, setExits] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Auto-refresh every 30 seconds
  useEffect(() => {
    const checkOverdue = async () => {
      await checkOverdueExitsClient();
      // Fetch latest exits
      const supabase = createClient();
      const { data } = await supabase
        .from('exit_requests')
        .select('*, students(*)')
        .eq('school_id', schoolId)
        .in('status', ['approved', 'overdue'])
        .order('requested_at', { ascending: false });
      
      if (data) setExits(data);
    };
    
    checkOverdue(); // Initial
    const interval = setInterval(checkOverdue, 30000); // Every 30 sec
    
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
        wakeLock = await (navigator as any).wakeLock?.request('screen');
      } catch (err) {
        console.log('Wake lock failed:', err);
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
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'exit_requests',
        filter: `school_id=eq.${schoolId}`
      }, () => {
        // Refetch on any change
        checkOverdueExitsClient();
      })
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId]);
  
  const overdueExits = exits.filter(e => e.status === 'overdue');
  const inTransitExits = exits.filter(e => e.status === 'approved');
  
  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="text-6xl font-bold tabular-nums">
          {currentTime.toLocaleTimeString('ar-SA', { hour12: false })}
        </div>
        <div className="text-4xl font-bold">شاشة المراقبة</div>
      </div>
      
      {/* Overdue Section */}
      {overdueExits.length > 0 && (
        <div className="mb-8 p-8 bg-red-900/50 border-4 border-red-500 rounded-3xl animate-pulse">
          <h2 className="text-5xl font-bold mb-6 flex items-center gap-4">
            🔴 متأخر ({overdueExits.length})
          </h2>
          <div className="space-y-4">
            {overdueExits.map(exit => (
              <div key={exit.id} className="text-3xl p-4 bg-red-800/50 rounded-2xl">
                {exit.students.full_name_ar} - {exit.destination_custom} - 
                {Math.floor((Date.now() - new Date(exit.expected_return_at).getTime()) / 60000)} دقيقة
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
          {inTransitExits.slice(0, 10).map(exit => (
            <div key={exit.id} className="text-2xl p-4 bg-yellow-800/30 rounded-2xl">
              {exit.students.full_name_ar} - {exit.destination_custom}
            </div>
          ))}
        </div>
      </div>
      
      {/* Stats */}
      <div className="text-2xl text-slate-400">
        آخر تحديث: {currentTime.toLocaleTimeString('ar-SA')}
      </div>
    </div>
  );
}
```

---

### 3. Navigation Config Updates

**File:** `src/lib/config/navigation-by-role.ts`

```ts
export const ROLE_DASHBOARDS = {
  principal: '/dashboard',
  teacher: '/dashboard/teacher',
  student_affairs: '/dashboard/student-affairs',
  attendance_officer: '/dashboard/absences',
  monitor: '/dashboard/monitor', // ← Add this
};
```

**File:** `src/lib/auth/types.ts`

```ts
export type UserRole = 
  | 'principal' 
  | 'teacher' 
  | 'student_affairs' 
  | 'attendance_officer'
  | 'monitor' // ← Add this
  | 'admin';
```

---

### 4. PC Setup Scripts

#### Windows Setup

**File:** `docs/monitor/WINDOWS_SETUP.md`

```markdown
# Windows PC Setup for Monitor

## 1. Disable Sleep

```powershell
# Run as Administrator
powercfg /change standby-timeout-ac 0
powercfg /change monitor-timeout-ac 0
powercfg /change hibernate-timeout-ac 0
```

## 2. Auto-Start Browser on Boot

Create file: `C:\Users\Public\Desktop\start-monitor.bat`

```batch
@echo off
start chrome.exe --kiosk --app=https://your-app.vercel.app/dashboard/monitor
```

Add to Startup:
1. Press `Win + R`
2. Type `shell:startup`
3. Copy `start-monitor.bat` to Startup folder

## 3. Auto-Login (Optional)

```powershell
# Run as Administrator
netplwiz
# Uncheck "Users must enter a user name and password"
# Enter monitor PC credentials
```

## 4. Browser Settings

Chrome flags (paste in address bar):
```
chrome://flags/#enable-webusb
chrome://flags/#enable-experimental-web-platform-features
```

Enable:
- WebUSB
- Experimental Web Platform features
```

#### Linux Setup

**File:** `docs/monitor/LINUX_SETUP.md`

```markdown
# Linux PC Setup for Monitor

## 1. Disable Sleep

```bash
sudo systemctl mask sleep.target suspend.target hibernate.target hybrid-sleep.target
```

## 2. Auto-Start Browser on Boot

Create file: `~/.config/autostart/monitor.desktop`

```ini
[Desktop Entry]
Type=Application
Name=Monitor Display
Exec=chromium-browser --kiosk --app=https://your-app.vercel.app/dashboard/monitor
X-GNOME-Autostart-enabled=true
```

## 3. Auto-Login

Edit `/etc/gdm3/custom.conf`:

```ini
[daemon]
AutomaticLoginEnable=true
AutomaticLogin=monitor-user
```

## 4. Prevent Screen Blanking

```bash
xset s off
xset -dpms
xset s noblank
```

Add to `~/.xinitrc` for persistence.
```

---

## Implementation Checklist

### Phase 1: Database Setup
- [ ] Run `migrations/add_monitor_role.sql`
- [ ] Update school_id in migration
- [ ] Verify monitor user created
- [ ] Test login with `monitor@school.om` / `monitor123`

### Phase 2: Frontend Development
- [ ] Create `src/app/dashboard/monitor/page.tsx`
- [ ] Create `src/app/dashboard/monitor/monitor-client.tsx`
- [ ] Update `src/lib/config/navigation-by-role.ts`
- [ ] Update `src/lib/auth/types.ts`
- [ ] Add monitor role to `src/lib/supabase/types.ts`

### Phase 3: Testing
- [ ] Test auto-refresh (30 sec interval)
- [ ] Test overdue detection
- [ ] Test realtime updates
- [ ] Test wake lock (screen stays on)
- [ ] Test auto-reconnect on internet drop

### Phase 4: PC Setup
- [ ] Choose dedicated PC at school
- [ ] Install OS (Windows/Linux)
- [ ] Disable sleep/hibernate
- [ ] Configure auto-login
- [ ] Configure browser auto-start
- [ ] Test 24/7 operation

### Phase 5: Deployment
- [ ] Deploy code to Vercel
- [ ] Login to monitor account on school PC
- [ ] Verify fullscreen display
- [ ] Monitor for 24 hours
- [ ] Document any issues

---

## Cost Analysis

| Item | Cost |
|------|------|
| Old PC/laptop | $0 (reuse existing) |
| Electricity (24/7) | ~$2-5/month |
| Internet | $0 (school existing) |
| Software | $0 (all free) |
| **Total** | **$2-5/month** |

**vs Alternatives:**
- Vercel Pro cron: $20/month
- Supabase Pro pg_cron: $25/month
- Client-side only: $0 but gaps in monitoring

---

## Maintenance

**Weekly:**
- Check PC is running
- Verify browser still open
- Check for Windows updates

**Monthly:**
- Restart PC
- Clear browser cache
- Check disk space

**Quarterly:**
- Update browser
- Review logs for errors
- Test failover (what if PC dies?)

---

## Troubleshooting

**PC goes to sleep:**
- Re-run sleep disable commands
- Check BIOS power settings

**Browser crashes:**
- Add to startup script: restart on crash
- Use `--disable-gpu` flag if graphics issues

**Internet drops:**
- Monitor auto-reconnects via Supabase realtime
- Check router/network stability

**Screen turns off:**
- Re-enable wake lock in browser
- Check monitor power settings

---

## Future Enhancements

**When upgrade to Supabase Pro:**
- Migrate to pg_cron (more reliable)
- Keep monitor display for visibility
- Add SMS/push notifications
- Add sound alerts for critical overdue

**Additional Features:**
- Multi-school support (rotate between schools)
- TV display mode (larger text, simpler layout)
- Alert sound for red-level overdue
- QR code for quick return scanning

---

## Security Notes

**Monitor account:**
- Read-only access (can't create/edit)
- No sensitive data visible
- Separate from teacher accounts
- Can be disabled anytime

**PC security:**
- Use dedicated user account
- No admin privileges
- Firewall enabled
- Auto-updates enabled

---

**Status:** Ready for implementation when needed

**Priority:** Medium (works fine with client-side for now, implement when scaling)

**Estimated Time:** 4-6 hours total
