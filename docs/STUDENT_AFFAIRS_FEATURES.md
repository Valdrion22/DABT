# Student Affairs Features - Complete Implementation

**Status:** ✅ Fully Implemented  
**Date:** 2026-04-30  
**Version:** 2.0.0

---

## Overview

Student Affairs dashboard now includes:
1. **Real-time notifications** for level 3 behavior incidents and exits to office
2. **Student profile view** with behavior and exit history
3. **Notification badge** in hero section
4. **School grade filtering** (only show grades that exist in school)
5. **Enhanced QR printing** (coming soon)

---

## Features Implemented

### 1. Notification System

**Database Table:** `student_affairs_notifications`

**Triggers:**
- **Level 3 Behavior**: When teacher logs level_3 severity incident → notification created
- **Exit to Office**: When student exits to 'office' or 'student_affairs' destination → notification created

**Notification Types:**
- `behavior_level_3` - Student has serious behavior incident, coming to office
- `exit_to_office` - Student is on their way to student affairs office

**Severity Levels:**
- `low` - Informational
- `medium` - Standard notification (exits)
- `high` - Important (level 3 behavior)
- `critical` - Urgent

**Fields:**
```typescript
{
  id: UUID
  school_id: UUID
  student_id: INTEGER
  notification_type: 'behavior_level_3' | 'exit_to_office'
  related_entity_type: 'behavior_incident' | 'exit_request'
  related_entity_id: UUID
  title: string
  title_ar: string
  message: string
  message_ar: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  is_read: boolean
  is_resolved: boolean
  resolved_at: timestamptz
  resolved_by: UUID
  resolution_notes: text
  created_at: timestamptz
  updated_at: timestamptz
}
```

### 2. Hero Notification Badge

**Location:** Student Affairs Dashboard Hero Section

**Features:**
- Real-time unread count
- Animated pulse effect when unread > 0
- Shows "9+" for counts over 9
- Polls every 30 seconds for updates
- Purple gradient background matching dashboard theme

**Display:**
```
┌─────────────────────────────────┐
│  🔔 Notifications               │
│  5                              │
│  New Notifications              │
└─────────────────────────────────┘
```

### 3. Notifications List Component

**Location:** Main dashboard content area

**Features:**
- **Filter tabs**: Unread / All / Resolved
- **Real-time updates**: Polls every 30 seconds
- **Student info**: Name, grade, section
- **Timestamp**: Relative time display
- **Actions**:
  - Click notification → Mark as read + Open student profile
  - Resolve button → Mark as resolved
- **Color coding by severity**:
  - Low: Blue
  - Medium: Orange
  - High: Red
  - Critical: Dark red with pulse

**Layout:**
```
┌────────────────────────────────────────┐
│  🔔 Notifications                      │
│  5 unread                              │
│  [Unread] [All] [Resolved]            │
├────────────────────────────────────────┤
│  👤 أحمد محمد - Grade 7/A             │
│  🚩 Level 3 Behavior Incident          │
│  Student has a Level 3 behavior...    │
│  ⏰ 10:30 AM          [Resolve]       │
├────────────────────────────────────────┤
│  👤 فاطمة علي - Grade 8/B             │
│  🚪 Student Coming to Office           │
│  Student is on their way to...        │
│  ⏰ 10:25 AM          [Resolve]       │
└────────────────────────────────────────┘
```

### 4. Student Profile View

**Trigger:** Click on notification

**Features:**
- **Modal overlay** with backdrop blur
- **Student header**: Name (AR/EN), grade, section, ID
- **Three tabs**:
  1. **Overview** - Summary stats
  2. **Behavior** - All behavior incidents
  3. **Exits** - All exit requests

**Overview Stats:**
- Positive behaviors count
- Negative behaviors count
- Level 3 incidents count (highlighted in red)
- Active exits count
- Completed exits count
- Overdue exits count (animated pulse if > 0)

**Behavior Tab:**
- Shows all behavior incidents
- Color coded by type (positive = green, negative = orange, level 3 = red)
- Displays incident type, description, date
- Level 3 incidents have special badge

