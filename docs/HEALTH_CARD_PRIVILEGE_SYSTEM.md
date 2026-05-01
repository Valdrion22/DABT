# Health Card Privilege System

**Status:** Implemented  
**Date:** 2026-04-30

Complete implementation of health card privilege system with early dismissal, assembly queue priority, last period bathroom access, and exit duration overrides.

---

## Overview

Health cards now support advanced privileges beyond basic medical conditions:

1. **Early Dismissal** - Leave before regular dismissal time
2. **Assembly Queue Priority** - Sit in specific queue row (first/second/third)
3. **Last Period Bathroom** - Access bathroom during last period
4. **Exit Duration Overrides** - Raise default durations with security floors

---

## Database Changes

### New Columns in `health_cards`

```sql
-- Early dismissal
early_dismissal_enabled boolean DEFAULT false
early_dismissal_minutes_before integer DEFAULT 0

-- Assembly queue
assembly_queue_priority boolean DEFAULT false
assembly_queue_position varchar(20) DEFAULT 'second_row'

-- Last period bathroom
last_period_bathroom_enabled boolean DEFAULT false

-- Exit duration overrides
default_exit_duration_override integer  -- Raises minimum (e.g., 5→7 min)
exit_duration_security_floor integer    -- Absolute minimum (cannot reduce below)
```

### Helper Functions

**`check_early_dismissal_eligibility(student_id, current_time)`**
- Returns: `is_eligible`, `early_dismissal_time`, `minutes_before`, `health_card_id`
- Checks if student can leave early

**`get_exit_duration_with_health_card(student_id, destination_id, requested_duration)`**
- Returns: `integer` (final duration in minutes)
- Applies health card overrides + security floor
- Priority: `security_floor > health_card_override > requested > default`

**`get_assembly_queue_priority(student_id)`**
- Returns: `has_priority`, `queue_position`, `health_card_id`
- Gets student's queue position privilege

**`check_last_period_bathroom_access(student_id, current_period_number, school_id)`**
- Returns: `boolean`
- Checks if student can access bathroom during last period

---

## TypeScript Integration

### Library: `src/lib/health-cards/privilege-system.ts`

```typescript
import { 
  checkEarlyDismissalEligibility,
  autoCancelLateIfEarlyDismissal,
  getAssemblyQueuePriority,
  getExitDurationWithHealthCard,
  validateExitDuration,
  checkLastPeriodBathroomAccess,
  getStudentHealthCard,
  updateHealthCardPrivileges,
  getStudentPrivileges
} from '@/lib/health-cards/privilege-system';
```

### Exit Duration Calculator

**Updated:** `src/lib/exits/duration-calculator.ts`

Now checks:
- `default_exit_duration_override` - Raises minimum duration
- `exit_duration_security_floor` - Absolute minimum
- `last_period_bathroom_enabled` - Blocks bathroom exits during last period if not enabled

Example:
```typescript
const result = await calculateExitAllowedDuration({
  studentId: 123,
  schoolId: 'school-uuid',
  destinationId: 'bathroom',
  teacherId: 'teacher-uuid'
});

// result.allowedMinutes = 7 (raised from 5 due to health card)
// result.minimumMinutes = 7 (cannot reduce below)
// result.canTeacherReduce = false
// result.warnings = ['Health card raises default duration to 7 minutes (cannot be reduced)']
```

---

## Feature Details

### 1. Early Dismissal

**Purpose:** Student can leave before regular dismissal time

**Fields:**
- `early_dismissal_enabled` - Enable privilege
- `early_dismissal_minutes_before` - Minutes before dismissal time

**Behavior:**
- Student arrives in queue before gates open
- System checks if arrival time < gates open time
- Auto-cancels any late status recorded for first period
- Marks as `present` with note: "Late status auto-cancelled: Student has early dismissal privilege and arrived before gates opened"

**Example:**
- Student dismissal time: 2:00 PM
- Early dismissal: 15 minutes before = 1:45 PM
- Gates open: 7:00 AM
- Student arrives: 6:55 AM (before gates)
- Result: Late status cancelled, marked present

**Implementation Status:** ✅ Function created, needs attendance scan integration

### 2. Assembly Queue Priority

**Purpose:** Student sits in specific queue row during assembly

**Fields:**
- `assembly_queue_priority` - Enable privilege
- `assembly_queue_position` - Row position: `first_row`, `second_row`, `third_row`

