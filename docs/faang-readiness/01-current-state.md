# Current State

This file records the baseline that motivated the FAANG-readiness program.

## Stack Snapshot

- Framework: Next.js app router
- UI: React, Tailwind, Radix-style primitives, lucide icons
- Data/auth: Supabase
- Caching/offline: Turso/libsql and IndexedDB-related code exists
- Testing: Jest and Playwright packages/configs exist
- Build: Next build
- TypeScript: strict mode enabled
- CI: no `.github/workflows` found

## Quality Gate Findings

### Typecheck

Command:

```bash
npm run typecheck
```

Observed failures included syntax/import problems in:

- `src/lib/hooks/useRealtimeBehavior.ts`
- `src/lib/hooks/useRealtimeExits.ts`

Examples of issue categories:

- Bad package import typo.
- Invalid optional property syntax inside destructured function parameters.
- Parser errors that should never land in a production branch.

### Lint

Command:

```bash
npm run lint
```

Observed failures:

- Hundreds of errors.
- Some errors came from generated/build artifacts under `c/dev/**`.
- Some real source issues were also present:
  - Parsing errors in backup files.
  - React hook rule violations.
  - Access-before-declaration compiler/lint issues.

This means lint is currently noisy and not trustworthy as a signal. The first fix is scope hygiene, not mass-silencing.

### Tests

Command:

```bash
npm test -- --runInBand
```

Observed result:

- 2 failed test suites.
- 10 failed tests.
- 20 passed tests.

Known failure classes:

- Supabase/Turso tests run in an environment that does not provide expected APIs.
- Timeouts for real network/database tests.
- `ReferenceError: Request is not defined`.
- `ReferenceError: indexedDB is not defined`.
- Attendance reconciliation expectation mismatch: expected `pending_review`, received `normal`.
- A test references `data` when the query result was assigned to `policies`.

### Build

Command:

```bash
npm run build
```

Observed result:

- Build compiled successfully.
- Output reported that type validation was skipped.

Relevant config:

- `next.config.js` has `typescript.ignoreBuildErrors: true`.

This makes build success a weak signal until type errors are fixed and the bypass is removed.

## Documentation State

There are several quality/security summary files, including self-reported "FAANG-level" documents. These should be treated as aspirational until automated gates validate them.

Recommended doc policy:

- Keep implementation summaries factual.
- Tie quality claims to command results.
- Remove or rewrite exaggerated comments such as "NVIDIA-level" and "100/100" unless backed by metrics.

## Risk Summary

Highest current risks:

- False-green production build.
- Broken typecheck.
- No CI.
- Failing tests.
- No e2e tests despite Playwright config.
- Lint noise hiding real bugs.
- Security posture cannot be trusted until gates and route audits are complete.

## Baseline Principle

The app has strong potential and real domain breadth. The next step is engineering discipline, not more surface area.
