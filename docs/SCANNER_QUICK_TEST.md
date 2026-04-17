# Scanner Quick Test Guide

## Issue: Student List Button Not Working

### What Was Fixed:
1. ✅ Updated scanner session store to use Grade 7 students (5 students)
2. ✅ Fixed type mapping from Grade 7 students to Scanner Student type
3. ✅ Added console logging for debugging

### How to Test:

#### Step 1: Clear Browser Cache
**Important!** The old code might be cached. Do one of:
- Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Clear cache and reload
- Open in incognito/private window

#### Step 2: Open Scanner Page
Navigate to: `/scanner?classId=7A&scheduleId=1&mode=attendance`

#### Step 3: Check Console
Open browser console (F12) and look for:
```
🔄 Initializing scanner session...
Session initialized with 5 students
```

#### Step 4: Click Student List Button
Click the purple button showing "0/5" in the dockbar.

**Expected Console Output:**
```
📋 Opening student list. Students: 5 Session: true
📋 Store: Opening student list with 5 students
```

**Expected Result:**
- Student list sheet slides up from bottom
- Shows all 5 Grade 7 students:
  1. محمد بن خالد البلوشي (Mohammed bin Khalid Al-Balushi)
  2. أحمد بن سالم الحارثي (Ahmed bin Salem Al-Harthi)
  3. سعيد بن علي الشريقي (Saeed bin Ali Al-Sharaiqi)
  4. علي بن محمد الحبسي (Ali bin Mohammed Al-Habsi)
  5. خالد بن حمد الرواحي (Khalid bin Hamad Al-Rawahi)

### Troubleshooting:

#### Problem: Console shows "Students: 0"
**Solution:** Session not initialized properly
1. Check URL has required parameters
2. Refresh page
3. Check console for initialization errors

#### Problem: Console shows nothing when clicking button
**Solution:** Event handler not attached
1. Check if dockbar is visible
2. Verify button is not disabled
3. Check for JavaScript errors in console

#### Problem: Sheet doesn't open but console logs are correct
**Solution:** StudentListSheet component issue
1. Check if `isStudentListOpen` state is updating
2. Verify StudentListSheet is rendered in scanner page
3. Check for CSS/animation issues

### Quick Fixes:

#### Force Re-initialization
Add this to browser console:
```javascript
// Get the store
const store = window.__ZUSTAND_STORE__;

// Manually trigger initialization
location.reload();
```

#### Check Store State
Add this to browser console:
```javascript
// This will show current store state
console.log('Store state:', {
  students: window.__students__,
  session: window.__session__,
  isOpen: window.__isStudentListOpen__
});
```

### Files Modified:

1. `apps/web/src/lib/store/scanner-session-store.ts`
   - Changed from `getAllMockStudents()` to `GRADE_7_STUDENTS`
   - Added proper type mapping
   - Added console logging

2. `apps/web/src/app/scanner/page.tsx`
   - Added console logging for debugging
   - Verified initSession is called
   - Verified openStudentList is passed to dock

### Expected Behavior After Fix:

✅ Session initializes with 5 students
✅ Dockbar shows "0/5" initially
✅ Clicking student list button opens sheet
✅ Sheet shows all 5 Grade 7 students
✅ Each student shows:
   - Arabic name (primary)
   - English name (secondary)
   - Status indicator (not scanned initially)
   - Action buttons (mark present/absent/late)

### Next Steps:

1. Test scanning a student (simulator or composer)
2. Verify count updates to "1/5", "2/5", etc.
3. Verify scanned students show "Present" status
4. Test manual status changes in student list
5. Test "Done" button after scanning students

---

**Status:** ✅ Fixed and ready for testing
**Last Updated:** Now
**Requires:** Browser cache clear + page refresh
