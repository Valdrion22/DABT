# Testing Strategy

The goal is not maximum test count. The goal is confidence in school-day workflows.

## Test Pyramid

Recommended distribution:

- 60 percent unit tests for business logic and permission decisions.
- 25 percent integration tests for Supabase/Turso/API boundaries.
- 15 percent e2e tests for user-critical browser paths.

## Jest Projects

Split Jest into projects:

### Unit Project

Purpose:

- Business logic.
- Pure functions.
- Hooks with mocked clients.
- Components with mocked network.

Environment:

- `node` for pure logic.
- `jsdom` only for React component tests.

Must not:

- Connect to Supabase.
- Connect to Turso.
- Require real env secrets.
- Use camera/audio/browser storage without mocks.

### Integration Project

Purpose:

- Supabase schema/RLS checks.
- Turso/cache checks.
- API route behavior with real dependencies.

Environment:

- `node`.

Rules:

- Require explicit env vars.
- Skip with clear message if env missing.
- Use test school/test users only.
- Never use production data.

### E2E Project

Purpose:

- Browser confidence.
- Role navigation.
- Critical workflow smoke tests.

Tool:

- Playwright.

Rules:

- Use seeded test accounts.
- Prefer stable selectors.
- Avoid testing every detail through e2e.

## Required Unit Test Areas

### Attendance

Cover:

- Session creation rules.
- Period status transitions.
- Batch submit validation.
- Review reconciliation.
- Pending review badge/status behavior.
- Teacher pickup and attendance officer overrides.

Acceptance:

- A product decision exists for `pending_review` vs `normal`.
- Tests match that decision.

### Exits

Cover:

- Create exit request.
- Approve exit.
- Return exit.
- Overdue transition.
- Duplicate active exit prevention.
- Destination duration calculation.
- Student context restrictions.

Acceptance:

- A student cannot be both incorrectly inside and outside.
- Overdue calculation is deterministic with mocked time.

### Behavior

Cover:

- Positive behavior create flow.
- Negative behavior create flow.
- Severity handling.
- Review/decision handling.
- Urgent behavior notification eligibility.
- Student history panel data shape.

Acceptance:

- Negative and positive behavior paths do not corrupt each other.

### Scanner

Cover:

- Valid QR.
- Invalid QR.
- Duplicate scan.
- Student not found.
- Offline/cache fallback.
- Camera permission denied.
- Haptic/audio side effects mocked.

Acceptance:

- Scanner can fail gracefully without crashing.

### Auth And Permissions

Cover:

- Login/register validation.
- QR login route behavior.
- Switch role restrictions.
- Dashboard route access.
- Protected route helper behavior.

Acceptance:

- Role checks are server-side, not just UI-hidden.

## Required E2E Smoke Tests

Create `e2e/` tests for:

- Login page renders and rejects invalid credentials.
- Teacher dashboard loads after seeded login.
- Attendance page loads and can complete a basic mocked/test session.
- Exit request can be opened and validated.
- Behavior form can be opened and validated.
- Scanner page handles missing camera permission gracefully.
- Role-restricted dashboard redirects or denies access correctly.

## Mocking Guidelines

Mock:

- Supabase clients in unit tests.
- QR scanner libraries.
- `navigator.mediaDevices`.
- `navigator.vibrate`.
- `Audio`.
- `indexedDB` if jsdom environment is used.
- Timers/date for overdue and session tests.

Do not mock:

- Core business logic being tested.
- Permission functions under test.

## Coverage Targets

Initial target:

- 70 percent branch/function coverage on core workflow libraries.

Do not force global coverage across page components in the first pass. That creates noisy tests and slows stabilization.

## Test Data

Define stable fixtures:

- School
- Teacher
- Attendance officer
- Principal
- Student
- Class/section
- Exit destination
- Behavior category

Keep fixture factories in a shared test helper.

## CI Rules

- Unit tests run on every PR.
- Integration tests run when env vars are available.
- E2E tests run on release branches or once stable enough for every PR.
- Failed e2e traces are uploaded.
