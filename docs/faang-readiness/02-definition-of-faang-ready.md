# Definition Of FAANG-Ready

For this repo, "FAANG-ready" means the app meets a high bar in three areas:

1. Production reliability
2. Enterprise readiness
3. Portfolio/demo polish

It does not mean copying FAANG infrastructure scale. It means using engineering practices that prevent avoidable failures and create confidence.

## Production Reliability

The app is production-reliable when:

- TypeScript errors cannot ship.
- Lint catches real source issues without generated-artifact noise.
- Tests are deterministic.
- CI blocks broken changes.
- Core workflows are covered by unit and e2e tests.
- Builds are reproducible.
- Runtime failures are observable.
- Deployments have a rollback/checklist process.

Minimum command bar:

```bash
npm run check
npm run check:full
```

Target:

- `npm run check` passes locally and in CI.
- `npm run check:full` passes before release.

## Enterprise Readiness

The app is enterprise-ready when:

- Auth and role permissions are enforced server-side.
- Supabase RLS policies match product roles.
- Service-role credentials never enter client bundles.
- Every sensitive mutation has input validation.
- Every sensitive mutation has audit logging.
- Rate limits exist on auth and public/API mutation endpoints.
- Security headers and CORS are precise in production.
- Database migrations are canonical, ordered, and rollback-aware.
- Operational runbooks exist.
- Health checks cover critical dependencies.

## Portfolio And Demo Polish

The app is portfolio-ready when:

- The core demo path works every time.
- UI is responsive on mobile, tablet, and desktop.
- Loading, empty, error, offline, and permission states are polished.
- Visual language is consistent.
- Accessibility basics are verified.
- Docs explain the architecture clearly without exaggerated claims.
- Screenshots/demo data represent real working flows.

## Explicit Non-Goals For The First Pass

- No full rewrite.
- No migration away from Next.js/Supabase.
- No full design system rebuild.
- No broad new feature development.
- No advanced multi-region architecture unless current school deployment needs it.

## Quality Bar By Area

### TypeScript

- Strict mode remains enabled.
- Build does not ignore TypeScript errors.
- No syntax/parser errors.
- No broad `any` cleanup in the first pass unless it touches critical workflow correctness.

### Lint

- Generated files are ignored.
- Backup files are ignored or moved.
- Real source violations are fixed.
- Rules are disabled only with a documented reason.

### Tests

- Unit tests are fast and network-free.
- Integration tests are env-gated.
- E2E smoke tests cover the critical paths.
- Test data is deterministic.

### Security

- Server route access is explicit.
- Public endpoints are intentionally public.
- Mutations validate input with schemas or typed validators.
- Audit logs cover high-impact operations.

### Observability

- Health endpoint reports dependency status safely.
- Logs include request IDs.
- Metrics track latency and failures.
- Cron jobs have success/failure visibility.

### UX

- Core workflows are fast to scan.
- No overlapping text or broken mobile layouts.
- Keyboard navigation works for forms and wizard flows.
- Error states help users recover.

## Done Means

Done means automated proof plus human verification. If a claim cannot be tested, monitored, or demonstrated, do not call it done.
