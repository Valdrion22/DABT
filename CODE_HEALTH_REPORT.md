# Code Health Report

**Generated:** 2026-04-17 14:32:15
**Root:** `E:\School\dabt old`
**Files scanned:** 563
**Import graph nodes:** 505

## Summary

| Severity | Count |
|----------|-------|
| Errors | 624 |
| Warnings | 351 |
| Info | 326 |
| Manual Review | 96 |
| **Total** | **1397** |


## Errors (624)

### `scripts/sql/00-PRE-MIGRATION-CHECK.sql:80`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
RAISE NOTICE '   - Update TypeScript to use number instead of string';
```

### `scripts/sql/02-core-tables.sql:278`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
CREATE TRIGGER update_schools_updated_at BEFORE UPDATE ON schools
```

### `scripts/sql/02-core-tables.sql:282`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
```

### `scripts/sql/02-core-tables.sql:286`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
```

### `scripts/sql/02-core-tables.sql:289`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
CREATE TRIGGER set_students_updated_by BEFORE UPDATE ON students
```

### `scripts/sql/02-core-tables.sql:292`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
CREATE TRIGGER protect_students_audit_fields BEFORE UPDATE ON students
```

### `scripts/sql/03-attendance-tables.sql:139`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
CREATE TRIGGER update_scan_sessions_updated_at BEFORE UPDATE ON scan_sessions
```

### `scripts/sql/03-attendance-tables.sql:142`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
CREATE TRIGGER update_attendance_logs_updated_at BEFORE UPDATE ON attendance_logs
```

### `scripts/sql/03-attendance-tables.sql:178`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
AFTER INSERT OR UPDATE OR DELETE ON attendance_logs
```

### `scripts/sql/04-behavior-tables.sql:104`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
CREATE TRIGGER update_behavior_incidents_updated_at BEFORE UPDATE ON behavior_incidents
```

### `scripts/sql/04-behavior-tables.sql:198`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
AFTER INSERT OR UPDATE OR DELETE ON behavior_incidents
```

### `scripts/sql/05-exit-tables.sql:147`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
CREATE TRIGGER update_exit_destinations_updated_at BEFORE UPDATE ON exit_destinations
```

### `scripts/sql/05-exit-tables.sql:150`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
CREATE TRIGGER update_exit_requests_updated_at BEFORE UPDATE ON exit_requests
```

### `scripts/sql/05-exit-tables.sql:170`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
BEFORE INSERT OR UPDATE ON exit_requests
```

### `scripts/sql/05-exit-tables.sql:192`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
BEFORE UPDATE ON exit_requests
```

### `scripts/sql/06-schedule-and-system-tables.sql:180`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
CREATE TRIGGER update_schedule_templates_updated_at BEFORE UPDATE ON schedule_templates
```

### `scripts/sql/06-schedule-and-system-tables.sql:183`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
CREATE TRIGGER update_class_sessions_updated_at BEFORE UPDATE ON class_sessions
```

### `scripts/sql/07-rls-policies-FIXED-V2-INTEGER.sql:151`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2-INTEGER.sql:210`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:226`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:251`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:339`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:363`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:408`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:459`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:491`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:520`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:539`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:543`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:565`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:587`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V2.sql:606`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V3-FINAL.sql:195`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/07-rls-policies-FIXED-V3-FINAL.sql:249`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
FOR UPDATE
```

### `scripts/sql/09-FIX-USERS-RLS-FINAL.sql:76`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
RAISE NOTICE 'Policy 2: users_update_self - Users can update own record';
```

### `scripts/sql/09-FIX-USERS-RLS-FINAL.sql:78`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
RAISE NOTICE 'Policy 4: users_update_by_principal - Principals can update users';
```

