# Implementation Plan

## Overview

This task list implements the fix for the user-specific dashboard data bug using the bug condition methodology. The workflow follows: Explore → Preserve → Implement → Validate.

---

## Tasks

- [x] 1. Write bug condition exploration test
  - **Property 1: Bug Condition** - User-Specific Dashboard Data After Login
  - **CRITICAL**: This test MUST FAIL on unfixed code - failure confirms the bug exists
  - **DO NOT attempt to fix the test or the code when it fails**
  - **NOTE**: This test encodes the expected behavior - it will validate the fix when it passes after implementation
  - **GOAL**: Surface counterexamples that demonstrate the bug exists
  - **Scoped PBT Approach**: For deterministic bugs, scope the property to the concrete failing case(s) to ensure reproducibility
  - Test implementation details from Bug Condition in design:
    - Simulate login with ahmed.abujoud@school.om credentials
    - Verify `mock_session` is stored in localStorage with correct user data
    - Verify AuthProvider reads from `mock_session` and returns user data matching the logged-in user
    - Assert `user.name` equals the logged-in user's `full_name_ar` from `mock_session` (NOT hardcoded ROLE_DISPLAY_NAMES)
    - Assert `session.personId` equals the logged-in user's `person_id` from `mock_session` (NOT hardcoded 123)
    - Assert dashboard greeting includes the logged-in user's name (NOT "Majed")
  - The test assertions should match the Expected Behavior Properties from design:
    - Dashboard displays personalized greeting with actual user name
    - AuthProvider provides correct person_id, school_id, role from session
    - Dashboard components receive actual logged-in user data
  - Run test on UNFIXED code
  - **EXPECTED OUTCOME**: Test FAILS (this is correct - it proves the bug exists)
  - Document counterexamples found to understand root cause:
    - Expected: `user.name = "أحمد أبو الجود"`, Actual: `user.name = "أحمد المعلم"`
    - Expected: `session.personId = 2003`, Actual: `session.personId = 123`
    - Expected: Dashboard shows "Good evening, Ahmed!", Actual: Dashboard shows "Good evening, Majed!"
  - Mark task complete when test is written, run, and failure is documented
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 2. Write preservation property tests (BEFORE implementing fix)
  - **Property 2: Preservation** - Role Switching and Real Auth Unchanged
  - **IMPORTANT**: Follow observation-first methodology
  - Observe behavior on UNFIXED code for non-buggy inputs (cases where isBugCondition returns false):
    - Test 1: Role switching with `window.__dabt.setRole('principal')` - observe UI switches to principal view
    - Test 2: Real Supabase auth mode (NEXT_PUBLIC_USE_MOCK=false) - observe login and dashboard work
    - Test 3: Dev console commands (`window.__dabt.help()`) - observe they work
    - Test 4: Logout functionality - observe session clears and redirects to login
    - Test 5: Auth context API interface - observe `user.id`, `user.name`, `session.userId`, `session.role`, `session.personId` are exposed
  - Write property-based tests capturing observed behavior patterns from Preservation Requirements:
    - For all role switching operations, UI SHALL switch to the selected role view
    - For all real auth operations, behavior SHALL be identical to unfixed code
    - For all dev console operations, commands SHALL continue to work
    - For all logout operations, session SHALL clear and redirect to login
    - For all auth context accesses, interface SHALL remain unchanged
  - Property-based testing generates many test cases for stronger guarantees
  - Run tests on UNFIXED code
  - **EXPECTED OUTCOME**: Tests PASS (this confirms baseline behavior to preserve)
  - Mark task complete when tests are written, run, and passing on unfixed code
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [x] 3. Fix for user-specific dashboard data bug

  - [x] 3.1 Modify AuthProvider to read from localStorage mock_session
    - File: `src/lib/contexts/auth-context.tsx`
    - Add state variable `mockSessionUser` to store user data from localStorage
    - Add useEffect to hydrate `mockSessionUser` from `mock_session` on component mount in mock mode
    - Add useEffect to listen for changes to `mock_session` in localStorage (after login)
    - When building user object in mock mode, prioritize `mockSessionUser` over `ROLE_DISPLAY_NAMES`
    - Use `mockSessionUser?.full_name_ar || ROLE_DISPLAY_NAMES[activeRole]` for user name
    - Use `mockSessionUser?.full_name_en` for English name
    - Use `mockSessionUser?.person_id || 123` for session.personId
    - Use `mockSessionUser?.school_id || 1` for session.schoolId
    - Use `mockSessionUser?.role || activeRole` for session.role
    - When `setRole()` is called, clear `mockSessionUser` to allow role switching to work
    - _Bug_Condition: isBugCondition(input) where input.mockModeEnabled === true AND input.loginSuccessful === true AND localStorage.getItem('mock_session') !== null_
    - _Expected_Behavior: AuthProvider SHALL read user data from mock_session and provide correct full_name_ar, full_name_en, person_id, school_id, role to dashboard_
    - _Preservation: Role switching (window.__dabt.setRole) and real Supabase auth mode must remain unchanged_
    - _Requirements: 1.3, 1.4, 1.5, 2.3, 2.4, 2.5, 3.1, 3.3, 3.4_

  - [x] 3.2 Update dashboard to use auth context user data
    - File: `src/app/dashboard/page.tsx`
    - Import `useAuth` hook (already imported)
    - Extract `user` from `useAuth()` hook
    - Replace hardcoded greeting "Good evening, Majed!" with dynamic greeting using `user?.name`
    - Update Arabic greeting "مساء الخير، ماجد!" to use `user?.name` as well
    - Consider adding time-based greeting logic (morning/afternoon/evening) based on current time
    - _Bug_Condition: Dashboard displays hardcoded "Good evening, Majed!" for all users_
    - _Expected_Behavior: Dashboard SHALL display personalized greeting with logged-in user's name_
    - _Preservation: Dashboard structure and other features remain unchanged_
    - _Requirements: 1.1, 2.1, 3.6_

  - [x] 3.3 Add mock API methods for user-specific data
    - File: `src/lib/mock-data/services/mock-api.service.ts`
    - Add method `getTeacherSchedule(personId: number)` to fetch schedule for specific teacher
    - Add method `getTeacherStats(personId: number)` to fetch teacher's daily stats (attendance rate, students marked, classes today)
    - Create mock schedule data for different teachers in a new file `src/lib/mock-data/schedule/teacher-schedules.ts`
    - Map person_id to schedule arrays (different teachers have different schedules)
    - Ensure Ahmed (person_id: 2003) has a different schedule than the default hardcoded one
    - _Bug_Condition: Dashboard uses hardcoded schedule data for all users_
    - _Expected_Behavior: Dashboard SHALL display user-specific schedule based on session.personId_
    - _Preservation: Mock API service interface remains consistent_
    - _Requirements: 1.2, 2.2_

  - [x] 3.4 Update teacher dashboard to fetch user-specific data
    - File: `src/app/dashboard/teacher-dashboard-content.tsx`
    - Import `useAuth` hook to get `session.personId`
    - Add state for schedule data and loading state
    - Add useEffect to fetch teacher schedule using `mockApiService.getTeacherSchedule(session.personId)`
    - Add useEffect to fetch teacher stats using `mockApiService.getTeacherStats(session.personId)`
    - Replace hardcoded `schedule` array with fetched data
    - Update KPI cards (Attendance Rate, Students Marked, Classes Today) to use fetched stats
    - Add loading indicators while fetching data
    - Handle error states gracefully
    - _Bug_Condition: Dashboard displays hardcoded schedule and stats for all users_
    - _Expected_Behavior: Dashboard SHALL display personalized schedule and stats based on logged-in user's person_id_
    - _Preservation: Dashboard UI and layout remain unchanged_
    - _Requirements: 1.2, 2.2, 3.6_

  - [x] 3.5 Verify bug condition exploration test now passes
    - **Property 1: Expected Behavior** - User-Specific Dashboard Data After Login
    - **IMPORTANT**: Re-run the SAME test from task 1 - do NOT write a new test
    - The test from task 1 encodes the expected behavior
    - When this test passes, it confirms the expected behavior is satisfied
    - Run bug condition exploration test from step 1
    - **EXPECTED OUTCOME**: Test PASSES (confirms bug is fixed)
    - Verify all assertions pass:
      - `user.name` equals logged-in user's `full_name_ar` from `mock_session`
      - `session.personId` equals logged-in user's `person_id` from `mock_session`
      - Dashboard greeting includes logged-in user's name
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [x] 3.6 Verify preservation tests still pass
    - **Property 2: Preservation** - Role Switching and Real Auth Unchanged
    - **IMPORTANT**: Re-run the SAME tests from task 2 - do NOT write new tests
    - Run preservation property tests from step 2
    - **EXPECTED OUTCOME**: Tests PASS (confirms no regressions)
    - Verify all preservation tests pass:
      - Role switching with `window.__dabt.setRole()` still works
      - Real Supabase auth mode still works identically
      - Dev console commands still work
      - Logout functionality still works
      - Auth context API interface unchanged
    - Confirm all tests still pass after fix (no regressions)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [ ] 4. Checkpoint - Ensure all tests pass
  - Run all tests (bug condition + preservation)
  - Verify no regressions in existing functionality
  - Test full login flow manually:
    - Login as ahmed.abujoud@school.om → verify dashboard shows "Good evening, Ahmed!" and Ahmed's schedule
    - Logout → login as sulaiman.jabri@school.om → verify dashboard shows "Good evening, Sulaiman!" and redirects to principal dashboard
    - Login as Ahmed → use `window.__dabt.setRole('principal')` → verify UI switches to principal view
  - Ensure all tests pass, ask the user if questions arise

---

## Notes

- **Bug Condition Methodology**: This workflow uses C(X) for bug condition, P(result) for expected behavior, ¬C(X) for preservation
- **Exploration First**: Task 1 surfaces counterexamples BEFORE implementing the fix
- **Preservation First**: Task 2 captures baseline behavior BEFORE implementing the fix
- **Property-Based Testing**: Recommended for preservation tests to provide stronger guarantees
- **Test Format**: Use `**Property N: Type** - [Title]` format for PBT tasks to enable hover status
- **Standalone Tests**: Exploration and preservation tests are standalone tasks (NOT sub-tasks)
- **Task Ordering**: Exploration → Preservation → Implementation → Validation

## References

- **Design Document**: `.kiro/specs/user-specific-dashboard-data-fix/design.md`
- **Requirements Document**: `.kiro/specs/user-specific-dashboard-data-fix/bugfix.md`
- **Bug Condition**: `isBugCondition(input)` where `input.mockModeEnabled === true AND input.loginSuccessful === true AND localStorage.getItem('mock_session') !== null`
- **Expected Behavior**: Dashboard displays personalized data for logged-in user
- **Preservation**: Role switching and real auth remain unchanged