**Behavior:**
- During assembly entry, system checks queue priority
- Student directed to assigned row
- Default: `second_row` if enabled

**Example:**
- Student has diabetes
- Needs quick access to exit if blood sugar drops
- Assigned: `second_row` (close to exit, not blocking front)

**Implementation Status:** ✅ Function created, needs UI integration

### 3. Last Period Bathroom Access

**Purpose:** Student can go to bathroom at end of last period

**Fields:**
- `last_period_bathroom_enabled` - Enable privilege

**Behavior:**
- System checks current period number
- If last period + bathroom destination + privilege enabled → allow
- If last period + bathroom destination + privilege disabled → block

**Example:**
- Last period: Period 7
- Student requests bathroom exit during Period 7
- Without privilege: Blocked
- With privilege: Allowed

**Implementation Status:** ✅ Integrated into duration calculator

### 4. Exit Duration Overrides

**Purpose:** Raise default exit durations with security limits

**Fields:**
- `default_exit_duration_override` - Raises minimum (e.g., bathroom 5→7 min)
- `exit_duration_security_floor` - Absolute minimum (cannot reduce below)

**Behavior:**
- Teacher creates exit request
- System checks health card overrides
- Applies highest of: `security_floor`, `override`, `requested`, `default`
- Teacher cannot reduce below override/floor

**Example:**
- Bathroom default: 5 minutes
- Health card override: 7 minutes
- Security floor: 7 minutes
- Teacher requests: 5 minutes
- Result: 7 minutes (raised to override)
- Teacher tries to reduce to 4 minutes: Blocked (below security floor)

**Implementation Status:** ✅ Integrated into duration calculator

---

## Migration Guide

### 1. Run Migration

```bash
psql -d your_database -f migrations/add_health_card_privilege_system.sql
```

### 2. Update Types

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/lib/supabase/types.ts
```

### 3. Test Functions

```sql
-- Test early dismissal
SELECT * FROM check_early_dismissal_eligibility(123);

-- Test exit duration
SELECT get_exit_duration_with_health_card(123, 'bathroom-uuid', 5);

-- Test assembly queue
SELECT * FROM get_assembly_queue_priority(123);

-- Test last period bathroom
SELECT check_last_period_bathroom_access(123, 7, 'school-uuid');
```

---

## Usage Examples

### Issue Health Card with Privileges

```typescript
// Principal issues health card for diabetic student
const { data: healthCard } = await supabase
  .from('health_cards')
  .insert({
    student_id: 123,
    school_id: 'school-uuid',
    condition_type: 'diabetes',
    condition_details: 'Type 1 diabetes, requires frequent bathroom access',
    
    // Early dismissal
    early_dismissal_enabled: true,
    early_dismissal_minutes_before: 15,
    
    // Assembly queue
    assembly_queue_priority: true,
    assembly_queue_position: 'second_row',
    
    // Last period bathroom
    last_period_bathroom_enabled: true,
    
    // Exit duration overrides
    default_exit_duration_override: 7,  // Bathroom 5→7 min
    exit_duration_security_floor: 7,    // Cannot reduce below 7
    
    // Other fields
    requires_scan_return: false,  // No QR scan required (frequent exits)
    max_exits_per_day: null,      // Unlimited exits
    
    issued_by: 'principal-uuid',
    is_active: true
  })
  .select()
  .single();
```

### Check Privileges Before Exit

```typescript
// Teacher creates exit request
const result = await calculateExitAllowedDuration({
  studentId: 123,
  schoolId: 'school-uuid',
  destinationId: 'bathroom',
  teacherId: 'teacher-uuid'
});

if (!result.canTeacherReduce) {
  console.log('Duration locked by health card:', result.minimumMinutes);
}

// result.allowedMinutes = 7 (raised from 5)
// result.warnings = ['Health card raises default duration to 7 minutes (cannot be reduced)']
```

### Auto-Cancel Late on Arrival

```typescript
// Student scans QR at 6:55 AM (before gates open at 7:00 AM)
const result = await autoCancelLateIfEarlyDismissal(
  studentId: 123,
  arrivalTime: new Date('2026-04-30T06:55:00'),
  schoolId: 'school-uuid'
);