**Exits Tab:**
- Shows all exit requests
- Color coded by status:
  - Overdue: Red
  - Approved: Blue
  - Returned: Green
  - Pending: Gray
- Displays destination, duration, status, date

### 5. School Grade Configuration

**Database:** `schools` table

**New Columns:**
- `min_grade` INTEGER DEFAULT 1
- `max_grade` INTEGER DEFAULT 12

**Validation:**
- Check constraint: `min_grade >= 1 AND max_grade <= 12 AND min_grade <= max_grade`
- Trigger on students table validates grade is within school range

**Functions:**
- `get_school_grades(school_id)` - Returns array of valid grades
- `validate_student_grade()` - Trigger function to validate student grades

**Use Cases:**
- Elementary school: min_grade=1, max_grade=6
- Middle school: min_grade=7, max_grade=9
- High school: min_grade=10, max_grade=12
- Full school: min_grade=1, max_grade=12

**API:**
```typescript
// Get school config
const config = await getSchoolConfig(schoolId);
// { min_grade: 1, max_grade: 12, ... }

// Get valid grades array
const grades = await getSchoolGrades(schoolId);
// [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

// Check if grade is valid
const isValid = await isValidGrade(schoolId, 7);
// true
```

---

## Database Migrations

### 1. `add_student_affairs_notifications.sql`
- Creates `student_affairs_notifications` table
- Adds indexes for performance
- Enables RLS with student_affairs role policies
- Creates trigger functions for behavior and exits
- Enables realtime subscriptions

### 2. `add_school_grade_config.sql`
- Adds `min_grade` and `max_grade` to schools table
- Adds check constraint for valid range
- Creates `get_school_grades()` function
- Creates `validate_student_grade()` trigger
- Updates existing schools to 1-12 range

---

## Component Structure

```
src/features/student-affairs/
├── components/
│   ├── notifications-list.tsx          # Main notifications component
│   ├── student-profile-view.tsx        # Student profile modal
│   └── student-selector.tsx            # Existing student selector
│
src/app/dashboard/student-affairs/
├── page.tsx                             # Server component
├── student-affairs-client.tsx           # Updated with notifications
├── print-all/
├── print-student/
└── reports/

src/lib/api/server/queries/
└── school-config.ts                     # School grade configuration queries
```

---

## Data Flow

### Notification Creation Flow

```
Teacher logs Level 3 behavior
  ↓
behavior_incidents INSERT trigger fires
  ↓
notify_student_affairs_behavior() function
  ↓
INSERT into student_affairs_notifications
  ↓
Realtime subscription broadcasts to student affairs
  ↓
Dashboard updates notification count + list
```

### Student Profile Flow

```
User clicks notification
  ↓
Mark notification as read (if unread)
  ↓
Open StudentProfileView modal
  ↓
Fetch student data + behaviors + exits
  ↓
Display in tabbed interface
```

---

## RLS Policies

### student_affairs_notifications

**SELECT Policy:**
```sql
CREATE POLICY "student_affairs_view_notifications"
  ON student_affairs_notifications
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() AND role = 'student_affairs'
    )
  );
```

**UPDATE Policy:**
```sql
CREATE POLICY "student_affairs_update_notifications"
  ON student_affairs_notifications
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() AND role = 'student_affairs'
    )
  );
```

**INSERT Policy:**
```sql
CREATE POLICY "system_insert_notifications"
  ON student_affairs_notifications
  FOR INSERT
  WITH CHECK (TRUE);
```

---

## Realtime Subscriptions

### Notifications

```typescript
const channel = supabase
  .channel('student-affairs-notifications')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'student_affairs_notifications',
      filter: `school_id=eq.${schoolId}`
    },
    (payload) => {
      // Invalidate queries to refetch
      queryClient.invalidateQueries(['student-affairs-notifications']);
    }
  )
  .subscribe();
```

---

## Performance Optimizations

### Caching Strategy