### `scripts/sql/11-TEST-DATA-STUDENTS-TEACHERS.sql:58`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
) ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/11-TEST-DATA-STUDENTS-TEACHERS.sql:84`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
) ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/11-TEST-DATA-STUDENTS-TEACHERS.sql:110`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
) ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/11-TEST-DATA-STUDENTS-TEACHERS.sql:136`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
) ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/11-TEST-DATA-STUDENTS-TEACHERS.sql:162`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
) ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/11-TEST-DATA-STUDENTS-TEACHERS.sql:188`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
) ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/12-SIMPLE-TEST-DATA.sql:93`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql:33`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
) ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql:49`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
) ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql:65`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
) ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql:81`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
) ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql:97`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
) ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql:113`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
) ON CONFLICT (id) DO UPDATE SET
```

### `scripts/sql/15-ADD-TEACHER-SCHEDULES.sql:45`
**Category:** SQL Safety  
**Message:** DELETE/UPDATE without WHERE clause — risks full-table modification  
**Suggested fix:** Add a WHERE clause to prevent accidental full-table modification.  
```
DO UPDATE SET is_active = true
```


## Warnings (351)

### `.env`
**Category:** Security  
**Message:** .env file should not be committed to version control  
**Suggested fix:** Add .env to .gitignore and use .env.example for templates.  

### `server.js:14`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
const dev = process.env.NODE_ENV !== 'production';
```

