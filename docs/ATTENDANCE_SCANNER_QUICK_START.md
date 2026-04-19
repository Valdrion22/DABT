# Attendance Scanner - Quick Start Guide

## 🚀 Getting Started

### Access the Scanner

Navigate to the attendance scanner from anywhere in the app:

```typescript
// Direct URL
router.push('/dashboard/attendance/scanner?class=10&section=A&session=123');

// From schedule
<Link href={`/dashboard/attendance/scanner?class=${grade}&section=${section}`}>
  Take Attendance
</Link>
```

### URL Parameters

| Parameter | Required | Description | Example |
|-----------|----------|-------------|---------|
| `class` | Yes | Grade level | `10` |
| `section` | Yes | Section identifier | `A` |
| `session` | No | Session ID for tracking | `session-123` |

## 🎯 Basic Usage

### 1. Open Scanner
```typescript
// From any component
import { useRouter } from 'next/navigation';

const router = useRouter();
router.push('/dashboard/attendance/scanner?class=10&section=A');
```

### 2. Scan Students
- Point camera at student QR code
- Scanner automatically detects and marks present
- Visual feedback shows successful scan
- Counter updates in real-time

### 3. Switch Modes
- **Long-press** the mode button (500ms)
- Select Single or Multi mode
- Click outside to collapse

### 4. View Student List
- Click "Student List" button
- See all students with present/absent status
- Search or filter as needed

### 5. Mark Absent as Present
- Open student list
- Click on absent student card
- Click "Scan QR to Mark Present"
- Scan student's QR code

### 6. Complete Attendance
- Click "Done" button
- Attendance is saved
- Returns to dashboard

## 💻 Component Usage

### Import Components

```typescript
import { AttendanceScannerClient } from '@/app/dashboard/attendance/scanner/scanner-client';
import { 
  AttendanceModeSwitcher,
  AttendanceDoneButton,
  AttendanceStudentList 
} from '@/features/attendance/components';
```

### Use Mode Switcher

```typescript
<AttendanceModeSwitcher
  currentMode={scanType}
  onModeChange={setScanType}
  locale="en"
/>
```

### Use Done Button

```typescript
<AttendanceDoneButton
  presentCount={28}
  totalCount={30}
  onDone={handleDone}
  locale="en"
/>
```

### Use Student List

```typescript
<AttendanceStudentList
  students={students}
  presentCount={28}
  absentCount={2}
  isOpen={showList}
  onClose={() => setShowList(false)}
  onMarkPresent={handleMarkPresent}
  locale="en"
/>
```

## 🎨 Customization

### Change Colors

Edit the component files to customize colors:

```typescript
// Mode Switcher
className="bg-purple-500" // Change to your color

// Done Button
className="bg-emerald-500" // Change to your color

// Student List
className="bg-white dark:bg-zinc-900" // Change theme
```

### Adjust Animations

Modify Framer Motion props:

```typescript
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.3 }} // Adjust timing
>
```

### Change Long-Press Duration

```typescript
// In attendance-mode-switcher.tsx
const timer = setTimeout(() => {
  setIsExpanded(true);
}, 500); // Change from 500ms to your preference
```

## 🔧 API Integration

### Fetch Students

```typescript
// In scanner-client.tsx
useEffect(() => {
  async function fetchStudents() {
    const response = await fetch(
      `/api/attendance/students?class=${classGrade}&section=${classSection}`
    );
    const data = await response.json();
    setStudents(data.students);
  }
  fetchStudents();
}, [classGrade, classSection]);
```

### Save Attendance

```typescript
const handleDone = async () => {
  const response = await fetch('/api/attendance/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      classGrade,
      classSection,
      sessionId,
      students: students.filter(s => s.isPresent).map(s => ({
        id: s.id,
        scannedAt: s.scannedAt
      }))
    })
  });
  
  if (response.ok) {
    router.push('/dashboard/attendance');
  }
};
```

## 🎭 State Management

### Student State

```typescript
interface AttendanceStudent {
  id: string;
  nameEn: string;
  nameAr: string;
  studentId: string;
  isPresent: boolean;
  scannedAt?: Date;
}

const [students, setStudents] = useState<AttendanceStudent[]>([]);
```

