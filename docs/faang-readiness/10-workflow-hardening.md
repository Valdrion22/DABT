# Core Workflow Hardening

This file defines what must be true for each critical workflow.

## Auth And Roles

Must support:

- Login.
- QR login.
- Register if enabled.
- Role switch.
- Logout.
- Session refresh.

Server requirements:

- Protected routes verify user.
- Role-specific routes verify role.
- School scope is resolved server-side.
- Role switching is audited.

Tests:

- Invalid login rejected.
- Unauthorized dashboard access rejected.
- Teacher cannot access principal-only mutation.
- Role switch updates effective permissions.

Acceptance:

- UI hiding is never the only permission barrier.

## Attendance

Must support:

- Teacher session load.
- Student roster display.
- Batch attendance submit.
- Period edit.
- Attendance officer daily view.
- First-period/audit/reconciliation views.

Server requirements:

- Mutations validate school, class, period, student IDs.
- Teacher can only submit allowed class/period.
- Attendance officer override is audited.
- Review status is consistent across API, UI, and tests.

Tests:

- Session creation.
- Batch submit success.
- Invalid student rejected.
- Duplicate/late submit behavior.
- Pending review reconciliation.
- Officer override.

Acceptance:

- No student attendance state is silently corrupted by duplicate or out-of-scope submissions.

## Exits

Must support:

- Create single/group exit.
- Approve exit.
- Return exit.
- Overdue detection.
- Health card checks.
- Active exits dashboard.

Server requirements:

- Prevent conflicting active exits.
- Validate destination.
- Validate expected return time.
- Audit every state transition.
- Cron updates overdue states safely and idempotently.

Tests:

- Create valid exit.
- Reject duplicate active exit.
- Approve allowed exit.
- Return allowed exit.
- Overdue transition with mocked time.
- Health restriction handling.

Acceptance:

- Staff can trust inside/outside state.

## Behavior

Must support:

- Positive behavior entry.
- Negative behavior entry.
- Severity selection.
- Review/decision.
- Student behavior history.
- Urgent/high priority signaling.

Server requirements:

- Validate behavior type and severity.
- School-scope student lookup.
- Audit negative/urgent records.
- Do not leak records across schools.

Tests:

- Positive create.
- Negative create.
- Invalid severity rejected.
- Urgent callback/notification eligibility.
- Review state transitions.

Acceptance:

- Positive and negative records have correct lifecycle and visibility.

## Scanner

Must support:

- Camera permission handling.
- QR decode.
- Student status lookup.
- Attendance scan.
- Exit scan.
- Behavior/referral scan if enabled.
- Offline/error fallback.

Server requirements:

- Validate QR payload.
- Rate limit scan endpoints.
- Reject stale/invalid tokens.
- Audit security-sensitive scan failures.

Tests:

- Valid scan.
- Invalid token.
- Duplicate scan.
- Student not found.
- Camera denied UI.
- Network failure UI.

Acceptance:

- Scanner failures are visible, recoverable, and safe.

## Dashboards

Must support:

- Teacher view.
- Attendance officer view.
- Student affairs view.
- Principal/leadership view.

Server requirements:

- Every dashboard query is school-scoped.
- Role-specific data is filtered server-side.
- Partial failures are handled.

Tests:

- Correct role sees correct dashboard.
- Wrong role denied.
- Empty day renders.
- Query failure renders recoverable state.

Acceptance:

- Dashboards are trustworthy and do not leak cross-role or cross-school data.
