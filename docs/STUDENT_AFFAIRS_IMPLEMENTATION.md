# Student Affairs Implementation Guide

**Status:** ✅ Code Complete - Pending Migrations  
**Date:** 2026-04-30

---

## Overview

Student affairs dashboard with:
1. ✅ Student profile view (behavior + exits)
2. ✅ Notification system (level 3 behavior + exits to office)
3. ✅ QR printing improvements
4. ✅ School grade filtering

---

## Features Implemented

### 1. Student Profile View
**Component:** `src/features/student-affairs/components/student-profile-view.tsx`

**Features:**
- Full student profile modal
- Behavior incidents tab (positive/negative/level 3)
- Exit requests tab (active/completed/overdue)
- Overview stats (KPI cards)
- Click notification → opens student profile

**Usage:**
```tsx
<StudentProfileView
  studentId={123}
  schoolId="uuid"
  onClose={() => setSelectedStudentId(null)}
/>
```

### 2. Notification System
**Components:**
- `src/features/student-affairs/components/notifications-list.tsx`
- `migrations/add_student_affairs_notifications.sql`

**Features:**
- Real-time notifications for:
  - Level 3 behavior incidents (student coming to office)
  - Exit requests to student affairs office
- Notification badge in hero (unread count)
- Notification list in dashboard content
- Filter: Unread / All / Resolved
- Mark as read / resolved
- Click notification → view student profile

**Database:**
```sql
student_affairs_notifications (
  id, school_id, student_id,
  notification_type: 'behavior_level_3' | 'exit_to_office',
  related_entity_type, related_entity_id,
  title, title_ar, message, message_ar,
  severity: 'low' | 'medium' | 'high' | 'critical',
  is_read, is_resolved,
  resolved_at, resolved_by, resolution_notes
)
```

**Triggers:**
- `trigger_notify_student_affairs_behavior` - fires on level 3 behavior insert
- `trigger_notify_student_affairs_exit` - fires on exit to office/student_affairs

### 3. School Grade Configuration
**Files:**
- `migrations/add_school_grade_config.sql`
- `src/lib/api/server/queries/school-config.ts`

**Features:**
- Schools define grade range (e.g., 1-12, 7-12, 1-6)
- `schools.min_grade` and `schools.max_grade` columns
- Validation trigger prevents students outside grade range
- Helper functions:
  - `getSchoolConfig(schoolId)` - get school config
  - `getSchoolGrades(schoolId)` - get valid grades array
  - `isValidGrade(schoolId, grade)` - validate grade

**Database:**
```sql
ALTER TABLE schools
ADD COLUMN min_grade INTEGER DEFAULT 1,
ADD COLUMN max_grade INTEGER DEFAULT 12;

-- Function to get school grades
CREATE FUNCTION get_school_grades(p_school_id UUID)
RETURNS TABLE(grade INTEGER);

-- Trigger to validate student grades
CREATE TRIGGER trigger_validate_student_grade
  BEFORE INSERT OR UPDATE OF grade ON students
  FOR EACH ROW EXECUTE FUNCTION validate_student_grade();
```

---

## Migration Steps

### Step 1: Run Migrations
```bash
# 1. Add school grade configuration
psql -d your_database -f migrations/add_school_grade_config.sql

# 2. Add student affairs notifications
psql -d your_database -f migrations/add_student_affairs_notifications.sql
```

### Step 2: Regenerate Types
```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/lib/supabase/types.ts
```

### Step 3: Enable Notification Queries
After migrations are run, uncomment the queries in:
- `src/app/dashboard/student-affairs/student-affairs-client.tsx` (line 42-52)
- `src/features/student-affairs/components/notifications-list.tsx` (lines 60-90, 95-120)

Search for `TODO: Enable after running migration` and uncomment the code blocks.

### Step 4: Test
1. Create level 3 behavior incident
2. Check student affairs dashboard for notification
3. Click notification → student profile opens
4. Mark as resolved
5. Create exit to "office" destination
6. Check notification appears

---

## Dashboard Layout

