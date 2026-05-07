# Quality Gates

This file defines the target command and CI structure.

## Package Scripts To Add Or Standardize

Recommended scripts:

```json
{
  "check": "npm run typecheck && npm run lint && npm run test:unit",
  "check:full": "npm run check && npm run build && npm run test:e2e",
  "test:unit": "jest --selectProjects unit --runInBand",
  "test:integration": "jest --selectProjects integration --runInBand",
  "test:e2e": "playwright test",
  "security:ci": "npm audit --audit-level=high && node scripts/security-audit.js"
}
```

If Jest projects are not implemented yet, use temporary scripts:

```json
{
  "check": "npm run typecheck && npm run lint && npm test -- --runInBand",
  "check:full": "npm run check && npm run build"
}
```

Do not keep the temporary version after test environments are split.

## TypeScript Gate

Target:

```bash
npm run typecheck
```

Must pass before build is trusted.

Required config changes:

- Keep `strict: true`.
- Exclude generated/build/local output.
- Exclude backup files.
- Remove accidental includes such as old backup paths unless intentionally required.
- Remove `typescript.ignoreBuildErrors: true` from `next.config.js` after typecheck is green.

Acceptance:

- No parser errors.
- No syntax errors.
- No missing package typo imports.
- No typecheck bypass in production build.

## Lint Gate

Target:

```bash
npm run lint
```

Required scope:

- Include real source and config files.
- Exclude:
  - `node_modules/**`
  - `.next/**`
  - `c/dev/**`
  - `out/**`
  - `build/**`
  - `dist/**`
  - `coverage/**`
  - `playwright-report/**`
  - `test-results/**`
  - backup files such as `*.backup.*`
  - generated Supabase type files if noisy and regenerated externally

Do not disable React hook rules globally. Fix violations in real source.

Acceptance:

- Lint output is small enough to act on.
- CI fails on real source lint errors.
- Any ignored folder has a reason.

## Test Gate

Target:

```bash
npm run test:unit
npm run test:integration
npm run test:e2e
```

Unit tests:

- Fast.
- No network.
- No live Supabase.
- No real camera.

Integration tests:

- Require env vars.
- Skip with clear message if env missing.
- May touch Supabase/Turso test resources only.

E2E tests:

- Use Playwright.
- Start app on port 2035 or use existing server.
- Cover smoke paths.

Acceptance:

- `npm run check` can run on a clean developer machine.
- Integration tests never hang for 60 seconds because required env/service is missing.

## Build Gate

Target:

```bash
npm run build
```

Required:

- TypeScript build errors are not ignored.
- Build warnings are reviewed.
- Known Next warning about `middleware` to `proxy` is tracked and resolved in a future compatibility task.

Acceptance:

- Build passes after typecheck.
- Build is a final confirmation, not a bypass.

## CI Workflow

Create `.github/workflows/ci.yml`.

Recommended jobs:

- `quality`
  - Checkout
  - Setup Node
  - `npm ci`
  - `npm run typecheck`
  - `npm run lint`
  - `npm run test:unit`
  - `npm run build`
- `security`
  - `npm audit --audit-level=high`
  - `npm run security:audit`
- `e2e`
  - Optional at first, required before release
  - Install Playwright browsers
  - `npm run test:e2e`

CI should upload:

- Coverage reports
- Playwright traces/screenshots/videos on failure
- Build logs

## Pre-Commit Or Pre-Push

Optional but recommended after CI is green:

- Add Husky/lint-staged or a simple documented `npm run check`.
- Keep local hooks fast.
- Never rely only on local hooks; CI is the source of truth.
