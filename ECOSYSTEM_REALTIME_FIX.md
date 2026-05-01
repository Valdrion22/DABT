# Ecosystem Real-Time Synchronization Fix

## Problem

Teacher marks student returned → Student Affairs dashboard doesn't update in real-time.

## Root Cause

1. **Query key mismatch**: Active exits client used `['active-exits', schoolId]` but unified realtime invalidated `['student-affairs-active-exits']`
2. **Missing realtime subscription**: Student Affairs dashboard didn't subscribe to realtime updates
3. **Missing revalidation paths**: Return API didn't revalidate Student Affairs routes

## Solution

### 1. Fixed Unified Realtime Query Invalidation

**File**: `src/lib/realtime/unified-realtime.ts`

Added missing query keys to `exit_requests` case:
```typescript
case 'exit_requests':
  queryClient.invalidateQueries({ queryKey: ['exits'] });
  queryClient.invalidateQueries({ queryKey: ['active-exits'] }); // ✅ Matches active-exits-client
  queryClient.invalidateQueries({ queryKey: ['late-returns'] });
  queryClient.invalidateQueries({ queryKey: ['student-affairs-active-exits'] });
  queryClient.invalidateQueries({ queryKey: ['student-affairs-stats'] }); // ✅ Added
  queryClient.invalidateQueries({ queryKey: ['leadership-overview'] });
  queryClient.invalidateQueries({ queryKey: ['live-movement'] });
  queryClient.invalidateQueries({ queryKey: ['dashboard-pending-counts'] });
  queryClient.invalidateQueries({ queryKey: ['teacher-schedule'] });
  queryClient.invalidateQueries({ queryKey: ['teacher-stats'] }); // ✅ Added
  break;
```

### 2. Enabled Realtime in Student Affairs Dashboard

**File**: `src/app/dashboard/student-affairs/student-affairs-client.tsx`

```typescript
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';

export function StudentAffairsDashboard({
  userName,
  userNameAr,
  schoolId,
  userId,  // ✅ Added
  role,    // ✅ Added
}: StudentAffairsDashboardProps) {
  // Enable unified realtime for Student Affairs
  useUnifiedRealtime({
    schoolId: schoolId || '',
    userId: userId || '',
    role: role || 'student_affairs',
  });
  // ...
}
```

**File**: `src/app/dashboard/dashboard-client.tsx`

Pass userId and role to Student Affairs:
```typescript
if (role === 'student_affairs') {
  return (
    <StudentAffairsDashboard
      userName={userName}
      userNameAr={userNameAr}
      schoolId={schoolId}
      userId={userId}  // ✅ Added
      role={role}      // ✅ Added
    />
  );
}
```

### 3. Enabled Realtime in Active Exits Page

**File**: `src/app/dashboard/active-exits/active-exits-client.tsx`

```typescript
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';

export function ActiveExitsClient({ schoolId, userId, initialExits }: ActiveExitsClientProps) {
  // Enable realtime updates
  useUnifiedRealtime({
    schoolId,
    userId,
    role: 'student_affairs',
  });
  
  const { data: exits = initialExits, refetch } = useQuery({
    queryKey: ['active-exits', schoolId], // ✅ Matches unified-realtime invalidation
    queryFn: async () => { /* ... */ },
    refetchInterval: 10000, // ✅ Reduced from 30s to 10s as backup
  });
}
```

### 4. Fixed Return API Revalidation

**File**: `src/lib/api/server/mutations/exits.ts`

```typescript
export async function markExitReturned(exitId: string, verificationMethod: string) {
  // ... update logic ...
  
  // Revalidate ALL relevant paths
  revalidatePath('/dashboard/exits');
  revalidatePath('/dashboard/active-exits');  // ✅ Added
  revalidatePath('/dashboard/principal/exits');
  revalidatePath('/dashboard');               // ✅ Added
  
  return { success: true, actualDurationMinutes };
}
```

## How It Works Now

### Flow: Teacher Marks Return

1. **Teacher clicks "Returned" button**
   - `ReturnButton` component calls `markExitReturned()`
   - Server action updates `exit_requests` table
   - Sets `status = 'returned'`, `returned_at = now()`

2. **Database triggers realtime event**
   - Supabase Realtime broadcasts UPDATE event
   - All subscribed clients receive notification

3. **Unified Realtime invalidates queries**
   - Teacher dashboard: `['exits']`, `['teacher-schedule']`, `['teacher-stats']`
   - Student Affairs: `['active-exits']`, `['student-affairs-stats']`
   - Principal: `['leadership-overview']`, `['live-movement']`

4. **React Query refetches data**
   - Active exits query refetches automatically
   - Student Affairs stats query refetches
   - Teacher dashboard updates

5. **UI updates instantly**
   - Exit disappears from active exits list
   - Stats counters update
   - Timeline shows return event

### Backup Polling

If realtime fails (network issues, Supabase downtime):
- Active exits refetches every 10 seconds
- Student Affairs stats refetch every 30 seconds
- Manual refresh button available

## Verification Checklist

- [x] Teacher dashboard subscribes to realtime
- [x] Student Affairs dashboard subscribes to realtime
- [x] Active exits page subscribes to realtime
- [x] Query keys match between client and realtime
- [x] Return API revalidates all paths
- [x] RLS policies allow SELECT for realtime
- [x] REPLICA IDENTITY FULL enabled on exit_requests
- [x] Realtime publication includes exit_requests

## Testing

### Manual Test

1. Open Teacher dashboard in one browser
2. Open Student Affairs dashboard in another browser
3. Create exit request from Teacher
4. Verify exit appears in Student Affairs active exits
5. Mark return from Teacher
6. **Verify exit disappears from Student Affairs within 1-2 seconds**

### Expected Behavior

- **Before fix**: Student Affairs updates after 30s (polling) or manual refresh
- **After fix**: Student Affairs updates within 1-2s (realtime)

## Performance Impact

- **Realtime subscriptions**: 6 channels per user (exits, attendance, behavior, referrals, health_cards, students)
- **Network overhead**: ~1KB per event
- **Query invalidations**: Targeted, only affected queries refetch
- **Polling reduction**: From 30s to 10s (backup only)

## Related Files

- `src/lib/realtime/unified-realtime.ts` - Realtime subscription logic
- `src/app/dashboard/student-affairs/student-affairs-client.tsx` - Student Affairs dashboard
- `src/app/dashboard/active-exits/active-exits-client.tsx` - Active exits page
- `src/lib/api/server/mutations/exits.ts` - Exit mutations
- `migrations/add_missing_realtime_select_policies.sql` - RLS policies
- `migrations/setup_realtime_complete.sql` - Realtime configuration

## Future Improvements

1. **Optimistic updates**: Update UI before server confirms
2. **Presence indicators**: Show who's viewing same exit
3. **Conflict resolution**: Handle simultaneous returns
4. **Offline queue**: Queue returns when offline
5. **Toast notifications**: "Student X returned" toast in Student Affairs

---

**Status**: ✅ Fixed
**Date**: 2026-04-30
**Impact**: All roles now see real-time updates across entire ecosystem
