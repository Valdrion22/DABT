# DABT v2 - Production Implementation Guide

**Status:** 🚀 Ready for Implementation  
**Timeline:** 5 weeks to production  
**Last Updated:** 2026-04-30

---

## Quick Start

```bash
# 1. Run security hardening migration
psql -d your_database -f migrations/999_production_security_hardening.sql

# 2. Set environment variables
echo "CRON_SECRET=$(openssl rand -hex 32)" >> .env.local

# 3. Install dependencies
npm install

# 4. Run type check
npm run typecheck

# 5. Run tests
npm test

# 6. Build for production
npm run build

# 7. Deploy
vercel --prod
```

---

## Phase 1: Security Hardening (Week 1)

### Day 1-2: Database Security

**Tasks:**
1. ✅ Run `999_production_security_hardening.sql` migration
2. ✅ Verify RLS policies with test queries
3. ✅ Test health card data visibility by role
4. ✅ Test user role escalation prevention
5. ✅ Verify audit logging triggers

**Verification:**
```sql
-- Test 1: Teacher cannot see sensitive health data
SET LOCAL role = 'authenticated';
SET LOCAL request.jwt.claims = '{"sub": "teacher-uuid", "role": "teacher"}';
SELECT * FROM health_cards WHERE student_id = 1;
-- Should only see practical fields, not condition_details or notes

-- Test 2: Teacher cannot change own role
UPDATE users SET role = 'principal' WHERE id = auth.uid();
-- Should fail with RLS violation

-- Test 3: Audit log created on health card change
INSERT INTO health_cards (...) VALUES (...);
SELECT * FROM audit_trail WHERE entity_type = 'health_cards' ORDER BY created_at DESC LIMIT 1;
-- Should see audit entry
```

### Day 3-4: API Security

**Tasks:**
1. ✅ Add rate limiting to all API routes
2. ✅ Add CSRF protection to mutation endpoints
3. ✅ Protect cron endpoints with CRON_SECRET
4. ✅ Add input validation with Zod
5. ✅ Test rate limiting with load testing

**Implementation:**
```typescript
// Example: Add rate limiting to API route
import { withRateLimitHandler, RATE_LIMITS } from '@/lib/middleware/rate-limit';

export const POST = withRateLimitHandler(
  async (request: NextRequest) => {
    // Your handler code
  },
  {
    ...RATE_LIMITS.WRITE,
    endpoint: '/api/attendance',
  }
);
```

```typescript
// Example: Add CSRF protection
import { withCSRFHandler } from '@/lib/middleware/csrf-protection';

export const POST = withCSRFHandler(
  async (request: NextRequest) => {
    // Your handler code
  }
);
```

**Verification:**
```bash
# Test rate limiting
for i in {1..150}; do
  curl -X POST http://localhost:3000/api/test \
    -H "Authorization: Bearer test-token"
done
# Should get 429 after 100 requests

# Test CSRF protection
curl -X POST http://localhost:3000/api/test \
  -H "Content-Type: application/json" \
  -d '{"data": "test"}'
# Should get 403 without CSRF token
```

### Day 5: Security Testing

**Tasks:**
1. Run security scan with `npm audit`
2. Test SQL injection prevention
3. Test XSS prevention
4. Test CSRF protection
5. Document security findings

---

## Phase 2: Role Completion (Week 2)

### Day 1-2: Vice Principal Permissions

**Tasks:**
1. ✅ Implement VP permission checks in API routes
2. ✅ Update UI to hide VP-restricted features
3. ✅ Test VP cannot modify schedules
4. ✅ Test VP cannot make final referral decisions
5. ✅ Test VP can view but not edit health cards

**Implementation:**
```typescript
// Example: Check VP permissions in API
import { hasPermission } from '@/lib/permissions/role-permissions';

export async function POST(request: NextRequest) {
  const { user, session } = await getAuthUser();
  
  if (!hasPermission(session.role, 'schedule', 'update')) {
    return NextResponse.json(
      { error: 'Insufficient permissions' },
      { status: 403 }
    );
  }
  
  // Continue...
}
```

**UI Updates:**
```typescript
// Example: Hide features from VP
import { hasPermission } from '@/lib/permissions/role-permissions';

{hasPermission(session.role, 'schedule', 'update') && (
  <Button onClick={handleEditSchedule}>
    Edit Schedule
  </Button>
)}
```

### Day 3-4: Referral Arrival Scanner

**Tasks:**
1. Create referral arrival scanner component
2. Add QR code scanning for referral confirmation
3. Calculate delay minutes
4. Update referral status on scan
5. Add to Student Affairs dashboard