if (result.cancelled) {
  console.log('Late status cancelled:', result.reason);
  // "Early dismissal privilege + arrived before gates opened"
}
```

---

## UI Integration (TODO)

### Principal Dashboard - Health Card Management

**Location:** `/dashboard/principal/health-cards`

**Features:**
- [ ] Issue new health card with privilege checkboxes
- [ ] Edit existing health card privileges
- [ ] View active health cards with privilege badges
- [ ] Bulk issue health cards for common conditions

**UI Mockup:**
```
┌─────────────────────────────────────────┐
│ Issue Health Card                       │
├─────────────────────────────────────────┤
│ Student: Ahmed Mohammed (Grade 10-A)    │
│ Condition: Diabetes                     │
│                                         │
│ ☑ Early Dismissal                       │
│   └─ Minutes before: [15] min           │
│                                         │
│ ☑ Assembly Queue Priority               │
│   └─ Position: ○ First  ● Second  ○ Third│
│                                         │
│ ☑ Last Period Bathroom Access           │
│                                         │
│ Exit Duration Overrides:                │
│   Default override: [7] min             │
│   Security floor: [7] min               │
│                                         │
│ [ Cancel ]  [ Issue Card ]              │
└─────────────────────────────────────────┘
```

### Teacher Dashboard - Exit Request

**Location:** `/dashboard/exits/create`

**Features:**
- [ ] Show health card badge if student has privileges
- [ ] Display minimum duration (locked if health card override)
- [ ] Show warning if duration cannot be reduced
- [ ] Display privilege icons (early dismissal, queue priority, etc.)

**UI Mockup:**
```
┌─────────────────────────────────────────┐
│ Create Exit Request                     │
├─────────────────────────────────────────┤
│ Student: Ahmed Mohammed                 │
│ 🏥 Health Card Active                   │
│                                         │
│ Destination: Bathroom                   │
│ Duration: [7] min 🔒                    │
│                                         │
│ ⚠️ Health card requires minimum 7 min   │
│    (cannot be reduced)                  │
│                                         │
│ [ Cancel ]  [ Create Exit ]             │
└─────────────────────────────────────────┘
```

### Attendance Scanner - Early Dismissal

**Location:** `/dashboard/scanner?mode=attendance`

**Features:**
- [ ] Show early dismissal badge on student card
- [ ] Auto-cancel late if arrived before gates
- [ ] Display notification: "Late status cancelled (early dismissal privilege)"

---

## Testing Checklist

### Early Dismissal
- [ ] Student with privilege arrives before gates → late cancelled
- [ ] Student with privilege arrives after gates → marked late (no cancel)
- [ ] Student without privilege arrives before gates → marked late (no cancel)

### Assembly Queue
- [ ] Student with priority → assigned to correct row
- [ ] Student without priority → default queue behavior

### Last Period Bathroom
- [ ] Student with privilege + last period + bathroom → allowed
- [ ] Student with privilege + not last period + bathroom → allowed
- [ ] Student without privilege + last period + bathroom → blocked
- [ ] Student without privilege + not last period + bathroom → allowed

### Exit Duration Overrides
- [ ] Health card override > default → uses override
- [ ] Security floor > requested → uses floor
- [ ] Teacher tries to reduce below floor → blocked
- [ ] No health card → uses default duration

---

## Security Considerations

1. **RLS Policies:** Health cards filtered by `school_id`
2. **Principal Only:** Only principals can issue/edit health cards
3. **Audit Trail:** All health card changes logged
4. **Expiration:** Health cards can expire (check `expires_at`)
5. **Active Status:** Only active health cards apply (`is_active = true`)

---

## Performance

- Indexes created on privilege fields for fast lookups
- Functions use `STABLE` for query optimization
- Health card checks cached during exit creation
- No N+1 queries (single health card fetch per student)

---

## Future Enhancements

1. **Health Card Templates** - Pre-configured privilege sets for common conditions
2. **Temporary Privileges** - Time-limited privileges (e.g., post-surgery)
3. **Privilege History** - Track when privileges were granted/revoked
4. **Parent Notifications** - Alert parents when privilege used
5. **Analytics** - Track privilege usage patterns

---

## Related Documentation

- `docs/EXIT_SYSTEM_COMPLETE.md` - Exit system overview
- `docs/HEALTH_CARD_SYSTEM.md` - Health card basics
- `migrations/add_health_card_privilege_system.sql` - Database migration
- `src/lib/health-cards/privilege-system.ts` - TypeScript library
- `src/lib/exits/duration-calculator.ts` - Exit duration logic

---

**Last Updated:** 2026-04-30  
**Status:** ✅ Backend Complete | ⏳ UI Pending
