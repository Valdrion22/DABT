# Production Scan Report
**Date:** 2026-05-03

## Issues Found

### 🔴 HIGH Priority (Security)

| Issue | Location | Severity | Fix |
|-------|----------|----------|-----|
| Test passwords in .env.example | `.env.example` | HIGH | Use strong passwords in production .env.local |
| NEXT_PUBLIC_DEV_MODE=true | Should be false in production | HIGH | Set `NEXT_PUBLIC_DEV_MODE=false` in production |

### 🟡 MEDIUM Priority (Code Quality)

| Issue | Location | Count | Fix |
|-------|----------|-------|-----|
| console.log statements | Various API routes | 10+ | Remove or replace with proper logging |
| TODO comments | mobile-nav.tsx, sidebar.tsx, etc. | 6 | Complete implementation or create backlog |
| TODO: get from schedule | scanner/page.tsx:521 | 1 | Implement schedule lookup |

### 🟢 LOW Priority (Cleanup)

| Issue | Location | Count |
|-------|----------|-------|
| Test/debug files | test-queries.js | 1 |

## Production Checklist

### ✅ Database (COMPLETED)
- [x] Teachers → Users migration complete
- [x] Compatibility view created
- [x] Backup tables created
- [x] No hard drops
- [x] Rollback available
- [ ] Remove false partition tables (run 016 script)

### ✅ Configuration
- [ ] Set `NEXT_PUBLIC_USE_MOCK_DATA=false` in production
- [ ] Set `NEXT_PUBLIC_DEV_MODE=false` in production
- [ ] Use strong `CRON_SECRET` in production
- [ ] Use real Supabase credentials (not placeholder)
- [ ] Use Turso edge cache for performance (optional)

### ✅ Security
- [ ] Remove test credentials from production
- [ ] Enable RLS on all tables (verify)
- [ ] Review service role usage
- [ ] Audit admin endpoints

### ✅ Code Quality
- [ ] Remove console.log from API routes
- [ ] Complete TODO items or create backlog
- [ ] Review and complete incomplete features

## Files to Review

### Console.log Statements Found:
```
src/app/api/admin/generate-teacher-tokens/route.ts:24
src/app/api/admin/generate-teacher-tokens/route.ts:73
src/lib/cron/check-overdue-exits.ts:163
src/app/dashboard/dashboard-client.tsx:95, 106, 160, 171, 185, 249
src/app/api/teacher/schedule/route.ts:110
```

### TODO Comments Found:
```
src/components/layout/mobile-nav.tsx:104, 109, 114, 119
src/components/layout/sidebar.tsx:51, 123, 127
src/app/dashboard/attendance/scanner/page.tsx:521
src/app/dashboard/student-affairs/student-affairs-client.tsx:73
```

## Recommended Actions

1. **Before going to production:**
   - Run `016_remove_false_partition_tables.sql`
   - Review all console.log statements
   - Complete or backlog TODOs
   - Review .env configuration

2. **After going to production:**
   - Monitor error logs for console.log issues
   - Verify RLS policies working
   - Test all user flows
   - After 2-4 weeks: Run `015_optional_hard_drop_after_validation.sql`