**Files to Create:**
- `src/features/referrals/components/arrival-scanner.tsx`
- `src/app/api/referrals/confirm-arrival/route.ts`
- `src/app/dashboard/referrals/scan/page.tsx`

### Day 5: Principal Health Card UI

**Tasks:**
1. Create health card management page for principal
2. Add create/edit/delete health card forms
3. Add expiry date tracking
4. Add notification system for expiring cards
5. Test full workflow

**Files to Update:**
- `src/app/dashboard/principal/health-cards/page.tsx`
- `src/features/health-cards/components/health-card-form.tsx`

---

## Phase 3: Performance Optimization (Week 3)

### Day 1-2: Query Optimization

**Tasks:**
1. Optimize principal dashboard queries (12 → 4)
2. Add database indexes
3. Implement query result caching
4. Add React Query caching
5. Measure performance improvements

**Before:**
```typescript
// ❌ Sequential queries
const students = await supabase.from('students').select('*');
const attendance = await supabase.from('attendance_logs').select('*');
const exits = await supabase.from('exit_requests').select('*');
// ... 9 more queries
```

**After:**
```typescript
// ✅ Parallel queries
const [students, attendance, exits, ...] = await Promise.all([
  supabase.from('students').select('*'),
  supabase.from('attendance_logs').select('*'),
  supabase.from('exit_requests').select('*'),
  // ... all queries in parallel
]);
```

### Day 3-4: Code Splitting

**Tasks:**
1. Implement dynamic imports for heavy components
2. Split dashboard by role
3. Lazy load modals and dialogs
4. Reduce initial bundle size
5. Measure bundle size improvements

**Implementation:**
```typescript
// Example: Dynamic import
const HeavyComponent = dynamic(
  () => import('@/components/heavy-component'),
  {
    loading: () => <Skeleton />,
    ssr: false,
  }
);
```

### Day 5: Performance Testing

**Tasks:**
1. Run Lighthouse audits
2. Test page load times
3. Test API response times
4. Optimize images
5. Document performance metrics

**Targets:**
- Dashboard load: <2s
- API response: <200ms
- Bundle size: <200 KB
- Time to Interactive: <2s

---

## Phase 4: Translation & UX (Week 4)

### Day 1-2: Complete Arabic Translations

**Tasks:**
1. Audit all UI text for missing Arabic
2. Translate error messages
3. Translate validation messages
4. Translate toast notifications
5. Test RTL layout

**Files to Update:**
- `src/lib/i18n/translations.ts`
- `src/lib/i18n/error-messages.ts` (create)
- `src/lib/i18n/validation-messages.ts` (create)

**Translation Checklist:**
```typescript
// ✅ Complete
export const translations = {
  en: {
    dashboard: { ... },
    attendance: { ... },
    exits: { ... },
    behavior: { ... },
  },
  ar: {
    dashboard: { ... },
    attendance: { ... },
    exits: { ... },
    behavior: { ... },
  },
};

// ❌ Missing - Add these
export const errorMessages = {
  en: {
    network: 'Network error',
    unauthorized: 'Unauthorized',
    // ... all error messages
  },
  ar: {
    network: 'خطأ في الشبكة',
    unauthorized: 'غير مصرح',
    // ... all error messages
  },
};
```

### Day 3-4: UX Improvements

**Tasks:**
1. Add keyboard navigation
2. Improve mobile responsiveness
3. Add loading skeletons
4. Improve error states
5. Add success feedback

**Implementation:**
```typescript
// Example: Keyboard navigation
<button
  onClick={handleClick}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      handleClick();
    }
  }}
  tabIndex={0}
  aria-label="Submit form"
>
  Submit
</button>
```

### Day 5: Accessibility Testing

**Tasks:**
1. Add ARIA labels
2. Test with screen reader
3. Test keyboard-only navigation
4. Fix contrast issues
5. Document accessibility status

---

## Phase 5: Testing & Launch (Week 5)

### Day 1-2: End-to-End Testing

**Test Scenarios:**

**1. Teacher Workflow:**
```
1. Login as teacher
2. Navigate to attendance scanner
3. Scan 5 student QR codes
4. Verify attendance marked
5. Create exit request
6. Mark student return
7. Create behavior observation
8. Verify timeline updated
```

**2. Principal Workflow:**
```
1. Login as principal
2. View live movement dashboard
3. Check overdue exits
4. Review pending referrals
5. Create health card
6. View student profile
7. Generate report
```

**3. Student Affairs Workflow:**
```
1. Login as student affairs
2. Print student QR codes
3. Create health card
4. View active exits
5. Confirm referral arrival
6. Search student
```

