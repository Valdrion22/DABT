# Agent Brief

## Mission

Make Dabt production-grade by replacing aspirational quality claims with measurable, automated proof.

The app is a large Next.js and Supabase school operations platform. It has real domain depth, but the current repo is not yet at a high engineering bar because the core quality gates are failing or bypassed.

## Current Known Commands

Run from repo root:

```bash
npm run typecheck
npm run lint
npm test -- --runInBand
npm run build
```

Known observed state on May 6, 2026:

- `npm run typecheck` fails.
- `npm run lint` fails.
- `npm test -- --runInBand` fails.
- `npm run build` passes, but type validation is skipped by Next config.
- There is no GitHub Actions CI workflow under `.github/workflows`.
- Playwright config exists, but no `e2e` folder tests were found.

## First Priority

Make the repo tell the truth:

1. Fix TypeScript syntax and import errors.
2. Exclude generated/build/backup artifacts from lint and typecheck.
3. Make lint report only real source issues.
4. Make tests deterministic by separating unit, integration, and e2e behavior.
5. Add CI so the same checks run on every push/PR.
6. Only then remove `typescript.ignoreBuildErrors`.

## What Not To Do

- Do not add large new features while gates are red.
- Do not silence all lint rules globally just to make CI green.
- Do not update tests to match broken behavior unless product behavior intentionally changed.
- Do not keep "FAANG-level 100/100" claims unless they point to passing automated gates.
- Do not mix generated build output into source control or source validation.

## Suggested PR Order

1. `ci-and-gates`: lint/type/test/build scripts, ignores, CI skeleton.
2. `typescript-stabilization`: syntax/import/type fixes.
3. `test-environments`: split unit/integration/e2e and fix existing failures.
4. `core-workflow-tests`: attendance, exits, behavior, scanner, auth.
5. `security-hardening`: API auth/RLS/service-role audit.
6. `observability`: health checks, structured logs, metrics.
7. `ux-polish`: accessibility, responsiveness, loading/error states.

## Completion Signal

The app is not ready because someone says it is ready. It is ready when:

- CI is green.
- TypeScript errors are blocking.
- Lint is meaningful and green.
- Tests cover core workflows.
- E2E smoke tests pass.
- Security checks are documented and repeatable.
- Production health/monitoring can detect failures.
