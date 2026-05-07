# Stabilization Backlog

This backlog turns the current failures into actionable work. Complete this before broad feature work.

## A. TypeScript Parser And Import Fixes

Known files to inspect first:

- `src/lib/hooks/useRealtimeBehavior.ts`
- `src/lib/hooks/useRealtimeExits.ts`

Known issue patterns:

- Incorrect import package name.
- Invalid inline optional function property syntax inside destructured parameters.

Implementation guidance:

- Create explicit option interfaces for each hook variant instead of inline object types when optional callbacks are needed.
- Example pattern:

```ts
interface UseRealtimeUrgentBehaviorOptions {
  schoolId: string;
  enabled?: boolean;
  onUrgent?: (behavior: BehaviorRecord) => void;
}

export function useRealtimeUrgentBehavior({
  schoolId,
  enabled = true,
  onUrgent,
}: UseRealtimeUrgentBehaviorOptions) {
  // hook body
}
```

Acceptance:

- `npm run typecheck` no longer fails on syntax/parser errors.

## B. Lint Scope Cleanup

Known problem:

- Lint currently reads generated/build artifacts under `c/dev/**`.

Implementation guidance:

- Add `c/**` or the narrower `c/dev/**` to ESLint global ignores unless this folder contains real maintained source.
- Exclude `*.backup.*`.
- Exclude generated route/type output.
- Keep `src/**` active.

Acceptance:

- Lint errors from generated chunks disappear.
- Remaining lint errors are from real source files.

## C. Real Source Lint Fixes

Known issue examples:

- Conditional hook call in `src/components/layout/role-switcher.tsx`.
- Access-before-declaration in `src/components/layout/sidebar.tsx`.
- Access-before-declaration in `src/components/scanner/universal-scanner.tsx`.

Implementation guidance:

- Move hook calls above early returns, or split early-return content after hooks.
- Move callback declarations before effects that use them, or wrap callbacks in `useCallback` before usage.
- Do not disable `react-hooks/rules-of-hooks`.

Acceptance:

- React hook rule violations are fixed, not silenced.

## D. Test Failure Fixes

Known test files:

- `src/lib/__tests__/connection-tests.test.ts`
- `src/lib/attendance/__tests__/attendance-review-reconciliation.test.ts`

Known issue patterns:

- Integration tests running by default.
- Missing browser/node APIs.
- Real Supabase calls timing out.
- Variable naming bug: assigned `policies`, referenced `data`.
- Product/test mismatch for review status.

Implementation guidance:

- Move live Supabase/Turso tests into integration project.
- Skip integration tests when required env vars are absent.
- Add deterministic mocks for unit tests.
- Investigate attendance reconciliation logic before changing expectations.

Acceptance:

- Unit test command passes without live external services.
- Integration test command is explicit and does not run accidentally.

## E. Build Truthfulness

Known config:

- `next.config.js` has `typescript.ignoreBuildErrors: true`.

Implementation guidance:

- Leave temporarily while typecheck is red.
- Add a tracked TODO comment with this folder referenced.
- Remove after typecheck is green.

Acceptance:

- `npm run build` fails if TypeScript fails.

## F. Docs And Claims Cleanup

Known issue:

- Existing docs claim FAANG-level quality before checks pass.

Implementation guidance:

- Replace score claims with command results and dates.
- Keep implementation summaries factual.
- Remove encoding-corrupted headings when touching affected docs.

Acceptance:

- Docs no longer overstate quality.
- This folder is the source of truth for the readiness program.
