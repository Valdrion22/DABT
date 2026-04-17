# User-Specific Dashboard Data Fix - Bugfix Design

## Overview

This bugfix addresses a critical authentication flow disconnect where the dashboard displays hardcoded user data instead of showing personalized information for the logged-in user. The bug manifests when users log in with different credentials (e.g., ahmed.abujoud@school.om) but see the same hardcoded name "Good evening, Majed!" and identical schedule data regardless of who is logged in.

The root cause is that the `AuthProvider` component ignores the `mock_session` localStorage data (which contains correct user information from login) and instead uses hardcoded mock data based on the `activeRole` state. The fix will modify `AuthProvider` to read from `mock_session` in mock mode, and update the dashboard to use the actual user data from the auth context.

## Glossary

- **Bug_Condition (C)**: The condition that triggers the bug - when a user logs in successfully but the dashboard shows hardcoded data instead of their personalized information
- **Property (P)**: The desired behavior - dashboard should display the logged-in user's name, schedule, and personalized data
- **Preservation**: Existing role-switching functionality (window.__dabt.setRole) and real Supabase auth mode must remain unchanged
- **mock_session**: The localStorage key where login stores the authenticated user's data (token, user object with person_id, school_id, role, names)
- **AuthProvider**: The React context provider in `src/lib/contexts/auth-context.tsx` that manages authentication state
- **ROLE_DISPLAY_NAMES**: A hardcoded constant mapping roles to generic names like 'أحمد المعلم' - this is the source of the bug
- **session.personId**: The unique identifier that should be used to fetch user-specific data (schedule, classes, etc.)

## Bug Details

### Bug Condition

The bug manifests when a user successfully logs in through the login page with valid credentials. The `mockApiService.login()` function correctly authenticates the user and stores their complete data in localStorage under the key `mock_session`. However, the `AuthProvider` component does not read from this localStorage entry. Instead, it uses hardcoded mock data based on the `activeRole` state variable, which defaults to 'teacher' and uses the `ROLE_DISPLAY_NAMES` constant to generate a generic name.

**Formal Specification:**
```
FUNCTION isBugCondition(input)
  INPUT: input of type { userEmail: string, loginSuccessful: boolean, mockModeEnabled: boolean }
  OUTPUT: boolean
  
  RETURN input.mockModeEnabled === true
         AND input.loginSuccessful === true
         AND localStorage.getItem('mock_session') !== null
         AND AuthProvider.user.name === ROLE_DISPLAY_NAMES[activeRole]
         AND AuthProvider.user.name !== JSON.parse(localStorage.getItem('mock_session')).user.full_name_ar
END FUNCTION
```

### Examples

**Example 1: Ahmed logs in**
- User logs in with: ahmed.abujoud@school.om / teacher123
- Expected: Dashboard shows "Good evening, Ahmed!" (أحمد أبو الجود)
- Actual: Dashboard shows "Good evening, Majed!" (hardcoded)
- localStorage contains: `{ user: { full_name_ar: 'أحمد أبو الجود', person_id: 2003, ... } }`
- AuthProvider returns: `{ name: 'أحمد المعلم' }` (from ROLE_DISPLAY_NAMES)

**Example 2: Principal logs in**
- User logs in with: sulaiman.jabri@school.om / principal123
- Expected: Dashboard shows "Good evening, Sulaiman!" (سليمان الجابري)
- Actual: Dashboard shows "Good evening, Majed!" (hardcoded for teacher role)
- localStorage contains: `{ user: { full_name_ar: 'سليمان الجابري', person_id: 2001, role: 'principal', ... } }`
- AuthProvider returns: `{ name: 'محمد المدير' }` (from ROLE_DISPLAY_NAMES)

**Example 3: Schedule data is hardcoded**
- Any teacher logs in
- Expected: Dashboard shows their specific classes and schedule
- Actual: Dashboard shows hardcoded schedule with "اللغة العربية — الصف ١٠-٧" for all users
- The schedule data in `teacher-dashboard-content.tsx` is static and doesn't use `session.personId`

**Edge Case: Role switching still works**
- User logs in as Ahmed (teacher)
- Developer uses `window.__dabt.setRole('principal')` in console
- Expected: UI switches to principal view (this is a dev feature, should continue working)
- This should NOT be broken by the fix

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- Role switching functionality (`window.__dabt.setRole()`) must continue to work in mock mode for development purposes
- Real Supabase authentication mode must remain completely unchanged
- The `useSupabaseAuth` hook integration must continue to work as before
- Login flow and localStorage storage of `mock_session` must remain unchanged
- All non-authentication features (attendance, behavior, exits) must continue to work

**Scope:**
All inputs that do NOT involve the authentication context reading user data should be completely unaffected by this fix. This includes:
- The login page and login process (already working correctly)
- Real Supabase auth mode (should not be modified)
- Role switching for development (should continue to work)
- All other dashboard features that don't display user-specific data

## Hypothesized Root Cause

