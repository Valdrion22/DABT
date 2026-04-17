# Scanner Mode System Documentation

**Date:** April 17, 2026  
**Feature:** Multi-Mode QR Scanner

---

## Overview

The scanner system at `/dashboard/scanner` now supports multiple modes through URL parameters. This allows different features (attendance, behavior, exits) to use the same scanner with customized behavior.

---

## How It Works

### URL Structure

```
/dashboard/scanner?mode={mode_name}
```

### Available Modes

| Mode | URL | Purpose | Return Path |
|------|-----|---------|-------------|
| **attendance** | `/dashboard/scanner?mode=attendance` | Scan students for attendance | `/dashboard/attendance` |
| **behavior** | `/dashboard/scanner?mode=behavior` | Scan student for behavior record | `/dashboard/behavior` |
| **exit** | `/dashboard/scanner?mode=exit` | Scan exit permits | `/dashboard/exits` |
| **general** | `/dashboard/scanner` (no mode) | General QR scanning | `/dashboard` |

---

## Mode Configuration

Each mode has its own configuration:

```typescript
{
  title: string;           // English title
  titleAr: string;         // Arabic title
  description: string;     // English description
  descriptionAr: string;   // Arabic description
  icon: LucideIcon;        // Icon component
  color: string;           // Tailwind gradient classes
  shadowColor: string;     // Shadow color classes
  returnPath: string;      // Where to return after completion
}
```

### Example: Attendance Mode

```typescript
{
  title: 'Attendance Scanner',
  titleAr: 'ماسح الحضور',
  description: 'Scan student QR codes to mark attendance',
  descriptionAr: 'امسح رموز QR للطلاب لتسجيل الحضور',
  icon: UserCheck,
  color: 'from-green-600 to-green-500',
  shadowColor: 'shadow-green-500/30',
  returnPath: '/dashboard/attendance'
}
```

---

## Usage Examples

### 1. Attendance Page Integration

The attendance page redirects to scanner with attendance mode:

```typescript
// In attendance-client.tsx
const startAttendanceScanning = () => {
  router.push('/dashboard/scanner?mode=attendance');
};

<Button onClick={startAttendanceScanning}>
  Start Scanning
</Button>
```

### 2. Behavior Page Integration

```typescript
// In behavior page
const scanStudent = () => {
  router.push('/dashboard/scanner?mode=behavior');
};
```

### 3. Exit Permit Integration

```typescript
// In exits page
const scanExitPermit = () => {
  router.push('/dashboard/scanner?mode=exit');
};
```

---

## Scanner Behavior by Mode

### Attendance Mode
- **Scan Type:** Multi-scan (continuous)
- **Purpose:** Scan multiple students for attendance
- **Data Saved:** Attendance records to Supabase
- **Return:** Back to attendance page with summary

### Behavior Mode
- **Scan Type:** Single-scan
- **Purpose:** Scan one student to record behavior
- **Data Saved:** Navigate to behavior form with student ID
- **Return:** Back to behavior page or form

### Exit Mode
- **Scan Type:** Single-scan
- **Purpose:** Verify and process exit permit
- **Data Saved:** Exit permit validation
- **Return:** Back to exits page

### General Mode
- **Scan Type:** Multi-scan
- **Purpose:** General QR code scanning
- **Data Saved:** None (demo mode)
- **Return:** Back to dashboard

---

## Implementation Details

### Scanner Page (`src/app/dashboard/scanner/page.tsx`)

```typescript
'use client';

import { useSearchParams } from 'next/navigation';

export default function ScannerPage() {
  const searchParams = useSearchParams();
  const scanMode = searchParams.get('mode') || 'general';
  
  const modeConfig = getModeConfig(scanMode);
  
  // Use modeConfig for:
  // - Title and description
  // - Icon and colors
  // - Return path
  // - Data handling
}
```

### Attendance Page (`src/app/dashboard/attendance/attendance-client.tsx`)

```typescript
'use client';

import { useRouter } from 'next/navigation';

export function AttendancePageClient() {
  const router = useRouter();
  
  const startAttendanceScanning = () => {
    router.push('/dashboard/scanner?mode=attendance');
  };
  
  return (
    <Button onClick={startAttendanceScanning}>
      Start Scanning
    </Button>
  );
}
```

---

## Visual Differences by Mode

### Attendance Mode (Green)
- 🟢 Green gradient background
- ✅ UserCheck icon
- Multi-scan enabled by default
- Shows progress: "X / Y scanned"

### Behavior Mode (Blue)
- 🔵 Blue gradient background
- 📋 ClipboardCheck icon
- Single-scan mode
- Redirects to behavior form after scan

### Exit Mode (Orange)
- 🟠 Orange gradient background
- 🚪 QrCode icon
- Single-scan mode
- Validates exit permit

### General Mode (Purple)
- 🟣 Purple gradient background
- 📱 QrCode icon
- Multi-scan mode
- Demo/testing purposes

