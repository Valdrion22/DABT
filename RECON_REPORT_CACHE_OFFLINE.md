# DABT v2 Recon Report: Cache & Offline

**Generated:** 2026-04-30  
**Scope:** React Query, Turso cache, IndexedDB, batch flows, N+1 risks, polling  
**Status:** Read-only reconnaissance complete

---

## 1. Cache Layer

### Turso Edge Cache
[src/lib/cache/turso.ts:1-350](src/lib/cache/turso.ts#L1)

**Architecture:** SQLite-based edge caching with TTL, hit/miss tracking, query result caching.

**Features:**
- Gracefully degrades if `TURSO_URL`/`TURSO_TOKEN` not set
- Cache invalidation via pattern matching
- Session caching (1 hour TTL)
- Query result caching (5 min default TTL)
- Cache statistics per school

**Usage:**
```typescript
const data = await getCached(schoolId, 'dashboard-stats', 
  () => fetchFromSupabase(), 
  { ttl: 300 }
);
```

**Status:** ✅ Implemented but **not widely used**. Only 3 call sites found:
1. [src/lib/api/server/queries/dashboard-stats.ts:20](src/lib/api/server/queries/dashboard-stats.ts#L20)
2. [src/lib/queries/leadership-dashboard.ts:100](src/lib/queries/leadership-dashboard.ts#L100)
3. [src/lib/cache/supabase-turso-adapter.ts:15](src/lib/cache/supabase-turso-adapter.ts#L15)

### React Query Cache
**Revalidation patterns:**

| Query | staleTime | refetchInterval | File |
|-------|-----------|-----------------|------|
| leadership-overview | 2 min | 5 min | [principal-dashboard-client.tsx:50](src/app/dashboard/principal/principal-dashboard-client.tsx#L50) |
| live-movement | 1 min | 2 min | [principal-dashboard-client.tsx:60](src/app/dashboard/principal/principal-dashboard-client.tsx#L60) |
| teacher-schedule | 5 min | false | [dashboard-client.tsx:120](src/app/dashboard/dashboard-client.tsx#L120) |
| dashboard-pending-counts | 2 min | false | [dashboard-client.tsx:180](src/app/dashboard/dashboard-client.tsx#L180) |

**Invalidation:** No explicit cache invalidation on mutations. Relies on:
1. `revalidatePath()` in server actions (Next.js cache)
2. Realtime subscriptions (debounced 1s)

### Realtime Subscriptions
[src/hooks/use-realtime-dashboard.ts:1-150](src/hooks/use-realtime-dashboard.ts#L1)

**Pattern:** Debounced invalidations (1s delay) to prevent request storms.

```typescript
// Listens to Supabase realtime channels
// Debounces invalidations to batch updates
useRealtimeDashboard(); // That's it!
```

**Channels:**
- `exits:school_id` — Exit updates
- `behavior:school_id` — Behavior updates
- `attendance:school_id` — Attendance updates

---

## 2. Offline Buffers

### Current State: ❌ No Offline Support

**Findings:**
- No service worker
- No IndexedDB buffering (except scanner session persistence — see below)
- No localStorage buffering
- Only `useOnlineStatus()` hook [src/hooks/use-online-status.ts:1-50](src/hooks/use-online-status.ts#L1) detects browser online/offline state

**Impact:**
- Exit/attendance mutations fail immediately if offline
- No retry queue or sync mechanism
- Scanner sessions lost on browser crash (partially mitigated by IndexedDB persistence)

### Scanner Session Persistence
[src/lib/scanner/session-persistence.ts:1-200](src/lib/scanner/session-persistence.ts#L1)

**Status:** ✅ Implemented but **not integrated**.

**Features:**
- Saves scanner sessions to IndexedDB
- Recovers sessions after browser crash
- Cleans up old sessions (24 hours)

**Usage:**
```typescript
await saveSession(session);
const recovered = await loadSession(sessionId);
```

**Gap:** Not called from scanner components. Dead code.

---

## 3. Batch Flows

### Attendance Batch Submit ✅
[src/app/api/attendance/batch-submit/route.ts:1-80](src/app/api/attendance/batch-submit/route.ts#L1)

**Pattern:** Efficient batch insert.

```typescript
// 1. Create single scan_session record
// 2. Batch insert attendance_logs (all students in one query)
const logs = scannedStudents.map(student => ({
  school_id, session_id, student_id, status, scanned_at
}));
await supabase.from('attendance_logs').insert(logs);
```

**Performance:** ✅ No N+1. Single session + single batch insert.

### Leadership Overview ✅
[src/lib/queries/leadership-dashboard.ts:100-180](src/lib/queries/leadership-dashboard.ts#L100)

**Pattern:** Parallel count queries.

```typescript
const [
  { count: totalStudents },
  { count: activeStudents },
  { count: presentToday },
  // ... 17 total queries
] = await Promise.all([...]);
```

**Performance:** ✅ No N+1. All queries run in parallel. Could optimize to single aggregation query but acceptable.

---

## 4. N+1 Risks

### Critical: Cron Job Health Card Check ❌
[src/lib/cron/check-overdue-exits.ts:60-75](src/lib/cron/check-overdue-exits.ts#L60)

**Pattern:** Query per overdue exit.

```typescript
for (const exit of overdueExits) {
  // N+1: Query health card for each exit
  const { data: healthCard } = await supabase
    .from('health_cards')
    .select('extra_time_minutes')
    .eq('student_id', exit.student_id)
    .single();
}
```

**Impact:** With 100 overdue exits = 100 health card queries.

**Fix:**
```typescript
// Batch fetch health cards upfront
const studentIds = overdueExits.map(e => e.student_id);
const { data: healthCards } = await supabase
  .from('health_cards')
  .select('student_id, extra_time_minutes')
  .in('student_id', studentIds);

const healthCardMap = new Map(
  healthCards.map(c => [c.student_id, c])
);

for (const exit of overdueExits) {
  const healthCard = healthCardMap.get(exit.student_id);
  // ...
}
```

### Medium: Dashboard Refetch After Mutation ⚠️
[src/app/dashboard/dashboard-client.tsx:200-220](src/app/dashboard/dashboard-client.tsx#L200)

**Pattern:** Invalidates all dashboard queries on refresh.

```typescript
const handleRefresh = async () => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ['teacher-schedule'] }),
    queryClient.invalidateQueries({ queryKey: ['dashboard-pending-counts'] }),
    queryClient.invalidateQueries({ queryKey: ['dashboard-activity'] }),
  ]);
  router.refresh();
};
```

**Impact:** Refetches entire dashboard after single mutation. Not N+1 but wasteful.

**Fix:** Invalidate only affected queries. Use optimistic updates.

---

## 5. Polling Intervals

| Component | Query | Interval | File |
|-----------|-------|----------|------|
| Principal Dashboard | leadership-overview | 5 min | [principal-dashboard-client.tsx:50](src/app/dashboard/principal/principal-dashboard-client.tsx#L50) |
| Principal Dashboard | live-movement | 2 min | [principal-dashboard-client.tsx:60](src/app/dashboard/principal/principal-dashboard-client.tsx#L60) |
| Realtime Hook | debounce | 1 sec | [use-realtime-dashboard.ts:20](src/hooks/use-realtime-dashboard.ts#L20) |
| Cron Job | check-overdue-exits | 5 min | [check-overdue-exits/route.ts:1](src/app/api/cron/check-overdue-exits/route.ts#L1) |

**Recommendation:** Replace polling with realtime subscriptions where possible. Principal dashboard already has realtime hook but still polls.

---

## 6. Exit Create/Return — Offline Support

### Current State: ❌ No Offline Support

**Exit Creation:**
[src/lib/api/server/mutations/exits.ts:200-280](src/lib/api/server/mutations/exits.ts#L200)

**Pattern:** Server action that fails if network unavailable.

```typescript
export async function createExit(data: ExitData) {
  const supabase = await createClient();
  // Fails immediately if offline
  const { data: exit, error } = await supabase
    .from('exit_requests')
    .insert(data);
}
```

**Exit Return:**
[src/lib/api/server/mutations/exits.ts:320-400](src/lib/api/server/mutations/exits.ts#L320)

**Pattern:** QR scan or manual button (30% random check).

```typescript
// Return supports QR scan or manual button
// 30% random check if manual button used
const requiresScan = Math.random() < 0.3;
```

**Health Card Rules:** Checked synchronously during creation [src/lib/api/server/mutations/exits.ts:240-250](src/lib/api/server/mutations/exits.ts#L240).

---

## 7. Gaps & Recommendations

### Critical
1. **No offline support** — Add service worker + IndexedDB for offline scan buffering
2. **N+1 in cron job** — Batch health card queries
3. **Scanner session persistence not integrated** — Connect to scanner components

### Medium
4. **Polling instead of realtime** — Replace polling with realtime subscriptions
5. **Dashboard refetch after mutation** — Use optimistic updates
6. **Turso cache underutilized** — Expand usage to more queries

### Low
7. **Leadership overview** — Consider single aggregation query instead of 17 parallel queries
8. **No retry logic** — Add retry for failed mutations

---

## 8. Phased Fix Plan

### Phase 1: Critical Performance (Week 1)
1. Fix N+1 in cron job (batch health card queries)
2. Integrate scanner session persistence
3. Add retry logic for failed mutations

### Phase 2: Offline Support (Week 2)
4. Add service worker for offline detection
5. Add IndexedDB buffering for attendance scans
6. Add sync queue for offline mutations

### Phase 3: Cache Optimization (Week 3)
7. Expand Turso cache usage
8. Replace polling with realtime subscriptions
9. Add optimistic updates for mutations

---

**Next:** Database layer audit (Supabase vs Turso responsibility map)
