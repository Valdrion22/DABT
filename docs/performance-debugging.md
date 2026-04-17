# Performance Debugging Runbook

## Quick Diagnosis Guide

When users report "slow navigation" or "stuck on login", follow this checklist:

### 1. Identify the Category

| Symptom | Category | Fix Reference |
|---------|----------|---------------|
| URL never changes, then white flash | B — Hard navigation | Fix 1 |
| Login works but lands back on /login | C — Auth race | Fix 2 |
| URL changes, blank screen for 3-10s | D — Blocking fetch | Fix 4 |
| First visit slow, repeat fast | A — Dev compile | Fix 3 |
| First visit slow in prod too | E — Bundle size | Fix 6 |
| UI appears but unresponsive | F — Render storm | Fix 7 |

### 2. Reproduce with Performance Recording

```bash
# Open Chrome DevTools
# Performance tab → Record
# Perform: Login → Dashboard navigation
# Stop recording
# Look for:
# - Long tasks (>50ms) in main thread
# - Network waterfall gaps
# - Multiple redirects (302s)
```

### 3. Check Network Tab

- **302 from /dashboard to /login?** → Auth race (Category C)
- **Slow server response (>500ms)?** → Blocking fetch (Category D)
- **Multi-MB JS bundle?** → Bundle size (Category E)

### 4. Check Console

- **"Compiling..." messages?** → Dev mode (Category A)
- **React warnings?** → Render issues (Category F/G)
- **404s or CORS errors?** → Auth setup (Category C)

## Performance Budgets

| Metric | Target | Hard Limit |
|--------|--------|------------|
| Login submit → URL change | ≤150ms | ≤400ms |
| URL change → First paint | ≤250ms | ≤700ms |
| Nav click → Skeleton visible | ≤100ms | ≤250ms |
| Route bundle size (gzip) | ≤60kb | ≤120kb |

## Common Fixes Applied

### Fix 1: Client-Side Navigation (Category B)
- ✅ Use `router.replace()` not `window.location`
- ✅ Call `router.refresh()` after navigation
- ✅ Prefetch dashboard while user types password

### Fix 2: Auth Race Prevention (Category C)
- ✅ Middleware reads same cookie as login sets
- ✅ No setTimeout hacks — proper async/await
- ✅ Logging in dev mode for debugging

### Fix 3: Dev Mode Optimization (Category A)
- ✅ Turbopack enabled (`--turbo`)
- ✅ Route prefetching on login page
- ✅ Warm critical routes on dev server start

### Fix 4: Suspense Boundaries (Category D)
- ✅ Dashboard shell renders immediately
- ✅ Data sections behind Suspense
- ✅ Skeleton UI matches final layout

### Fix 5: Route Prefetching
- ✅ Prefetch dashboard on login page mount
- ✅ Prefetch on hover/focus for nav links

### Fix 6: Code Splitting
- ✅ Heavy components dynamically imported
- ✅ Scanner, charts, analytics lazy-loaded

## Verification Commands

```bash
# Check bundle sizes
ANALYZE=true pnpm build

# Run performance tests
pnpm test:e2e:perf

# Check for render storms
# React DevTools → Profiler → Record navigation
```

## Emergency Rollback

If performance degrades after changes:

1. Check git log: `git log --oneline -10`
2. Identify last known good commit
3. Revert: `git revert <commit-hash>`
4. Re-run diagnostics from Step 1

## Contact

For persistent issues, gather:
- Performance trace (Chrome DevTools export)
- Network HAR file
- Console logs
- This diagnostic checklist filled out