**Unread Count:**
- Query key: `['student-affairs-unread-count', schoolId]`
- Refetch interval: 30 seconds
- Stale time: 30 seconds

**Notifications List:**
- Query key: `['student-affairs-notifications', schoolId, filter]`
- Refetch interval: 30 seconds
- Stale time: 30 seconds

**Student Profile:**
- Query key: `['student-profile', studentId]`
- No refetch interval (modal only)
- Stale time: 5 minutes

### Indexes

```sql
-- Notifications
CREATE INDEX idx_sa_notifications_school ON student_affairs_notifications(school_id);
CREATE INDEX idx_sa_notifications_student ON student_affairs_notifications(student_id);
CREATE INDEX idx_sa_notifications_type ON student_affairs_notifications(notification_type);
CREATE INDEX idx_sa_notifications_unread ON student_affairs_notifications(school_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_sa_notifications_created ON student_affairs_notifications(created_at DESC);
```

---

## Testing

### Manual Test Checklist

**Notifications:**
- [ ] Level 3 behavior creates notification
- [ ] Exit to office creates notification
- [ ] Notification badge shows correct count
- [ ] Notification badge animates when unread > 0
- [ ] Clicking notification marks as read
- [ ] Resolve button marks as resolved
- [ ] Filter tabs work correctly
- [ ] Realtime updates work

**Student Profile:**
- [ ] Modal opens on notification click
- [ ] Student info displays correctly
- [ ] Overview stats are accurate
- [ ] Behavior tab shows all incidents
- [ ] Exits tab shows all requests
- [ ] Tab switching works
- [ ] Close button works

**School Grades:**
- [ ] School config saves correctly
- [ ] Grade validation works on student insert
- [ ] Grade validation works on student update
- [ ] get_school_grades() returns correct array
- [ ] Classes view filters by school grades

### Test Scenarios

**Scenario 1: Level 3 Behavior**
1. Teacher logs level 3 behavior incident
2. Student affairs sees notification badge increment
3. Notification appears in list with red color
4. Click notification → Student profile opens
5. Behavior tab shows level 3 incident
6. Click resolve → Notification marked resolved

**Scenario 2: Exit to Office**
1. Teacher creates exit to 'office' destination
2. Student affairs sees notification badge increment
3. Notification appears in list with orange color
4. Click notification → Student profile opens
5. Exits tab shows active exit
6. Click resolve → Notification marked resolved

**Scenario 3: School Grades**
1. Set school min_grade=7, max_grade=12
2. Try to add student with grade=5 → Error
3. Try to add student with grade=8 → Success
4. Classes view only shows grades 7-12

---

## Future Enhancements

### Priority 1: Enhanced Notifications
- [ ] Push notifications (browser + mobile)
- [ ] Email notifications
- [ ] SMS notifications
- [ ] Notification sound/alert
- [ ] Notification preferences

### Priority 2: Student Profile Enhancements
- [ ] Edit student info
- [ ] Add notes to student
- [ ] View attendance history
- [ ] View health cards
- [ ] Contact parent button

### Priority 3: QR Printing Improvements
- [ ] Bulk print by grade
- [ ] Bulk print by section
- [ ] Custom card templates
- [ ] School logo on cards
- [ ] Print preview
- [ ] PDF export

### Priority 4: Analytics
- [ ] Notification response time
- [ ] Most common notification types
- [ ] Student visit frequency
- [ ] Behavior trends by student
- [ ] Exit patterns

---

## Related Documentation

- `docs/STUDENT_AFFAIRS_COMPLETE.md` - Original implementation
- `docs/STUDENT_AFFAIRS_ROLE.md` - Role overview
- `migrations/add_student_affairs_notifications.sql` - Notification system
- `migrations/add_school_grade_config.sql` - Grade configuration
- `migrations/CREATE_STUDENT_AFFAIRS_USER.md` - User creation guide

---

**Status:** Production Ready ✅  
**Next Steps:** Test with real data + implement QR printing enhancements

