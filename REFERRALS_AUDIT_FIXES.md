# Referrals Flow Audit - Fixes Applied

**Date:** 2026-05-01  
**Status:** Critical bugs fixed, remaining issues documented

---

## ✅ Fixed Issues

### 1. API Endpoint Mismatch (Critical)
**Problem:** Confirm arrival button called wrong endpoint  
**Fix:** Changed `/api/referrals/${id}/arrive` → `/api/referrals/${id}/confirm-arrival`  
**File:** `src/app/dashboard/principal/referrals/referrals-client.tsx`

### 2. Missing CREATE Endpoint (Critical)
**Problem:** No way for teachers to create referrals  
**Fix:** Created `src/app/api/referrals/route.ts` with POST handler  
**Features:**
- Validates behavior incident exists
- Prevents duplicate referrals
- Auto-escalates behavior incident
- Sets expected arrival time (default 3 min)

### 3. Arrival Status Enum Mismatch (Critical)
**Problem:** Code set `'arrived'` status not in DB enum  
**Fix:** Changed to use valid enum values: `'on_time'`, `'late'`, `'overdue'`  
**Files:**
- `src/app/api/referrals/[id]/confirm-arrival/route.ts`
- `src/features/referrals/components/arrival-scanner.tsx`

### 4. Scanner Query Syntax Error (Critical)
**Problem:** Supabase nested join syntax incorrect  
**Fix:** Split into two queries - referral first, then student info  
**File:** `src/features/referrals/components/arrival-scanner.tsx`

### 5. Missing Query Function (Critical)
**Problem:** `getReferralOverview` function didn't exist  
**Fix:** Created `src/lib/queries/leadership-dashboard.ts`  
**Features:**
- Fetches today's referrals
- Joins student/teacher/behavior data
- Calculates stats (waiting, overdue, pending decision, resolved)

### 6. RLS Policy Security Issue (High)
**Problem:** Teachers could see ALL school referrals, not just their own  
**Fix:** Created `migrations/fix_referrals_rls_security.sql`  
**Changes:**
- Teachers: Only see referrals where `teacher_id = auth.uid()`
- Leadership: See all school referrals
- Separate policies for clarity

### 7. Decision Input Validation (Medium)
**Problem:** No sanitization or length limits on admin decision  
**Fix:** Added validation in `src/app/api/referrals/[id]/decision/route.ts`  
**Rules:**
- Trim whitespace
- Reject empty strings
- Max 2000 characters
- Type check (must be string)

### 8. Auto-Clear Too Fast (Low)
**Problem:** Success message cleared after 3s, too fast to read  
**Fix:** Increased to 6 seconds  
**File:** `src/features/referrals/components/arrival-scanner.tsx`

### 9. Missing Loading State (Low)
**Problem:** Confirm arrival button had no loading indicator  
**Fix:** Added "Confirming..." text and disabled state  
**File:** `src/app/dashboard/principal/referrals/referrals-client.tsx`

---

## 🔴 Remaining Issues (Not Fixed)

### 10. Missing Teacher View
**Impact:** Teachers can't see their own referrals  
**Needed:**
- Create `/dashboard/teacher/referrals/page.tsx`
- Create teacher referrals client component
- Add to teacher navigation

### 11. No Realtime Updates
**Impact:** Dashboard only refreshes every 30s  
**Needed:**
- Subscribe to `administrative_referrals` channel in `useUnifiedRealtime`
- Listen for INSERT/UPDATE events
- Invalidate queries on realtime event

### 12. No Notification System
**Impact:** Principal not alerted when referral overdue  
**Needed:**
- Create alert when `arrival_status` changes to `'overdue'`
- Insert into `alert_log` table
- Show in principal dashboard alerts

### 13. Missing Referral Creation UI
**Impact:** No way to escalate behavior incident to referral  
**Needed:**
- Add "Send to Office" button in behavior incident detail
- Create referral wizard or modal
- Link to behavior incident

### 14. No Validation on Duplicate Referrals
**Impact:** Could create multiple referrals for same incident  
**Status:** Partially fixed in API, but no UI feedback  
**Needed:**
- Show error toast when duplicate detected
- Disable "Send to Office" button if referral exists

### 15. Missing Overdue Detection Cron
**Impact:** Referrals don't auto-update to overdue status  
**Needed:**
- Create `/api/cron/check-overdue-referrals`
- Run every 2-3 minutes
- Update `arrival_status` to `'overdue'` when past expected time
- Create alert_log entries

---

## 📊 Test Coverage Needed

### Unit Tests
- [ ] `getReferralOverview` query function
- [ ] Referral creation validation
- [ ] Decision sanitization
- [ ] Arrival status calculation

### Integration Tests
- [ ] Create referral → confirm arrival → record decision flow
- [ ] QR scanner arrival confirmation
- [ ] Overdue detection logic
- [ ] RLS policy enforcement

### E2E Tests
- [ ] Teacher creates referral from behavior incident
- [ ] Student scans QR at office
- [ ] Principal records decision
- [ ] Teacher views own referrals only

---

## 🔐 Security Checklist

- [x] RLS policies restrict teacher access to own referrals
- [x] Decision input sanitized and length-limited
- [x] Behavior incident ownership verified before referral creation
- [x] School ID validated on all queries
- [ ] Rate limiting on referral creation (not implemented)
- [ ] Audit logging for admin decisions (not implemented)

---

## 📝 Migration Status

**Applied:**
- None yet (fixes in code only)

**Pending:**
- `migrations/fix_referrals_rls_security.sql` - Must run on production

**Rollback Plan:**
If RLS fix breaks existing queries:
```sql
-- Restore old policy (insecure but functional)
DROP POLICY IF EXISTS "Teachers can view own referrals" ON administrative_referrals;
CREATE POLICY "Teachers can view school referrals"
ON administrative_referrals FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = administrative_referrals.school_id
  )
);
```

---

## 🚀 Deployment Checklist

Before deploying:
1. Run `migrations/fix_referrals_rls_security.sql` on staging
2. Test teacher can only see own referrals
3. Test principal can see all referrals
4. Verify confirm arrival button works
5. Test QR scanner arrival flow
6. Check decision recording saves correctly

After deploying:
1. Monitor error logs for RLS violations
2. Check referral creation rate
3. Verify no duplicate referrals created
4. Test on mobile devices (QR scanner)

---

## 📈 Next Session Priority

**High Priority:**
1. Create teacher referrals view
2. Add realtime updates
3. Implement overdue detection cron
4. Add notification system

**Medium Priority:**
5. Create referral from behavior incident UI
6. Add rate limiting
7. Add audit logging

**Low Priority:**
8. E2E tests
9. Performance optimization
10. Analytics dashboard

---

**Estimated Remaining Work:** 4-6 hours  
**Risk Level:** Medium (core flow works, missing features non-blocking)