### Scanner State

```typescript
const [scanType, setScanType] = useState<'single' | 'multi'>('multi');
const [scannedIds, setScannedIds] = useState<Set<string>>(new Set());
const [showStudentList, setShowStudentList] = useState(false);
```

### Handle Scan

```typescript
const handleScan = useCallback((data: string) => {
  setStudents(prev =>
    prev.map(s =>
      s.id === data 
        ? { ...s, isPresent: true, scannedAt: new Date() } 
        : s
    )
  );
  setScannedIds(prev => new Set(prev).add(data));
}, []);
```

## 🌍 Internationalization

### Add New Language

```typescript
// In component
const labels = {
  en: {
    title: 'Attendance Scanner',
    done: 'Done',
    studentList: 'Student List'
  },
  ar: {
    title: 'مسح الحضور',
    done: 'تم',
    studentList: 'قائمة الطلاب'
  },
  // Add your language
  fr: {
    title: 'Scanner de Présence',
    done: 'Terminé',
    studentList: 'Liste des Étudiants'
  }
};

const label = labels[locale];
```

## 🐛 Debugging

### Enable Console Logs

```typescript
// In scanner-client.tsx
const handleScan = useCallback((data: string) => {
  console.log('Scanned:', data);
  console.log('Current students:', students);
  // ... rest of code
}, [students]);
```

### Check State

```typescript
// Add to component
useEffect(() => {
  console.log('Scanner state:', {
    scanType,
    scannedIds: Array.from(scannedIds),
    presentCount,
    absentCount
  });
}, [scanType, scannedIds, presentCount, absentCount]);
```

## 📱 Mobile Testing

### Test on Device

1. Ensure HTTPS is enabled
2. Grant camera permissions
3. Test in various lighting conditions
4. Test long-press on touch devices
5. Test swipe gestures on student list

### Responsive Breakpoints

```typescript
// Mobile: < 640px
// Tablet: 640px - 1024px
// Desktop: > 1024px

// Adjust layout
<div className="p-4 md:p-6 lg:p-8">
```

## ⚡ Performance Tips

### Optimize Re-renders

```typescript
// Use memo for expensive components
const StudentCard = memo(({ student }) => {
  // Component code
});

// Use callback for handlers
const handleScan = useCallback((data: string) => {
  // Handler code
}, [dependencies]);
```

### Lazy Load Components

```typescript
import dynamic from 'next/dynamic';

const StudentList = dynamic(
  () => import('@/features/attendance/components/attendance-student-list'),
  { ssr: false }
);
```

## 🔒 Security

### Validate QR Codes

```typescript
const handleScan = useCallback((data: string) => {
  // Validate format
  if (!data.match(/^student-\d+$/)) {
    console.error('Invalid QR code format');
    return;
  }
  
  // Check if student exists
  const student = students.find(s => s.id === data);
  if (!student) {
    console.error('Student not found');
    return;
  }
  
  // Mark present
  // ...
}, [students]);
```

## 📚 Additional Resources

- [Premium Documentation](./ATTENDANCE_SCANNER_PREMIUM.md)
- [UI Guide](./ATTENDANCE_SCANNER_UI_GUIDE.md)
- [Implementation Summary](./ATTENDANCE_SCANNER_IMPLEMENTATION.md)
- [Scanner Component Docs](../src/features/scanner/README.md)

## 🆘 Common Issues

### Camera Not Working
- Check HTTPS is enabled
- Verify camera permissions
- Test in different browsers

### QR Codes Not Scanning
- Ensure good lighting
- Check QR code format
- Verify scanner configuration

### Animations Laggy
- Reduce animation complexity
- Check device performance
- Disable animations on low-end devices

### Student List Not Opening
- Check state management
- Verify event handlers
- Check for console errors

## 💡 Pro Tips

1. **Use Multi Mode** for quick scanning of entire class
2. **Use Single Mode** for late arrivals or corrections
3. **Long-press mode button** for quick mode switching
4. **Search in student list** for quick lookups
5. **Filter by absent** to see who's missing
6. **Scan from student list** to mark specific students

---

**Happy Scanning! 🎉**

For more help, check the full documentation or contact support.