**4. Absence Officer Workflow:**
```
1. Login as absence officer
2. View daily absences
3. Correct attendance record
4. Review first-period absences
5. View audit log
6. Generate absence report
```

### Day 3: Load Testing

**Tasks:**
1. Test with 100 concurrent users
2. Test with 1000 students
3. Test scanner with 50 scans/minute
4. Test database under load
5. Optimize bottlenecks

**Tools:**
```bash
# Install k6
brew install k6

# Run load test
k6 run load-test.js
```

### Day 4: Security Penetration Testing

**Tasks:**
1. Test SQL injection
2. Test XSS attacks
3. Test CSRF attacks
4. Test rate limiting bypass
5. Test RLS policy bypass
6. Document findings

### Day 5: Production Deployment

**Pre-Deployment Checklist:**
- [ ] All migrations run successfully
- [ ] Environment variables configured
- [ ] CRON_SECRET set
- [ ] Database backups enabled
- [ ] Monitoring configured
- [ ] Error tracking enabled (Sentry)
- [ ] Performance monitoring enabled
- [ ] SSL certificates valid
- [ ] DNS configured
- [ ] CDN configured

**Deployment Steps:**
```bash
# 1. Final build
npm run build

# 2. Run production checks
npm run typecheck
npm run lint
npm test

# 3. Deploy to Vercel
vercel --prod

# 4. Run post-deployment tests
npm run test:e2e:prod

# 5. Monitor for errors
# Check Vercel logs, Sentry, database metrics
```

**Post-Deployment:**
1. Monitor error rates
2. Monitor performance metrics
3. Check user feedback
4. Fix critical issues immediately
5. Plan next iteration

---

## Environment Variables

### Required

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key

# Cron Protection
CRON_SECRET=your-random-secret-here

# Optional
NEXT_PUBLIC_DEV_MODE=false
NEXT_PUBLIC_USE_MOCK_DATA=false
```

### Generate Secrets

```bash
# Generate CRON_SECRET
openssl rand -hex 32

# Generate API keys
openssl rand -base64 32
```

---

## Monitoring & Alerts

### Metrics to Track

**Performance:**
- Page load time
- API response time
- Database query time
- Error rate
- Uptime

**Business:**
- Daily active users
- Attendance scans per day
- Exit requests per day
- Behavior incidents per day
- System usage by role

**Security:**
- Failed login attempts
- Rate limit violations
- CSRF token failures
- RLS policy violations
- Suspicious activity

### Alert Thresholds

```yaml
alerts:
  - name: High Error Rate
    condition: error_rate > 5%
    action: notify_team
  
  - name: Slow API Response
    condition: p95_response_time > 1000ms
    action: notify_team
  
  - name: Database Connection Issues
    condition: db_connection_errors > 10
    action: notify_team_urgent
  
  - name: Rate Limit Abuse
    condition: rate_limit_blocks > 100/hour
    action: investigate
```

---

## Rollback Plan

If critical issues occur in production:

```bash
# 1. Revert to previous deployment
vercel rollback

# 2. If database migration caused issues
psql -d your_database -f migrations/999_rollback.sql

# 3. Notify users
# Post status update on dashboard

# 4. Investigate root cause
# Check logs, error tracking, database

# 5. Fix and redeploy
# Test thoroughly before redeploying
```

---

## Success Criteria

System is production-ready when:

✅ All security issues fixed  
✅ All roles fully functional  
✅ All cross-role workflows tested  
✅ Page loads <2s  
✅ API responses <200ms  
✅ 100% Arabic/English coverage  
✅ Mobile responsive  
✅ Accessibility compliant  
✅ Error handling comprehensive  
✅ Monitoring configured  
✅ Documentation complete  
✅ Team trained  
✅ Users onboarded  

---

## Support & Maintenance

### Daily Tasks
- Monitor error logs
- Check performance metrics
- Review user feedback
- Fix critical bugs

### Weekly Tasks
- Review security alerts
- Analyze usage patterns
- Plan feature improvements
- Update documentation

### Monthly Tasks
- Security audit
- Performance optimization
- Database maintenance
- Backup verification

---

## Contact & Resources

**Documentation:**
- System Architecture: `docs/ARCHITECTURE.md`
- API Reference: `docs/API.md`
- Database Schema: `docs/DATABASE.md`
- Security Guide: `docs/SECURITY.md`

**Support:**
- Technical Issues: tech-support@dabt.om
- Security Issues: security@dabt.om
- Feature Requests: features@dabt.om

---

**Ready to deploy? Start with Phase 1!** 🚀
