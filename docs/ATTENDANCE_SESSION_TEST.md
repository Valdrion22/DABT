# Attendance Session System - Test Guide

Quick test checklist for session-based attendance.

## Prerequisites

```bash
npm install  # uuid + @types/uuid installed
```

## Test Flow

### 1. Start Scanner
```
/dashboard/attendance/scanner?grade=10&section=A&period=1&subject=Math
```

**Expected:**
- Session auto-starts
- `session` object created in memory
- Stored in IndexedDB

**Check Console:**
```js
// Should see session created
{
  sessionId: "uuid",
  grade: "10",
  section: "A",
  periodNumber: 1,
  status: "active",
  scannedStudents: []
}
```

### 2. Scan Student (Online)
Scan QR code: `{"person_id": 123}`

**Expected:**
- Green flash + haptic
- Student marked present
- Added to `session.scannedStudents[]`
- Saved to IndexedDB
- Offline indicator: hidden (online)

**Check IndexedDB:**
```
Application > IndexedDB > dabt_attendance > pending_sessions
```

### 3. Go Offline
Open DevTools > Network > Throttling > Offline

**Expected:**
- Offline indicator appears (red)
- "وضع عدم الاتصال" / "Offline mode"

### 4. Scan More Students (Offline)
Scan 2-3 more students

**Expected:**
- Still works
- Students added to session
- Saved to IndexedDB
- Offline indicator shows pending count

### 5. Close Session (Offline)
Click "إنهاء الجلسة" / "End Session"

**Expected:**
- Session closed
- Saved to IndexedDB
- Pending count increases
- Success message shown

### 6. Go Online
Network > Online

**Expected:**
- Auto-sync starts
- Offline indicator: "جاري المزامنة..." / "Syncing..."
- Batch request to `/api/attendance/batch-submit`
- Pending count decreases
- Indicator disappears

**Check Network Tab:**
```
POST /api/attendance/batch-submit
Payload: {
  session: {...},
  scannedStudents: [...]
}
Response: {
  success: true,
  sessionId: "uuid",
  recordsCreated: 3
}
```

### 7. Verify Database
Check Supabase:

**scan_sessions:**
```sql
SELECT * FROM scan_sessions 
WHERE grade = '10' AND section = 'A'
ORDER BY started_at DESC LIMIT 1;
```

**attendance_logs:**
```sql
SELECT * FROM attendance_logs 
WHERE session_id = 'your-session-id';
```

## Edge Cases

### Duplicate Scan
Scan same student twice

**Expected:**
- Error: "Student already scanned"
- No duplicate in session

### Page Refresh (Offline)
1. Scan students
2. Refresh page
3. Check IndexedDB

**Expected:**
- Session persists
- Can continue scanning

### Multiple Sessions
1. Close session
2. Start new session
3. Scan students

**Expected:**
- New session created
- Old session in pending queue
- Both sync when online

### Sync Failure
1. Go online
2. Break API (return 500)
3. Wait for auto-sync

**Expected:**
- Sync fails
- Session stays in queue
- Retry on next interval (60s)

## Performance Check

### Supabase Requests
**Before (old system):**
- 30 students = 30+ requests

**After (session system):**
- 30 students = 1 request

**Verify:**
```
Network tab > Filter: /api/attendance
Should see only 1 POST to batch-submit
```

### Offline Performance
1. Scan 50 students offline
2. Check responsiveness

**Expected:**
- No lag
- Instant feedback
- All stored locally

## Troubleshooting

### Session Not Starting
**Check:**
- URL params: grade, section, period
- User authenticated
- Console errors

### Scans Not Saving
**Check:**
- IndexedDB quota
- Browser storage permissions
- Console errors

### Sync Not Working
**Check:**
- Network online
- API endpoint accessible
- Supabase credentials
- RLS policies

### Offline Indicator Not Showing
**Check:**
- `navigator.onLine` status
- Pending sessions count
- Component mounted

## Success Criteria

✅ Session auto-starts  
✅ Scans work offline  
✅ Data persists in IndexedDB  
✅ Auto-sync when online  
✅ Batch request (1 per session)  
✅ Offline indicator accurate  
✅ No data loss  
✅ Fast + responsive  

## Known Issues

- Class start time hardcoded (needs schedule integration)
- Student data from DB (should use cache)
- No exit integration yet
- No late threshold config UI

---

**Status:** Core system working  
**Next:** Schedule integration for timing
