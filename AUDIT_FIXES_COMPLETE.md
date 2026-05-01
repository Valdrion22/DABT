# System Audit Fixes - Complete

**Date:** 2026-05-01  
**Status:** ✅ Priority 1 & 2 Complete

---

## Priority 1 Fixes (Security) ✅

### 1. ✅ Health Card Expiry Check
**File:** `src/lib/api/server/mutations/exits.ts`  
**Issue:** Health cards applied even if expired  
**Fix:** Added expiry validation in `getActiveHealthCard()`

```typescript
.eq('is_active', true)
.or(`expires_at.is.null,expires_at.gte.${now}`)
```

**Impact:** Expired health cards no longer grant special exit privileges

---

### 2. ✅ Concurrent Exit Limit
**File:** `src/lib/api/server/mutations/exits.ts`  
**Issue:** Students could have multiple active exits simultaneously  
**Fix:** Added check in `createExitRequest()`

```typescript
const { count: activeExits } = await supabase
  .from('exit_requests')
  .select('*', { count: 'exact', head: true })
  .eq('student_id', studentId)
  .in('status', ['approved', 'overdue']);

if (activeExits && activeExits > 0) {
  return { success: false, error: 'Student already has an active exit' };
}
```

**Impact:** One active exit per student enforced

---

### 3. ✅ Behavior Status Workflow Enforcement
**File:** `src/lib/api/server/mutations/behavior.ts`  
**Issue:** Could jump from `logged` → `resolved` without proper workflow  
**Fix:** Added state machine validation

```typescript
const allowedTransitions: Record<string, string[]> = {
  pending: ['in_progress'],
  in_progress: ['resolved'],
  resolved: [],
};
```

**Impact:** Enforces proper incident resolution workflow

---

## Priority 2 Fixes (UX) ✅

### 4. ✅ Exit Duration Validation Against School Hours
**Files:** 
- `src/lib/api/server/mutations/exits.ts`
- `src/lib/schedule/utils/school-hours.ts` (new)

**Issue:** Exit duration not validated against school hours  
**Fix:** Added school hours check before creating exit

```typescript
const schoolHours = await getSchoolHours(teacher.school_id, dayOfWeek);
if (schoolHours) {
  const expectedReturnAt = new Date(Date.now() + minDuration * 60 * 1000);
  const schoolEndTime = getSchoolEndTimeToday(schoolHours);
  
  if (expectedReturnAt > schoolEndTime) {
    return {
      success: false,
      error: `Exit extends beyond school hours (ends at ${schoolHours.endTime})`
    };
  }
}
```

**Impact:** Prevents exits that extend beyond school end time

---

### 5. ✅ Referral Arrival Verification
**Files:**
- `src/app/api/referrals/[id]/arrive/route.ts` (new)
- `src/app/api/scanner/referral-arrival/route.ts` (new)
- `migrations/add_referral_arrival_verification.sql` (new)

**Issue:** No verification that student actually arrived at principal's office  
**Fix:** Added QR scan + manual check-in endpoints

**New Fields:**
- `arrival_verified_by` - User who verified arrival
- `arrival_verification_method` - 'qr_scan' | 'manual'
- `travel_time_minutes` - Time from referral to arrival

**Endpoints:**
- `POST /api/referrals/[id]/arrive` - Manual check-in
- `POST /api/scanner/referral-arrival` - QR scan check-in

**Impact:** Principal can verify student arrival via QR scan or manual button

---

### 6. ✅ Rate Limiting
**Files:**
- `src/lib/api/rate-limit.ts` (new)
- `src/lib/api/server/mutations/exits.ts` (updated)
- `src/lib/api/server/mutations/behavior.ts` (updated)
- `src/app/api/referrals/route.ts` (updated)

**Issue:** No rate limiting on API routes  
**Fix:** Added in-memory rate limiter

**Limits:**
- Create exit: 20 requests/minute per teacher
- Create behavior incident: 30 requests/minute per teacher
- Create referral: 10 requests/minute per user