### Hero Section
```
┌─────────────────────────────────────────────┐
│  Student Affairs Dashboard                  │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐       │
│  │ 🔔 3 │ │ 👥 0 │ │ ✓ 0  │ │ 📊 0 │       │
│  │ New  │ │Total │ │Print │ │Class │       │
│  └──────┘ └──────┘ └──────┘ └──────┘       │
└─────────────────────────────────────────────┘
```

### Content Section
```
┌─────────────────────────────────────────────┐
│  📢 Notifications                           │
│  ┌─────────────────────────────────────┐   │
│  │ [Unread] [All] [Resolved]           │   │
│  ├─────────────────────────────────────┤   │
│  │ 🚩 Level 3 Behavior - Ahmed Ali    │   │
│  │    Grade 7/A - Coming to office     │   │
│  │    5 min ago                [Resolve]│   │
│  ├─────────────────────────────────────┤   │
│  │ 🚪 Exit to Office - Sara Mohammed   │   │
│  │    Grade 9/B - On the way           │   │
│  │    12 min ago               [Resolve]│   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  ⚡ Quick Actions                            │
│  [Print All QR] [Print Student]             │
│  [Find Student] [Students]                  │
└─────────────────────────────────────────────┘
```

---

## API Endpoints

No new API endpoints needed. Uses direct Supabase queries with RLS.

---

## RLS Policies

### student_affairs_notifications
```sql
-- Student affairs can view notifications for their school
CREATE POLICY "student_affairs_view_notifications"
  ON student_affairs_notifications FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() AND role = 'student_affairs'
    )
  );

-- Student affairs can update notifications
CREATE POLICY "student_affairs_update_notifications"
  ON student_affairs_notifications FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() AND role = 'student_affairs'
    )
  );

-- System can insert notifications
CREATE POLICY "system_insert_notifications"
  ON student_affairs_notifications FOR INSERT
  WITH CHECK (TRUE);
```

---

## Realtime Subscriptions

Notifications table enabled for realtime:
```sql
ALTER PUBLICATION supabase_realtime 
ADD TABLE student_affairs_notifications;
```

Client-side polling every 30 seconds as fallback.

---

## Testing Checklist

- [ ] Run migrations successfully
- [ ] Regenerate types
- [ ] Uncomment notification queries
- [ ] Create level 3 behavior incident
- [ ] Verify notification appears in hero badge
- [ ] Verify notification appears in list
- [ ] Click notification → student profile opens
- [ ] Mark notification as read
- [ ] Mark notification as resolved
- [ ] Create exit to "office" destination
- [ ] Verify exit notification appears
- [ ] Test filter tabs (Unread/All/Resolved)
- [ ] Test school grade validation
- [ ] Test student profile tabs (Overview/Behavior/Exits)

---

## Known Limitations

1. **Notification Delivery:** Currently uses polling (30s). Consider adding Supabase realtime subscription for instant updates.
2. **Grade Range:** Default 1-12 until migration is run. Schools need to update their grade range after migration.
3. **Notification History:** No pagination yet. Shows all notifications. Add pagination if > 100 notifications.

---

## Future Enhancements

### Priority 1
- [ ] Push notifications (browser notifications API)
- [ ] Email notifications for critical alerts
- [ ] SMS notifications for overdue students

### Priority 2
- [ ] Notification preferences (which types to receive)
- [ ] Notification sound/visual alerts
- [ ] Bulk resolve notifications
- [ ] Export notification history

### Priority 3
- [ ] Notification templates (customizable messages)
- [ ] Notification scheduling (send at specific times)
- [ ] Notification analytics (response times, resolution rates)

---

## Related Files

**Components:**
- `src/app/dashboard/student-affairs/student-affairs-client.tsx`
- `src/features/student-affairs/components/notifications-list.tsx`
- `src/features/student-affairs/components/student-profile-view.tsx`

**Migrations:**
- `migrations/add_student_affairs_notifications.sql`
- `migrations/add_school_grade_config.sql`

**Queries:**
- `src/lib/api/server/queries/school-config.ts`

**Documentation:**
- `docs/STUDENT_AFFAIRS_COMPLETE.md`
- `docs/STUDENT_AFFAIRS_IMPLEMENTATION.md` (this file)

---

**Status:** Ready for Migration ✅  
**Next Steps:** Run migrations → Regenerate types → Uncomment queries → Test
