# Security And Enterprise Hardening

This file defines the security work needed after quality gates are stable.

## Security Principles

- Every sensitive action is authorized on the server.
- Every mutation validates input.
- Every high-impact mutation is audited.
- Every query is scoped to school/role.
- Service-role Supabase access never reaches the browser.
- Public endpoints are intentionally public and documented.

## Route Audit Checklist

For each core API route, record:

- Route path
- Public or protected
- Required role(s)
- Required school scope
- Input validation schema
- Rate limit policy
- Audit logging behavior
- Service-role usage, if any
- RLS dependency
- Error shape

Core route groups:

- `/api/auth/*`
- `/api/attendance/*`
- `/api/attendance-officer/*`
- `/api/exits/*`
- `/api/behavior/*`
- `/api/scanner/*`
- `/api/student-affairs/*`
- `/api/leadership/*`
- `/api/principal/*`
- `/api/cron/*`

## Protected Handler Standard

All protected routes should use one shared pattern.

Required behavior:

- Resolve session/user.
- Resolve active role.
- Resolve school scope.
- Reject missing auth with 401.
- Reject insufficient role with 403.
- Validate request body/query params.
- Return stable error shape.
- Log/audit sensitive success and failure.

Suggested error shape:

```ts
{
  "ok": false,
  "code": "FORBIDDEN",
  "message": "You do not have permission to perform this action.",
  "requestId": "req_..."
}
```

## Role Matrix

Create or verify a single source of truth for roles:

- Teacher
- Attendance officer
- Student affairs
- Principal
- Leadership/admin

For each role, define access to:

- Attendance read
- Attendance write
- Attendance override
- Exit create
- Exit approve
- Exit return
- Behavior create
- Behavior review
- Health card read/write
- Student profile read/write
- Reports
- Settings
- Token/card generation

## Supabase RLS Review

Core tables to verify:

- schools
- users
- students
- teachers
- class_sessions
- attendance_records
- exit_requests
- behavior_records
- administrative_referrals
- health_cards
- consent_forms
- audit_logs

For each table:

- RLS enabled.
- Select policy scoped to school and role.
- Insert policy scoped to role.
- Update policy scoped to role and school.
- Delete policy disabled unless explicitly needed.
- Service-role bypass only used server-side.

## Service Role Safety

Audit imports/usages:

- `src/lib/supabase/service.ts`
- `src/lib/supabase/admin.ts`
- Any direct `createClient` call using service key.

Rules:

- Service-role client only in server files/routes.
- No service key in `NEXT_PUBLIC_*`.
- No service-role import from client components.
- Add a lint or custom script check if practical.

## Input Validation

Use Zod or existing validation helpers for:

- Auth payloads
- Attendance submissions
- Exit creation/return
- Behavior record creation
- Scanner payloads
- Student profile updates
- Token generation
- Cron secret validation

Acceptance:

- Invalid payloads return 400 with stable error code.
- Validation errors do not expose internals.

## Rate Limiting

Required rate limits:

- Login/register/QR login
- Scanner endpoints
- Public consent endpoints
- Token/card generation
- Mutating attendance/exits/behavior endpoints
- Cron endpoints protected by secret and rate policy

## Audit Logging

Audit these events:

- Login success/failure
- Role switch
- Attendance submit/edit/override
- Exit create/approve/return/overdue
- Behavior create/review/decision
- Health card read/write
- Student profile update
- Token/card generation
- Cron job execution/failure

Audit record should include:

- Actor ID
- Role
- School ID
- Target entity
- Action
- Result
- Timestamp
- Request ID
- Safe metadata

## Headers And CORS

Production requirements:

- Exact `Access-Control-Allow-Origin`, not broad local origins.
- CSP without `unsafe-eval` in production if feasible.
- HSTS in production.
- `frame-ancestors 'none'`.
- Camera permission only where scanner needs it.

## Security CI

Add:

- `npm audit --audit-level=high`
- Existing `scripts/security-audit.js`
- Optional secret scan
- Optional custom scan for service-role imports in client files

## Acceptance

Security hardening is complete when:

- No critical/high unresolved route findings.
- RLS verified for core tables.
- Service-role safety verified.
- Sensitive mutations have validation, auth, role checks, and audit logs.
