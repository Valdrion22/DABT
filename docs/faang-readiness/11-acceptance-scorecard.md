# Acceptance Scorecard

Use this file to track readiness. Do not mark an item green without evidence.

Status values:

- Red: not started or failing
- Yellow: partially done or has known risk
- Green: done and verified

## Gate Scorecard

| Area | Target | Status | Evidence |
| --- | --- | --- | --- |
| Typecheck | `npm run typecheck` passes | Green | `npm run check` passed after non-incremental typecheck |
| Lint | `npm run lint` passes on real source | Yellow | Passes with 7 warnings from unused eslint-disable comments |
| Unit tests | Unit test command passes without network | Green | `npm run test:unit` passed: 3 suites, 16 tests |
| Integration tests | Explicit env-gated integration command | Yellow | `test:integration` script exists, but live suite still needs env gating/cleanup |
| Build | `npm run build` passes without type bypass | Green | Build passed with TypeScript validation enabled |
| CI | GitHub Actions exists and blocks failures | Yellow | `.github/workflows/ci.yml` added; needs remote run confirmation |
| E2E | Playwright smoke tests exist and pass | Red | Config exists, no e2e tests found |

## Core Workflow Scorecard

| Workflow | Target | Status | Evidence |
| --- | --- | --- | --- |
| Auth/roles | Server-side role protection tested | Red | Needs audit/tests |
| Attendance | Core lifecycle tested | Red | Existing reconciliation test failing |
| Exits | Create/approve/return/overdue tested | Red | Needs coverage |
| Behavior | Positive/negative/review tested | Red | Needs coverage |
| Scanner | Valid/invalid/offline/camera states tested | Red | Needs coverage |
| Dashboards | Role scoping tested | Red | Needs coverage |

## Security Scorecard

| Area | Target | Status | Evidence |
| --- | --- | --- | --- |
| Protected routes | All core routes audited | Red | Needs route matrix |
| Input validation | All core mutations validated | Red | Needs audit |
| RLS | Core tables verified | Red | Needs Supabase review |
| Service role | No client exposure | Red | Needs import scan |
| Rate limits | Auth/scanner/mutations covered | Yellow | Config exists, usage needs audit |
| Audit logging | Sensitive events logged | Yellow | Logger exists, coverage needs audit |
| Headers/CORS | Production-safe config | Yellow | Config exists, CSP/CORS need review |

## Observability Scorecard

| Area | Target | Status | Evidence |
| --- | --- | --- | --- |
| Health check | Dependency-aware safe endpoint | Yellow | Route exists, contract needs verification |
| Structured logs | Request IDs and route metadata | Red | Needs implementation/audit |
| Metrics | Core workflow latency/failure metrics | Yellow | Performance module exists, sink unclear |
| Cron monitoring | Last run/result/failure visible | Red | Needs implementation |
| Runbooks | Deployment and incident docs | Red | Needs docs |

## UX Scorecard

| Area | Target | Status | Evidence |
| --- | --- | --- | --- |
| Responsive core flows | Mobile/tablet/desktop verified | Red | Needs QA |
| Accessibility | Keyboard/focus/forms verified | Yellow | Some work claimed, needs test proof |
| Loading states | Core flows covered | Yellow | Claimed in docs, needs route check |
| Error states | Core flows recoverable | Yellow | Needs audit |
| Demo path | Repeatable demo with seeded data | Red | Needs setup |

## Final Release Criteria

The app can be called FAANG-ready for this phase only when:

- All gate scorecard items are green.
- All core workflow scorecard items are green.
- No red security items remain.
- Observability has no red items for health, logs, or cron.
- UX has no red items for core workflow responsiveness or demo path.

## Evidence Rules

Acceptable evidence:

- Passing command output.
- CI run link.
- Test file path and test name.
- Security audit doc with route matrix.
- Screenshot or Playwright trace for UX/e2e.
- Monitoring screenshot or log sample.

Unacceptable evidence:

- "Looks good."
- "AI report says 100/100."
- Build passing while type validation is skipped.
- Manual testing without documented path.