Based on the bug description and code analysis, the most likely issues are:

1. **AuthProvider Ignores localStorage**: The `AuthProvider` component in mock mode builds the user object from hardcoded constants (`ROLE_DISPLAY_NAMES`, `ROLE_EMAILS`) instead of reading from the `mock_session` localStorage entry that was populated during login.
   - Line ~150-160 in `auth-context.tsx`: Mock mode section uses `ROLE_DISPLAY_NAMES[activeRole]`
   - The `activeRole` state defaults to 'teacher' and is only changed by `setRole()`, not by login

2. **Missing localStorage Hydration**: The `AuthProvider` does not check for an existing `mock_session` on mount or after login
   - The component should read `mock_session` from localStorage and use that data if available
   - Currently only reads `dabt_dev_role` for the role switcher feature

3. **Dashboard Uses Hardcoded Data**: The dashboard components (`dashboard/page.tsx`, `teacher-dashboard-content.tsx`) use hardcoded strings and data instead of fetching user-specific information
   - Greeting: "Good evening, Majed!" is hardcoded in `dashboard/page.tsx`
   - Schedule: Static array in `teacher-dashboard-content.tsx` doesn't use `session.personId`

4. **No API Integration for User Data**: The dashboard doesn't call `mockApiService` methods to fetch user-specific schedule, classes, or student data based on `session.personId`

## Correctness Properties

Property 1: Bug Condition - User-Specific Dashboard Data

_For any_ login where a user successfully authenticates in mock mode and `mock_session` is stored in localStorage, the AuthProvider SHALL read the user data from `mock_session` and provide the correct `full_name_ar`, `full_name_en`, `person_id`, `school_id`, and `role` to the dashboard, causing the dashboard to display personalized greetings and user-specific data.

**Validates: Requirements 2.1, 2.2, 2.3**

Property 2: Preservation - Role Switching and Real Auth

_For any_ input that is NOT a mock mode login (including role switching via `window.__dabt.setRole()` and real Supabase authentication), the fixed code SHALL produce exactly the same behavior as the original code, preserving the development role-switching feature and real authentication flow.

**Validates: Requirements 3.1, 3.2, 3.3**

## Fix Implementation

### Changes Required

Assuming our root cause analysis is correct:

**File 1**: `src/lib/contexts/auth-context.tsx`

**Function**: `AuthProvider` component

**Specific Changes**:
1. **Add localStorage Hydration**: On component mount in mock mode, check for `mock_session` in localStorage
   - If found, parse it and extract user data (full_name_ar, full_name_en, person_id, school_id, role)
   - Store this in a new state variable (e.g., `mockSessionUser`)

2. **Prioritize Session Data Over Role State**: When building the user object in mock mode, prioritize `mockSessionUser` over `ROLE_DISPLAY_NAMES`
   - If `mockSessionUser` exists, use its data
   - If not (e.g., for role switching), fall back to current behavior with `ROLE_DISPLAY_NAMES`

3. **Update User Object Construction**: Modify the mock mode section (~line 150-160) to use actual user data
   - Replace `ROLE_DISPLAY_NAMES[activeRole]` with `mockSessionUser?.full_name_ar || ROLE_DISPLAY_NAMES[activeRole]`
   - Use `mockSessionUser?.person_id` for `session.personId`
   - Use `mockSessionUser?.school_id` for `session.schoolId`

4. **Handle Role Switching**: When `setRole()` is called, clear `mockSessionUser` to allow role switching to work
   - This preserves the dev feature while fixing the login bug

5. **Listen for Login Events**: Add an effect that watches for changes to `mock_session` in localStorage
   - When it changes (after login), update `mockSessionUser` state

**File 2**: `src/app/dashboard/page.tsx`

**Function**: `DashboardPage` component

**Specific Changes**:
1. **Use Auth Context Data**: Replace hardcoded greeting with user data from `useAuth()`
   - Change `"Good evening, Majed!"` to `"Good evening, ${user?.name}!"`
   - Use `user?.name` from the auth context (which will now have correct data)

2. **Dynamic Subtitle**: Update subtitle to use actual data instead of hardcoded numbers
   - Keep as placeholder for now, or fetch real data from API

**File 3**: `src/app/dashboard/teacher-dashboard-content.tsx`

**Function**: `TeacherDashboardContent` component

**Specific Changes**:
1. **Fetch User-Specific Schedule**: Add `useAuth()` hook to get `session.personId`
   - Call a new API method to fetch teacher's schedule based on `personId`
   - Replace hardcoded `schedule` array with fetched data

2. **Fetch User-Specific Stats**: Update KPI cards to use real data
   - Attendance rate, students marked, classes today should come from API

3. **Add Loading States**: Show loading indicators while fetching user-specific data

**File 4**: `src/lib/mock-data/services/mock-api.service.ts`

**Function**: Add new methods for user-specific data