---

## Data Flow

### Attendance Flow

```
1. User clicks "Start Scanning" on /dashboard/attendance
2. Redirects to /dashboard/scanner?mode=attendance
3. Scanner opens in multi-scan mode with green theme
4. User scans multiple student QR codes
5. Each scan adds to scannedStudents set
6. User clicks "Complete" button
7. Data saved to Supabase attendance table
8. Redirects back to /dashboard/attendance
9. Shows summary of attendance taken
```

### Behavior Flow

```
1. User clicks "Scan Student" on /dashboard/behavior
2. Redirects to /dashboard/scanner?mode=behavior
3. Scanner opens in single-scan mode with blue theme
4. User scans one student QR code
5. Extracts student ID from QR data
6. Redirects to /dashboard/behavior/new?studentId={id}
7. Behavior form pre-filled with student info
```

---

## Adding New Modes

To add a new scanner mode:

### 1. Add Mode Configuration

Edit `src/app/dashboard/scanner/page.tsx`:

```typescript
case 'your-mode':
  return {
    title: 'Your Mode Scanner',
    titleAr: 'ماسح الوضع الخاص بك',
    description: 'Description',
    descriptionAr: 'الوصف',
    icon: YourIcon,
    color: 'from-color-600 to-color-500',
    shadowColor: 'shadow-color-500/30',
    returnPath: '/dashboard/your-page'
  };
```

### 2. Add Data Handling

In the `onComplete` callback:

```typescript
onComplete: () => {
  if (scanMode === 'your-mode') {
    // Handle your mode's data
    console.log('Processing your mode data...');
    // Save to Supabase or navigate
  }
  router.push(modeConfig.returnPath);
}
```

### 3. Create Integration Button

In your feature page:

```typescript
const startYourModeScanning = () => {
  router.push('/dashboard/scanner?mode=your-mode');
};

<Button onClick={startYourModeScanning}>
  Start Your Mode
</Button>
```

---

## Testing

### Test Attendance Mode

1. Navigate to `http://192.168.1.113:2035/dashboard/attendance`
2. Click "Start Scanning" button
3. Verify redirect to `/dashboard/scanner?mode=attendance`
4. Check green theme and UserCheck icon
5. Scan test QR codes
6. Verify multi-scan functionality
7. Click "Complete"
8. Verify return to attendance page

### Test Behavior Mode

1. Navigate to `http://192.168.1.113:2035/dashboard/behavior`
2. Click "Scan Student" button
3. Verify redirect to `/dashboard/scanner?mode=behavior`
4. Check blue theme and ClipboardCheck icon
5. Scan one student QR code
6. Verify redirect to behavior form

---

## Troubleshooting

### Mode Not Working

**Problem:** Scanner doesn't recognize mode parameter

**Solution:** Check URL parameter spelling:
```typescript
// Correct
/dashboard/scanner?mode=attendance

// Incorrect
/dashboard/scanner?mode=Attendance  // Case sensitive!
/dashboard/scanner?type=attendance  // Wrong parameter name
```

### Wrong Theme/Icon

**Problem:** Scanner shows wrong colors or icon

**Solution:** Verify mode configuration in `getModeConfig()` function

### Return Path Not Working

**Problem:** Scanner returns to wrong page

**Solution:** Check `returnPath` in mode configuration

---

## Future Enhancements

### Planned Features

1. **Session Management**
   - Save scan sessions to database
   - Resume interrupted sessions
   - Session history

2. **Offline Support**
   - Cache scanned data locally
   - Sync when connection restored
   - Offline indicator

3. **Advanced Modes**
   - `mode=late-arrival` - Track late students
   - `mode=early-dismissal` - Early exit tracking
   - `mode=visitor` - Visitor check-in

4. **Analytics**
   - Scan speed metrics
   - Success/failure rates
   - Most scanned times

---

## Related Files

- **Scanner Page:** `src/app/dashboard/scanner/page.tsx`
- **Attendance Page:** `src/app/dashboard/attendance/page.tsx`
- **Attendance Client:** `src/app/dashboard/attendance/attendance-client.tsx`
- **Scanner Dock:** `src/features/scanner/components/dock/scanner-dock.tsx`
- **Camera Viewport:** `src/features/scanner/components/camera/camera-viewport.tsx`

---

## API Integration

### Saving Attendance Data

```typescript
// In scanner onComplete callback
if (scanMode === 'attendance') {
  const attendanceRecords = Array.from(scannedStudents).map(studentId => ({
    student_id: studentId,
    date: new Date().toISOString(),
    status: 'present',
    scanned_at: new Date().toISOString()
  }));
  
  // Save to Supabase
  const { data, error } = await supabase
    .from('attendance')
    .insert(attendanceRecords);
    
  if (error) {
    console.error('Error saving attendance:', error);
  }
}
```

---

**Last Updated:** April 17, 2026  
**Version:** 1.0.0  
**Status:** ✅ Implemented and Ready