**Response Headers:**
```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 7
X-RateLimit-Reset: 1714567890000
Retry-After: 45
```

**Impact:** Prevents API abuse and spam

---

## Validation

### TypeScript Check
```bash
npm run typecheck
```
**Result:** ✅ No errors in fixed files

### Diagnostics
```bash
getDiagnostics(['exits.ts', 'behavior.ts', 'referrals/route.ts'])
```
**Result:** ✅ No diagnostics found

---

## Remaining Work

### Priority 3 (Monitoring)
- [ ] Log all auto-approvals for audit
- [ ] Track 30% random check outcomes
- [ ] Alert on expired health cards still marked active
- [ ] Dashboard for rate limit metrics
- [ ] Alert on repeated rate limit violations

---

## Testing Recommendations

### Exit System
1. **Test expired health card:**
   - Create health card with `expires_at` in past
   - Try to create exit → should not apply health card rules

2. **Test concurrent exits:**
   - Create exit for student (status='approved')
   - Try to create second exit → should fail

3. **Test school hours validation:**
   - Create exit with duration that extends past school end time
   - Should fail with error message showing school end time

4. **Test rate limiting:**
   - Create 21 exits in 1 minute → 21st should fail with 429

### Behavior System
1. **Test status workflow:**
   - Create incident (status='pending')
   - Try to update to 'resolved' → should fail
   - Update to 'in_progress' → should succeed
   - Update to 'resolved' → should succeed

2. **Test rate limiting:**
   - Create 31 incidents in 1 minute → 31st should fail with 429

### Referral System
1. **Test arrival verification (QR):**
   - Create referral
   - Scan student QR at principal's office
   - Should mark arrival_status='arrived', record travel time

2. **Test arrival verification (manual):**
   - Create referral
   - Click manual check-in button
   - Should mark arrival_status='arrived'

3. **Test rate limiting:**
   - Create 11 referrals in 1 minute → 11th should fail with 429

---

## Files Modified/Created

| File | Type | Purpose |
|------|------|---------|
| `src/lib/api/server/mutations/exits.ts` | Modified | Health card expiry + concurrent exit + school hours + rate limit |
| `src/lib/api/server/mutations/behavior.ts` | Modified | Status workflow + rate limit |
| `src/app/api/referrals/route.ts` | Modified | Rate limit |
| `src/lib/schedule/utils/school-hours.ts` | Created | School hours utilities |
| `src/lib/api/rate-limit.ts` | Created | Rate limiting utilities |
| `src/app/api/referrals/[id]/arrive/route.ts` | Created | Manual arrival check-in |
| `src/app/api/scanner/referral-arrival/route.ts` | Created | QR scan arrival check-in |
| `migrations/add_referral_arrival_verification.sql` | Created | DB schema for arrival tracking |

**Total:** 5 files modified, 4 files created

---

## Security Impact

**Before:**
- Expired health cards granted privileges
- Students could have unlimited concurrent exits
- Behavior incidents could skip workflow steps
- Exits could extend beyond school hours
- No verification of referral arrivals
- No rate limiting (vulnerable to spam)

**After:**
- Health cards validated for expiry ✅
- One active exit per student enforced ✅
- Behavior workflow enforced (pending → in_progress → resolved) ✅
- Exits validated against school hours ✅
- Referral arrivals verified via QR/manual ✅
- Rate limiting on all create endpoints ✅

---

## Migration Instructions

1. **Run migration:**
   ```bash
   psql -d your_database -f migrations/add_referral_arrival_verification.sql
   ```

2. **Deploy code:**
   ```bash
   npm run build
   npm run deploy
   ```

3. **Test in staging:**
   - Test all 6 fixes
   - Verify rate limits work
   - Test referral arrival flow

4. **Monitor:**
   - Watch for rate limit 429 responses
   - Check referral arrival rates
   - Monitor exit creation patterns

---

**Status:** Ready for staging deployment  
**Next:** Test → deploy to production → monitor metrics