**Specific Changes**:
1. **Add `getTeacherSchedule(personId: number)`**: Method to fetch schedule for a specific teacher
   - Return mock schedule data based on teacher's person_id
   - Different teachers should have different schedules

2. **Add `getTeacherStats(personId: number)`**: Method to fetch teacher's daily stats
   - Return attendance rate, students marked, classes today
   - Based on teacher's person_id

3. **Add Mock Schedule Data**: Create mock schedule data for different teachers
   - Store in a new file like `src/lib/mock-data/schedule/teacher-schedules.ts`
   - Map person_id to schedule arrays

## Testing Strategy

### Validation Approach

The testing strategy follows a two-phase approach: first, surface counterexamples that demonstrate the bug on unfixed code, then verify the fix works correctly and preserves existing behavior.

### Exploratory Bug Condition Checking

**Goal**: Surface counterexamples that demonstrate the bug BEFORE implementing the fix. Confirm or refute the root cause analysis. If we refute, we will need to re-hypothesize.

**Test Plan**: Write tests that simulate login with different users and assert that the AuthProvider returns the correct user data from `mock_session`. Run these tests on the UNFIXED code to observe failures and understand the root cause.

**Test Cases**:
1. **Ahmed Login Test**: Log in as ahmed.abujoud@school.om, check that `user.name` is "أحمد أبو الجود" (will fail on unfixed code - shows "أحمد المعلم")
2. **Principal Login Test**: Log in as sulaiman.jabri@school.om, check that `user.name` is "سليمان الجابري" (will fail on unfixed code - shows "محمد المدير")
3. **Person ID Test**: Log in as any user, check that `session.personId` matches the logged-in user's person_id from MOCK_USERS (will fail on unfixed code - shows hardcoded 123)
4. **Dashboard Greeting Test**: Log in as Ahmed, check that dashboard shows "Good evening, Ahmed!" (will fail on unfixed code - shows "Good evening, Majed!")

**Expected Counterexamples**:
- AuthProvider returns hardcoded names from ROLE_DISPLAY_NAMES instead of actual user names
- Dashboard shows "Good evening, Majed!" for all users
- Possible causes: localStorage not being read, hardcoded constants being used, no API integration for user-specific data

### Fix Checking

**Goal**: Verify that for all inputs where the bug condition holds, the fixed function produces the expected behavior.

**Pseudocode:**
```
FOR ALL input WHERE isBugCondition(input) DO
  result := AuthProvider_fixed(input)
  ASSERT result.user.name === JSON.parse(localStorage.getItem('mock_session')).user.full_name_ar
  ASSERT result.session.personId === JSON.parse(localStorage.getItem('mock_session')).user.person_id
  ASSERT dashboard.greeting.includes(result.user.name)
END FOR
```

### Preservation Checking

**Goal**: Verify that for all inputs where the bug condition does NOT hold, the fixed function produces the same result as the original function.

**Pseudocode:**
```
FOR ALL input WHERE NOT isBugCondition(input) DO
  ASSERT AuthProvider_original(input) = AuthProvider_fixed(input)
END FOR
```

**Testing Approach**: Property-based testing is recommended for preservation checking because:
- It generates many test cases automatically across the input domain
- It catches edge cases that manual unit tests might miss
- It provides strong guarantees that behavior is unchanged for all non-buggy inputs

**Test Plan**: Observe behavior on UNFIXED code first for role switching and real auth, then write property-based tests capturing that behavior.

**Test Cases**:
1. **Role Switching Preservation**: Call `window.__dabt.setRole('principal')` and verify UI switches to principal view (should work before and after fix)
2. **Real Auth Preservation**: Test with real Supabase auth (NEXT_PUBLIC_USE_MOCK=false) and verify login/dashboard work identically (should be unchanged)
3. **Dev Console Preservation**: Verify `window.__dabt.help()` and other dev commands continue to work
4. **Logout Preservation**: Verify logout functionality works the same way before and after fix

### Unit Tests

- Test `AuthProvider` reads from `mock_session` localStorage when available
- Test `AuthProvider` falls back to `ROLE_DISPLAY_NAMES` when `mock_session` is not available (role switching)
- Test dashboard greeting uses `user.name` from auth context
- Test `mockApiService.getTeacherSchedule()` returns different schedules for different person_ids
- Test edge case: empty or corrupted `mock_session` localStorage

### Property-Based Tests

- Generate random user credentials and verify login → dashboard flow shows correct user data
- Generate random person_ids and verify schedule data is user-specific
- Test that role switching continues to work across many role combinations
- Test that clearing localStorage and logging in again works correctly

### Integration Tests

- Test full login flow: login as Ahmed → verify dashboard shows Ahmed's name and schedule
- Test full login flow: login as Principal → verify dashboard shows Principal's name and redirects to principal dashboard
- Test role switching: login as Ahmed → switch to principal role → verify UI changes → switch back → verify UI changes back
- Test logout and re-login: login as Ahmed → logout → login as Principal → verify Principal's data is shown
