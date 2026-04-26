# Exit Return Tracking System

Complete system for tracking student returns from exits with QR scanning, manual buttons, health cards, and overdue notifications.

## Features

### 1. Return Verification Methods

**QR Scan (Preferred)**
- Student scans QR code on return
- Most accurate method
- Automatic verification

**Manual Button**
- Teacher clicks "Returned" button
- 30% random check triggers QR requirement
- Prevents lazy tracking

**Health Card Override**
- Students with medical conditions can have custom rules
- Some students may not require scan (e.g., frequent bathroom visits for diabetes)

### 2. Health Cards

Special permissions for students with medical conditions:

```sql
-- Example: Diabetes student
INSERT INTO health_cards (
  student_id,
  school_id,
  condition_type,
  allow_early_dismissal,
  allow_assembly_entry,
  allow_recess_entry,
  extra_time_minutes,
  min_exit_duration_minutes,
  requires_scan_return
) VALUES (
  123,
  'school-uuid',
  'diabetes',
  true,  -- Can enter during assembly
  true,  -- Can enter during assembly
  true,  -- Can enter during recess
  10,    -- Extra 10 minutes allowed
  10,    -- Minimum 10 min exit (cannot be shortened)
  false  -- No scan required (frequent exits)
);
```

**Supported Conditions:**
- `diabetes` - Special passes for assembly, early dismissal, recess
- `stomach_issues` - Extra time allowance
- `asthma` - Quick access permissions
- `other` - Custom conditions

### 3. Overdue Notifications

Automatic escalation system:

| Time Overdue | Level | Color | Action |
|--------------|-------|-------|--------|
| 0-5 min | None | Green | Normal |
| 5-10 min | Yellow | Yellow | Warning notification |
| 10-15 min | Orange | Orange | Urgent notification |
| 15+ min | Red | Red | Critical alert |

**Cron Job:**
- Runs every 5 minutes via Vercel Cron
- Checks all approved exits past expected return time
- Updates status to `overdue`
- Sends notifications to teacher

### 4. Database Schema

**New Columns in `exit_requests`:**
```sql
return_verified_by uuid              -- Who verified the return
return_verification_method varchar   -- 'qr_scan', 'manual_button', 'auto'
requires_scan_return boolean         -- Must scan QR? (default true)
overdue_notification_sent_at timestamp
overdue_level varchar                -- 'none', 'yellow', 'orange', 'red'
```

**New Table `health_cards`:**
```sql
CREATE TABLE health_cards (
  id uuid PRIMARY KEY,
  student_id integer REFERENCES students(id),
  school_id uuid REFERENCES schools(id),
  condition_type varchar(50),
  allow_early_dismissal boolean,
  allow_assembly_entry boolean,
  allow_recess_entry boolean,
  extra_time_minutes integer,
  min_exit_duration_minutes integer,
  max_exits_per_day integer,
  requires_scan_return boolean,
  issued_by uuid REFERENCES users(id),
  expires_at timestamp,
  is_active boolean
);
```

## Usage

### For Teachers

**When Student Exits:**
1. Create exit request (existing flow)
2. System checks health card
3. Sets `requires_scan_return` based on health card
4. Sets minimum duration if health card specifies

**When Student Returns:**

**Option 1: Manual Button**
```tsx
<ReturnButton exitId={exit.id} studentName="أحمد" />
```
- Click "Returned" button
- 30% chance → must scan QR instead
- If no random check → marks returned immediately

**Option 2: QR Scan**
- Click "Scan" button
- Opens scanner in `exit_return` mode
- Scan student QR code
- Marks returned automatically

### For Developers

**Mark Return via API:**
```typescript
import { markExitReturned } from '@/lib/api/server/mutations/exits';

// Manual button
const result = await markExitReturned(exitId, 'manual_button');

// QR scan
const result = await markExitReturned(exitId, 'qr_scan');

// Check result
if (result.error === 'SCAN_REQUIRED') {
  // Random check triggered - redirect to scanner
}
```

**Mark Return via QR Data:**
```typescript
import { markExitReturnedByQR } from '@/lib/api/server/mutations/exits';

const result = await markExitReturnedByQR('STUDENT:123');
```

**Scanner Integration:**
```typescript
// Redirect to scanner with exit_return mode
window.location.href = '/dashboard/scanner?mode=exit_return';

// Scanner will call API on successful scan
POST /api/scanner/exit-return
{
  "qrData": "STUDENT:123"
}
```

## Setup

### 1. Run Migration

```bash
# Apply migration
psql -d your_database -f migrations/add_exit_return_tracking.sql
```

### 2. Configure Cron Secret (Optional)

```bash
# .env.local
CRON_SECRET=your-secret-key-here
```

### 3. Deploy to Vercel

Vercel Cron will automatically run every 5 minutes based on `vercel.json` config.

### 4. Test Locally

```bash
# Manually trigger cron job
curl http://localhost:3000/api/cron/check-overdue-exits
```

## Components

### ReturnButton
Location: `src/features/exits/components/return-button.tsx`

Props:
- `exitId: string` - Exit request ID
- `studentName: string` - Student name for display
- `requiresScan?: boolean` - Override scan requirement

### Scanner Mode
Location: `src/features/scanner/lib/mode-config.ts`

New mode: `exit_return`
- Accent color: Emerald Green
- Single scan mode
- Calls `/api/scanner/exit-return` on scan

## API Routes

### POST /api/scanner/exit-return
Mark student return via QR scan

**Request:**
```json
{
  "qrData": "STUDENT:123"
}
```

**Response:**
```json
{
  "success": true,
  "actualDurationMinutes": 12
}
```

### GET /api/cron/check-overdue-exits
Check for overdue exits (called by Vercel Cron)

**Headers:**
```
Authorization: Bearer YOUR_CRON_SECRET
```

**Response:**
```json
{
  "success": true,
  "count": 3,
  "notifications": [
    {
      "exitId": "uuid",
      "studentName": "أحمد محمد",
      "minutesOverdue": 12,
      "overdueLevel": "orange",
      "teacherId": "teacher-uuid"
    }
  ]
}
```

## Future Enhancements

1. **Push Notifications** - Real-time alerts to teacher mobile app
2. **Parent Notifications** - SMS/email to parents for overdue exits
3. **Analytics Dashboard** - Track return times, frequent late returns
4. **Geofencing** - Auto-mark return when student enters school zone
5. **Health Card Management UI** - Principal interface to issue/manage health cards

## Security

- RLS policies enforce school isolation
- Only teachers from same school can mark returns
- Health cards require principal/admin role to create
- Cron endpoint protected by secret token
- Random QR checks prevent abuse of manual button

## Testing

```typescript
// Test manual return
const result = await markExitReturned('exit-uuid', 'manual_button');

// Test QR return
const result = await markExitReturnedByQR('STUDENT:123');

// Test overdue check
const result = await checkOverdueExits();
```
