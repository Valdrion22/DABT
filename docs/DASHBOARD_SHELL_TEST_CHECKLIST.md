# Dashboard Shell - Testing Checklist

## Pre-Testing Setup

- [ ] Ensure you have test users for each role in Supabase
- [ ] Verify `users` table has correct data (role, full_name_en, full_name_ar)
- [ ] Clear browser cache and cookies
- [ ] Open browser DevTools console to monitor for errors

## Test Users Required

Create test users with these roles:
- [ ] Teacher
- [ ] Principal
- [ ] Vice Principal
- [ ] Student Affairs
- [ ] Absence Officer
- [ ] Yard Supervisor

## Test 1: User Name Display

### Steps:
1. Login with any user
2. Look at the topbar (top-right corner)

### Expected Results:
- [ ] User initials appear in avatar circle
- [ ] User name appears next to avatar (desktop only)
- [ ] User role appears below name (desktop only)
- [ ] Green online indicator shows at bottom-right of avatar
- [ ] English name is used if available, otherwise Arabic name

### Pass Criteria:
✅ All items checked

---

## Test 2: Role-Based Navigation

### Steps:
1. Login as **Teacher**
2. Check sidebar navigation items
3. Logout and login as **Principal**
4. Check sidebar navigation items again

### Expected Results:

**Teacher Navigation:**
- [ ] Dashboard
- [ ] Exit Management
- [ ] History
- [ ] Scanner
- [ ] Settings
- [ ] Help & Support

**Principal Navigation:**
- [ ] Dashboard
- [ ] Search Students
- [ ] Attendance (View Only)
- [ ] Behavior (View Only)
- [ ] Exits
- [ ] Analytics
- [ ] Reports
- [ ] School Settings
- [ ] Help & Support

### Pass Criteria:
✅ Navigation changes based on role

---

## Test 3: Dashboard Content Adaptation

### Steps:
1. Login as **Teacher**
2. Note the dashboard content and metrics
3. Logout and login as **Principal**
4. Note the dashboard content and metrics

### Expected Results:

**Teacher Dashboard:**
- [ ] Shows "Teacher Dashboard" message
- [ ] Metrics: Attendance Rate, Students Marked, Classes Today, Needs Attention
- [ ] Quick actions for teacher tasks

**Principal Dashboard:**
- [ ] Shows "Principal Dashboard" message
- [ ] Metrics: Total Students, Attendance Rate, Active Exits, Incidents Today
- [ ] Quick actions for oversight tasks
- [ ] Access to analytics and reports

### Pass Criteria:
✅ Dashboard adapts to role

---

## Test 4: User Data Freshness

### Steps:
1. Login with a user
2. Note the displayed name
3. **Without logging out**, update the user's name in Supabase
4. Refresh the page
5. Check if the new name appears

### Expected Results:
- [ ] New name appears after page refresh
- [ ] No need to logout/login again
- [ ] Data is fetched from database, not cached JWT

### Pass Criteria:
✅ Fresh data loaded on refresh

---

## Test 5: Role Switching

### Steps:
1. Login as **Teacher**
2. Note the navigation and dashboard
3. **In Supabase**, change user's role to **Principal**
4. Logout and login again
5. Check navigation and dashboard

### Expected Results:
- [ ] Navigation updates to principal menu
- [ ] Dashboard shows principal content
- [ ] Role label in topbar shows "Principal"
- [ ] All role-specific features accessible

### Pass Criteria:
✅ Role change takes effect after re-login

---

## Test 6: Sign Out Functionality

### Steps:
1. Login with any user
2. Click on user avatar in topbar
3. Wait for "Sign Out" button to appear
4. Click "Sign Out"

### Expected Results:
- [ ] Avatar transforms to "Sign Out" button
- [ ] Clicking signs out the user
- [ ] Redirects to login page
- [ ] Cannot access dashboard without re-login

### Pass Criteria:
✅ Sign out works correctly

---

## Test 7: Mobile Responsiveness

### Steps:
1. Login on mobile device or resize browser to mobile width
2. Check topbar display
3. Check navigation menu

### Expected Results:
- [ ] Avatar shows initials (no text on mobile)
- [ ] Mobile menu button appears
- [ ] Navigation opens in drawer
- [ ] All features accessible on mobile

### Pass Criteria:
✅ Mobile experience works well

---

## Test 8: Error Handling

### Steps:
1. Login with a user
2. **In Supabase**, temporarily delete the user record (keep auth user)
3. Refresh the page

### Expected Results:
- [ ] App doesn't crash
- [ ] Falls back to JWT metadata
- [ ] Shows default values if data missing
- [ ] Error logged in console (check DevTools)

### Pass Criteria:
✅ Graceful error handling

---

## Test 9: Performance

### Steps:
1. Login with any user
2. Open DevTools Network tab
3. Refresh the page
4. Count database queries

### Expected Results:
- [ ] Only one query to `users` table per auth state change
- [ ] No redundant queries
- [ ] Page loads quickly (< 2 seconds)
- [ ] No visible lag when switching pages

### Pass Criteria:
✅ Good performance

---

## Test 10: Accessibility

### Steps:
1. Login with any user
2. Use keyboard only (Tab, Enter, Escape)
3. Navigate through the interface

### Expected Results:
- [ ] Can navigate with keyboard
- [ ] Focus indicators visible
- [ ] Screen reader announces changes
- [ ] All interactive elements accessible

### Pass Criteria:
✅ Accessible to all users

---

## Browser Compatibility

Test on these browsers:
- [ ] Chrome/Edge (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

---

## Final Checklist

- [ ] All 10 tests passed
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] No visual glitches
- [ ] Documentation updated
- [ ] Team notified of changes

---

## Issue Reporting

If any test fails, report with:
1. Test number and name
2. Steps to reproduce
3. Expected vs actual result
4. Browser and device info
5. Console errors (if any)
6. Screenshots (if applicable)

---

**Tester Name:** _______________  
**Date:** _______________  
**Overall Status:** ⬜ Pass / ⬜ Fail  
**Notes:** _______________
