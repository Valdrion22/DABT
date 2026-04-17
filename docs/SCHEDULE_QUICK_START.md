# Schedule System - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Import the Schedule Service

```typescript
import { getDailySchedule } from '@/lib/schedule';
```

### 2. Fetch Schedule (Server-Side)

```typescript
// In API route or Server Component
const schedule = await getDailySchedule(teacherId);

console.log(schedule);
// {
//   date: Date,
//   dayOfWeek: 5,
//   classes: [...],
//   stats: { total: 5, completed: 2, current: 1, upcoming: 2 }
// }
```

### 3. Use in React Component

```typescript
import { useSchedule } from '@/lib/schedule/hooks/use-schedule';

function MyComponent({ teacherId }: Props) {
  const { schedule, currentClass, nextClass, isLoading } = useSchedule(teacherId);
  
  if (isLoading) return <Loading />;
  
  return (
    <div>
      <h1>Today's Schedule</h1>
      {currentClass && <div>Current: {currentClass.session.subject}</div>}
      {nextClass && <div>Next: {nextClass.session.subject}</div>}
    </div>
  );
}
```

## 📊 Common Use Cases

### Get Current Class

```typescript
import { findCurrentClass } from '@/lib/schedule';

const currentClass = findCurrentClass(schedule.classes);
if (currentClass) {
  console.log(`Now teaching: ${currentClass.session.subject}`);
}
```

### Get Classes Needing Attendance

```typescript
import { getClassesNeedingAttendance } from '@/lib/schedule';

const needsAttendance = getClassesNeedingAttendance(schedule.classes);
console.log(`${needsAttendance.length} classes need attendance`);
```

### Calculate Progress

```typescript
import { calculateProgress, timeToMinutes } from '@/lib/schedule';

const progress = calculateProgress(
  { start: '09:00:00', end: '10:00:00' },
  timeToMinutes('09:30:00'),
  'current'
);
console.log(`Class is ${progress}% complete`);
```

### Format Time

```typescript
import { formatTime, formatCountdown } from '@/lib/schedule';

const time = formatTime('09:30:00'); // "09:30"
const countdown = formatCountdown(45, false); // "Starts in 45 min"
```

## 🔧 Configuration

### Cache TTL

```typescript
// Default: 5 minutes for schedule, 1 minute for attendance
// To change, edit src/lib/schedule/data/cache.ts

export const scheduleCache = new LRUCache({
  ttl: 300000, // 5 minutes
  maxSize: 200,
});
```

### Performance Monitoring

```typescript
import { perfMonitor } from '@/lib/schedule/monitoring/performance';

// Get stats
const stats = perfMonitor.getStats('getDailySchedule');
console.log(stats);

// Clear metrics
perfMonitor.clear();
```

## 🐛 Troubleshooting

### No Classes Showing?

```sql
-- Check if teacher has classes for today
SELECT * FROM class_sessions
WHERE teacher_id = 'your-teacher-uuid'
  AND day_of_week = 5  -- Friday
  AND is_active = true;
```

### Attendance Not Showing?

```sql
-- Check if attendance exists
SELECT * FROM scan_sessions
WHERE teacher_id = 'your-teacher-uuid'
  AND session_date = CURRENT_DATE;
```

### Slow Performance?

```typescript
// Check cache stats
import { scheduleCache } from '@/lib/schedule';
console.log(scheduleCache.getStats());
// { size: 150, maxSize: 200, ttl: 300000 }
```

## 📚 Full Documentation

- **Architecture**: `docs/SCHEDULE_SYSTEM_ARCHITECTURE.md`
- **Integration**: `docs/SCHEDULE_INTEGRATION_GUIDE.md`
- **Complete Guide**: `docs/SCHEDULE_SYSTEM_COMPLETE.md`

## 🎯 Key Concepts

### 1. **Separation of Layers**
- **Core**: Pure functions (time, calculator)
- **Data**: Database access (repository, cache)
- **Service**: Business logic (schedule-service)
- **UI**: React components and hooks

### 2. **Real-time Updates**
- Status calculated client-side every second
- No need to refetch for status changes
- Only refetch when data changes (5 min interval)

### 3. **Caching Strategy**
- Schedule data: 5-minute TTL (changes infrequently)
- Attendance data: 1-minute TTL (more volatile)
- LRU eviction when cache is full

### 4. **Type Safety**
- All types defined in `core/types.ts`
- No `any` types in public APIs
- Discriminated unions for status

## ✅ Checklist

Before deploying:
- [ ] Database tables created
- [ ] Indexes added
- [ ] RLS policies configured
- [ ] Environment variables set
- [ ] Tests passing
- [ ] Performance monitored

---

**Need help?** Check the full documentation or ask the team!
