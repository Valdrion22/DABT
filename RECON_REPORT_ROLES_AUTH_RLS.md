# DABT v2 Recon Report: Roles, Auth, RLS

**Generated:** 2026-04-30  
**Scope:** Role definitions, dashboard routes, auth checks, RLS policies  
**Status:** Read-only reconnaissance complete

---

## 1. Roles

9 roles defined in [src/lib/supabase/types.ts:3410-3420](src/lib/supabase/types.ts#L3410):

| Role | Status | Dashboard | Notes |
|------|--------|-----------|-------|
| **principal** | ✅ Active | `/dashboard/principal/*` | Full access, health cards, referrals |
| **assistant_principal** | ✅ Active | `/dashboard/principal/*` | Same as principal (alias) |
| **teacher** | ✅ Active | `/dashboard` (unified) | Attendance, exits, behavior, own classes |
| **student_affairs** | ✅ Active | `/dashboard` (unified) | QR printing, student profiles (read-only) |
| **attendance_officer** | ⚠️ Partial | `/dashboard/absences` | Daily summaries, late conversions |
| **activities_specialist** | ❌ Orphaned | None | Defined but no routes |
| **parent** | ❌ Orphaned | None | Defined but no routes |
| **staff** | ❌ Orphaned | None | Defined but no routes |
| **admin** | ⚠️ Unclear | None | System-level access (no routes found) |

**Vice Principal:** Defined as `assistant_principal` in DB but referenced as `vice_principal` in some client code. Inconsistent naming.

---

## 2. Routes & Role Gates

All server-side redirects in `page.tsx` files:

| Route | Role Gate | File | Type |
|-------|-----------|------|------|
| `/dashboard` | All roles | [page.tsx:1](src/app/dashboard/page.tsx#L1) | Unified |
| `/dashboard/principal/*` | principal, assistant_principal | [principal/page.tsx:17](src/app/dashboard/principal/page.tsx#L17) | Server |
| `/dashboard/principal/referrals` | principal, assistant_principal | [referrals/page.tsx:19](src/app/dashboard/principal/referrals/page.tsx#L19) | Server |
| `/dashboard/principal/live-movement` | principal, assistant_principal | [live-movement/page.tsx:19](src/app/dashboard/principal/live-movement/page.tsx#L19) | Server |
| `/dashboard/student-affairs/profile/:id` | student_affairs, principal, admin | [profile/page.tsx:17](src/app/dashboard/student-affairs/profile/[id]/page.tsx#L17) | Server |
| `/dashboard/teacher/cards` | teacher only | [cards/page.tsx:17](src/app/dashboard/teacher/cards/page.tsx#L17) | Server |
| `/dashboard/students` | teacher, yard_supervisor | [students/page.tsx:27](src/app/dashboard/students/page.tsx#L27) | Server |

**Pattern:** Server-side role checks in `page.tsx` → redirect to `/dashboard` if unauthorized.

---

## 3. Auth Source

**Supabase Auth** with JWT metadata:

- **Middleware:** [middleware.ts:1-50](middleware.ts#L1) — `getUser()` validates JWT (no network call)
- **Parser:** [src/lib/auth/parser.ts:20-110](src/lib/auth/parser.ts#L20) — `parseUser()` extracts role from metadata, falls back to DB query (3s timeout)
- **Metadata structure:**
  ```json
  {
    "role": "teacher",
    "school_id": "uuid",
    "person_id": 123,
    "full_name_ar": "أحمد محمد",
    "full_name_en": "Ahmed Mohammed"
  }
  ```
- **Teachers:** `personId = auth.uid()` (matches `class_sessions.teacher_id`)
- **Cache:** 5 min TTL in-memory cache [src/lib/auth/parser.ts:10](src/lib/auth/parser.ts#L10)

---

## 4. Client-Side Role Checks (⚠️ Security Risk)

Found conditional rendering based on role in client components:

| File | Line | Pattern | Risk |
|------|------|---------|------|
| [referrals-client.tsx](src/app/dashboard/principal/referrals/referrals-client.tsx#L168) | 168 | `userRole === 'principal'` controls button visibility | UI hidden but API not validated |
| [live-movement-client.tsx](src/app/dashboard/principal/live-movement/live-movement-client.tsx#L264) | 264 | `userRole === 'principal'` controls action buttons | UI hidden but API not validated |

**Risk:** Attacker can call API directly by inspecting network tab. Mitigation: All APIs must re-check role server-side (RLS enforces this at DB level).

---

## 5. RLS Coverage

**Enabled on 20+ tables** (all core tables):
- students, teachers, users, behavior_incidents, exit_requests, health_cards
- attendance_logs, scan_sessions, scan_events, alert_log, administrative_referrals
- daily_attendance_summary, attendance_audit_log, class_sessions, schedule_templates
- card_print_log, printer_profiles, exit_destinations, health_card_templates, late_return_alerts

**Policy Pattern:** `school_id = public.get_user_school_id()` (all SELECT/INSERT/UPDATE/DELETE)

**Example:** [migrations/fix_critical_security_issues.sql:50-80](migrations/fix_critical_security_issues.sql#L50)

```sql
CREATE POLICY "Users can only access their school's students"
  ON students FOR ALL
  USING (school_id = public.get_user_school_id());
```

**Gaps:**
1. **No role-specific RLS** — teachers can query all students (mitigated by API layer)
2. **No column-level RLS** — teachers see all student fields (including sensitive health data)
3. **No audit trail** — role changes not logged (audit_trail table exists but not populated)

---

## 6. Gaps & Risks

### Critical
1. **Client-side UI gates** — buttons hidden but not API-protected (mitigated by RLS)
2. **No role-specific RLS** — teachers can query all students via direct Supabase client calls (mitigated by API layer)
3. **Inconsistent role naming** — `vice_principal` vs `assistant_principal` in code vs DB

### Medium
4. **Absence Officer role** — defined but no routes/pages (orphaned)
5. **Vice Principal permissions** — unclear if same as principal or restricted
6. **No audit trail** — role changes not logged

### Low
7. **Activities Specialist, Parent, Staff** — defined but unused (orphaned)
8. **Admin role** — defined but no routes (unclear purpose)

---

## 7. Recommendations

### Phase 1: Security Hardening
1. Add role-specific RLS policies for sensitive tables (health_cards, behavior_incidents)
2. Add column-level RLS for sensitive fields (health notes, behavior details)
3. Audit all API routes for server-side role checks
4. Standardize role naming (`assistant_principal` everywhere)

### Phase 2: Role Completion
5. Build Absence Officer dashboard (routes exist but incomplete)
6. Define Vice Principal permissions (same as principal or restricted?)
7. Remove orphaned roles (activities_specialist, parent, staff) or build features

### Phase 3: Audit & Monitoring
8. Populate audit_trail table on role changes
9. Add role-based access logging
10. Build admin dashboard for role management

---

**Next:** Cache/Offline audit report