### `scripts/extract-name-translations.js:62`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
if (arabic && english && arabic !== english) {
```

### `scripts/run-sql-33.js:76`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
const withTemplates = joinTest.filter(c => c.schedule_templates !== null);
```

### `src/app/api/debug/friday-schedule/route.ts:34`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
allSessions?.forEach((session: any) => {
```

### `src/app/api/debug/friday-schedule/route.ts:81`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
classes: fridayClasses?.map((cls: any) => ({
```

### `src/app/api/debug/friday-schedule/route.ts:94`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
} catch (error: any) {
```

### `src/app/dashboard/dashboard-client.tsx:59`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
initialStats: any;
```

### `src/app/dashboard/dashboard-client.tsx:60`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
initialActivity: any[];
```

### `src/app/dashboard/dashboard-client.tsx:167`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
return (recentExits || []).map((exit: any) => ({
```

### `src/app/dashboard/dashboard-client.tsx:448`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
activity.slice(0, 5).map((activityItem: any, index: number) => (
```

### `src/app/dashboard/page.tsx:51`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
.maybeSingle() as { data: UserData | null; error: any };
```

### `src/app/dashboard/page.tsx:72`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
const initialActivity: any[] = [];
```

### `src/app/dashboard/principal-dashboard-content.tsx:43`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
initialStats: any;
```

### `src/app/dashboard/principal-dashboard-content.tsx:110`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
const activeExits = (exitsResult.data || []).filter((e: any) => e.status === 'approved').length;
```

### `src/app/dashboard/principal-dashboard-content.tsx:111`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
const pendingExits = (exitsResult.data || []).filter((e: any) => e.status === 'pending').length;
```

### `src/app/dashboard/teacher-dashboard-content.tsx:262`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
return classSessions.map((session: any) => {
```

### `src/app/dashboard/behavior/wizard/page.tsx:151`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
Recording for {selectedStudents.length} student{selectedStudents.length !== 1 ? 's' : ''}...
```

### `src/app/dashboard/exits/exits-client.tsx:116`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
return reqDate >= today && reqDate < tomorrow && req.status !== 'cancelled';
```

### `src/app/dashboard/exits/emergency/page.tsx:68`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
? prev.filter(s => s.id !== student.id)
```

### `src/app/dashboard/find-student/_components/panel/ExcuseForm.tsx:32`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
durationMinutes !== null && notes.length <= MAX_EXCUSE_NOTE_CHARS
```

### `src/app/dashboard/find-student/_components/panel/StudentPanel.tsx:60`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
const canRequestStudent = status !== null && status !== 'no_session'
```

### `src/app/dashboard/find-student/_components/panel/StudentPanel.tsx:83`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
if (flow.step !== 'waiting') return
```

### `src/app/dashboard/find-student/_components/panel/StudentPanel.tsx:90`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
if (flow.step !== 'excuse') return
```

### `src/app/dashboard/find-student/_components/panel/StudentPanel.tsx:98`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
if (flow.step !== 'waiting') return
```

### `src/app/dashboard/find-student/_components/request/RequestReasonPanel.tsx:36`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
selectedReason !== null &&
```

### `src/app/dashboard/find-student/_components/request/RequestReasonPanel.tsx:37`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
(selectedReason !== 'other' || customReason.trim().length > 0)
```

### `src/app/dashboard/find-student/_components/request/RequestReasonSheet.tsx:38`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
selectedReason !== null &&
```

### `src/app/dashboard/find-student/_components/request/RequestReasonSheet.tsx:39`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
(selectedReason !== 'other' || customReason.trim().length > 0)
```

### `src/app/dashboard/find-student/_hooks/useIncomingRequests.ts:23`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
setRequests(prev => prev.filter(r => r.id !== requestId))
```

### `src/app/dashboard/find-student/_hooks/useStudentSearch.ts:50`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
return (students || []).map((student: any) => ({
```

### `src/app/dashboard/find-student/_utils/resolveStatus.ts:29`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
hasActiveExit: !!snapshot.exitPassId && snapshot.status !== 'overdue',
```

### `src/app/dashboard/scanner/scanner-client.tsx:269`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
isDetecting={detectedCorners !== null}
```

### `src/app/dashboard/settings/_components/sections/AccountSection.tsx:24`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
if (deleteConfirmText !== "DELETE") return;
```

### `src/app/dashboard/settings/_components/sections/AccountSection.tsx:200`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
disabled={deleteConfirmText !== "DELETE" || isClearing}
```

### `src/app/dashboard/settings/_components/sections/BehaviorCategoriesSection.tsx:44`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
setCategories(categories.filter((c) => c.id !== id));
```

### `src/app/dashboard/settings/_components/sections/ExitDestinationsSection.tsx:61`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
setDestinations(destinations.filter((d) => d.id !== id));
```

### `src/app/dashboard/settings/_components/sections/PreferencesSection.tsx:127`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
} catch (error: any) {
```

### `src/app/dashboard/settings/_components/sections/ProfileSection.tsx:146`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
} catch (error: any) {
```

### `src/app/dashboard/settings/_components/sections/SecuritySection.tsx:61`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
if (passwordData.newPassword !== passwordData.confirmPassword) {
```

### `src/app/dashboard/settings/_components/sections/SecuritySection.tsx:90`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
} catch (error: any) {
```

### `src/app/dashboard/settings/_components/sections/SecuritySection.tsx:107`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
} catch (error: any) {
```

### `src/app/dashboard/students/students-client.tsx:40`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
if (filterRisk !== 'all') {
```

### `src/app/dashboard/teacher/teacher-dashboard-client.tsx:31`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
initialStats: any;
```

### `src/app/dashboard/teacher/teacher-dashboard-client.tsx:32`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
initialActivity: any[];
```

### `src/app/dashboard/teacher/teacher-dashboard-client.tsx:263`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
initialActivity.slice(0, 5).map((activity: any, index: number) => (
```

### `src/app/history/page.tsx:89`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
{dateRange !== 'today' && (
```

### `src/app/history/class-review/page.tsx:155`
**Category:** Type Safety  
**Message:** Use === instead of == for strict comparison  
```
{period.exitCount !== undefined && period.exitCount > 0 && (
```

### `src/app/login/page.tsx:78`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
} catch (lookupErr: any) {
```

### `src/app/login/page.tsx:105`
**Category:** Type Safety  
**Message:** Usage of `any` type weakens type safety  
**Suggested fix:** Replace `any` with a specific type or use `unknown` with type guards.  
```
} catch (err: any) {
```


## Needs Manual Review (96)

### `src/app/dashboard/dashboard-client.tsx:167`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
return (recentExits || []).map((exit: any) => ({
```

### `src/app/dashboard/teacher-dashboard-content.tsx:262`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
return classSessions.map((session: any) => {
```

### `src/app/dashboard/attendance/attendance-client.tsx:55`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
prev.map((s) => (s.id === data ? { ...s, isPresent: true } : s))
```

### `src/app/dashboard/attendance/attendance-client.tsx:68`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
prev.map((s) =>
```

### `src/app/dashboard/attendance/attendance-client.tsx:89`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
prev.map((s) => (s.id === data ? { ...s, isPresent: true } : s))
```

### `src/app/dashboard/attendance/attendance-client.tsx:97`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
prev.map((s) => (s.id === studentId ? { ...s, isPresent: !s.isPresent } : s))
```

### `src/app/dashboard/attendance/attendance-client.tsx:120`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
setStudents((prev) => prev.map((s) => ({ ...s, isPresent: false })));
```

### `src/app/dashboard/behavior/behavior-client.tsx:137`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
const stats = Object.entries(incidentTypes).map(([type, count]) => ({
```

### `src/app/dashboard/behavior/behavior-client.tsx:149`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
return incidents.slice(0, 5).map((incident) => {
```

### `src/app/dashboard/behavior/behavior-client.tsx:178`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
.map((student, index) => {
```

### `src/app/dashboard/behavior/behavior-client.tsx:204`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
.map((student) => ({
```

### `src/app/dashboard/behavior/behavior-client.tsx:211`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
.map((item, index) => {
```

### `src/app/dashboard/exits/exits-client.tsx:96`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
const destinations = Object.entries(stats.destinationCounts).map(([name, count]) => ({
```

### `src/app/dashboard/exits/exits-client.tsx:120`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
.map((req) => {
```

### `src/app/dashboard/exits/emergency/page.tsx:38`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
const mapped: Student[] = roster.map((s) => ({
```

### `src/app/dashboard/exits/emergency/page.tsx:305`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
filteredStudents.map((student, index) => {
```

### `src/app/dashboard/find-student/_components/request/ReasonToggleGroup.tsx:27`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{REASONS.map((reason) => {
```

### `src/app/dashboard/settings/_components/CategoryNav.tsx:49`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{categories.map((category) => {
```

### `src/app/dashboard/settings/_components/sections/BehaviorCategoriesSection.tsx:106`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{(["high", "medium", "low"] as const).map((severity) => {
```

### `src/app/dashboard/settings/_components/sections/BehaviorCategoriesSection.tsx:139`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{(["high", "medium", "low"] as const).map((severity) => {
```

### `src/app/dashboard/settings/_components/sections/ExitDestinationsSection.tsx:79`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
destinations.map((d) =>
```

### `src/app/history/attendance/page.tsx:300`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
.map((n) => n[0])
```

### `src/app/history/session/page.tsx:197`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{student.name.split(" ").map((n) => n[0]).join("")}
```

### `src/app/privacy/page.tsx:198`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{sections.map((section, index) => {
```

### `src/app/scanner/student-list-demo/page.tsx:19`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
const withInitialStatus = roster.map((s) => ({
```

### `src/app/scanner/student-list-demo/page.tsx:37`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
setStudents(prev => prev.map(s => ({ ...s, attendance_status: "present" as const })));
```

### `src/app/scanner/student-list-demo/page.tsx:42`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
setStudents(prev => prev.map(s => ({ ...s, attendance_status: "absent" as const })));
```

### `src/app/scanner/student-list-demo/page.tsx:58`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
prev.map((s) =>
```

### `src/app/scanner/student-list-demo/page.tsx:71`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
verifiers: verificationStudents.map((s) => s.full_name_ar),
```

### `src/app/scanner/student-list-demo/page.tsx:76`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
prev.map((s) =>
```

### `src/app/terms/page.tsx:210`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{sections.map((section, index) => {
```

### `src/components/dashboard/activity-chart.tsx:96`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
.map((d, i) => `L ${i * X_SPACING + X_OFFSET},${CHART_HEIGHT - d.present * Y_SCALE}`)
```

### `src/components/dashboard/activity-chart.tsx:108`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
.map((d, i) => `L ${i * X_SPACING + X_OFFSET},${CHART_HEIGHT - d.present * Y_SCALE}`)
```

### `src/components/dashboard/activity-chart.tsx:117`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
.map((d, i) => `L ${i * X_SPACING + X_OFFSET},${CHART_HEIGHT - d.absent * Y_SCALE}`)
```

### `src/components/dashboard/quick-links-grid.tsx:43`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{links.map((link) => {
```

### `src/components/decorative/floating-icons.test.tsx:197`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
const ids = icons.map((icon) => icon.id);
```

### `src/components/decorative/floating-icons.tsx:177`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{icons.map((icon) => {
```

### `src/components/layout/quick-actions.tsx:48`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{actions.map((action) => {
```

### `src/components/layout/sidebar.tsx:195`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{section.items.map((navItem) => {
```

### `src/components/navigation/mobile-bottom-nav.tsx:38`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
return MOBILE_NAV_ITEMS.map(item => ({
```

### `src/components/navigation/mobile-bottom-nav.tsx:116`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{navItems.map((item, _index) => {
```

### `src/components/navigation/nav-section.tsx:65`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{section.items.map((item) => {
```

### `src/components/principal/principal-navigation.tsx:79`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{navigationItems.map((item) => {
```

### `src/components/principal/schedule/bulk-assignment-modal.tsx:351`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{templates.map(template => {
```

### `src/components/principal/schedule/draggable-schedule.tsx:152`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{schedule.map((period, index) => {
```

### `src/components/principal/schedule/schedule-calendar.tsx:274`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{calendarDays.map((day, index) => {
```

### `src/components/principal/schedule/schedule-calendar.tsx:385`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{templates.map(template => {
```

### `src/components/principal/sections/overview-section.tsx:160`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{priorityActions.map((action, index) => {
```

### `src/components/principal/tabs/students-tab.tsx:99`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
const students: Student[] = rawStudents.map((s: any) => ({
```

### `src/components/principal/tabs/students-tab.tsx:270`
**Category:** React  
**Message:** Array .map() may be missing a `key` prop on returned elements  
**Suggested fix:** Add a unique `key` prop to each element returned from .map().  
```
{students.map((student) => {
```


## Info (326)

### `server.js:122`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
```

### `server.js:123`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('🔒 HTTPS Development Server');
```

### `server.js:124`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
```

### `server.js:125`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`\n  Local:   https://localhost:${port}`);
```

### `server.js:127`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`  Network: ${networkUrl}`);
```

### `server.js:128`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`\n  📱 Scan QR Code to open on mobile:\n`);
```

### `server.js:131`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
```

### `scripts/check-code-quality.js:30`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
if (line.includes('console.log') && !line.includes('// OK:')) {
```

### `scripts/check-code-quality.js:48`
**Category:** Technical Debt  
**Message:** TODO/FIXME comment found  
```
if (line.includes('TODO') || line.includes('FIXME')) {
```

### `scripts/check-code-quality.js:108`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('\n' + '='.repeat(80));
```

### `scripts/check-code-quality.js:109`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('📊 CODE QUALITY REPORT');
```

### `scripts/check-code-quality.js:110`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('='.repeat(80));
```

### `scripts/check-code-quality.js:111`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`\nFiles Scanned: ${filesScanned}\n`);
```

### `scripts/check-code-quality.js:115`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`\n🔴 Console.log Usage (${issues.consoleLog.length} found)`);
```

### `scripts/check-code-quality.js:116`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('-'.repeat(80));
```

### `scripts/check-code-quality.js:118`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`📁 ${issue.file}:${issue.line}`);
```

### `scripts/check-code-quality.js:119`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`   ${issue.code}\n`);
```

### `scripts/check-code-quality.js:122`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`   ... and ${issues.consoleLog.length - 10} more\n`);
```

### `scripts/check-code-quality.js:124`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('💡 Fix: Replace with logger from @/lib/utils/logger\n');
```

### `scripts/check-code-quality.js:129`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`\n🟡 Any Type Usage (${issues.anyType.length} found)`);
```

### `scripts/check-code-quality.js:130`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('-'.repeat(80));
```

### `scripts/check-code-quality.js:132`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`📁 ${issue.file}:${issue.line}`);
```

### `scripts/check-code-quality.js:133`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`   ${issue.code}\n`);
```

### `scripts/check-code-quality.js:136`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`   ... and ${issues.anyType.length - 10} more\n`);
```

### `scripts/check-code-quality.js:138`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('💡 Fix: Replace with specific types\n');
```

### `scripts/check-code-quality.js:143`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`\n🟠 Missing Error Handling (${issues.missingErrorHandling.length} found)`);
```

### `scripts/check-code-quality.js:144`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('-'.repeat(80));
```

### `scripts/check-code-quality.js:146`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`📁 ${issue.file}:${issue.line}`);
```

### `scripts/check-code-quality.js:147`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`   ${issue.code}\n`);
```

### `scripts/check-code-quality.js:150`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`   ... and ${issues.missingErrorHandling.length - 10} more\n`);
```

### `scripts/check-code-quality.js:152`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('💡 Fix: Add try-catch or use handleAsync from @/lib/utils/error-handler\n');
```

### `scripts/check-code-quality.js:157`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`\n🔵 Missing Return Types (${issues.noReturnType.length} found)`);
```

### `scripts/check-code-quality.js:158`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('-'.repeat(80));
```

### `scripts/check-code-quality.js:160`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`📁 ${issue.file}:${issue.line}`);
```

### `scripts/check-code-quality.js:161`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`   ${issue.code}\n`);
```

### `scripts/check-code-quality.js:164`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`   ... and ${issues.noReturnType.length - 10} more\n`);
```

### `scripts/check-code-quality.js:166`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('💡 Fix: Add explicit return type annotations\n');
```

### `scripts/check-code-quality.js:171`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`\n📝 TODO Comments (${issues.todoComments.length} found)`);
```

### `scripts/check-code-quality.js:171`
**Category:** Technical Debt  
**Message:** TODO/FIXME comment found  
```
console.log(`\n📝 TODO Comments (${issues.todoComments.length} found)`);
```

### `scripts/check-code-quality.js:172`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('-'.repeat(80));
```

### `scripts/check-code-quality.js:174`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`📁 ${issue.file}:${issue.line}`);
```

### `scripts/check-code-quality.js:175`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`   ${issue.code}\n`);
```

### `scripts/check-code-quality.js:178`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`   ... and ${issues.todoComments.length - 5} more\n`);
```

### `scripts/check-code-quality.js:180`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('💡 Action: Review and create tickets for TODO items\n');
```

### `scripts/check-code-quality.js:180`
**Category:** Technical Debt  
**Message:** TODO/FIXME comment found  
```
console.log('💡 Action: Review and create tickets for TODO items\n');
```

### `scripts/check-code-quality.js:184`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('\n' + '='.repeat(80));
```

### `scripts/check-code-quality.js:185`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('📈 SUMMARY');
```

### `scripts/check-code-quality.js:186`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log('='.repeat(80));
```

### `scripts/check-code-quality.js:193`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`\nTotal Issues: ${totalIssues}`);
```

### `scripts/check-code-quality.js:194`
**Category:** Code Quality  
**Message:** console.log found — remove or replace with structured logger  
**Suggested fix:** Replace with a structured logger or remove before production.  
```
console.log(`  🔴 Console.log: ${issues.consoleLog.length}`);
```
