# Schedule System Integration Guide

## 🎯 Complete Integration with Supabase

This guide shows how the schedule system integrates with Supabase from database to UI.

## 📊 Database Schema

### Required Tables

```sql
-- Schedule Templates (periods)
CREATE TABLE schedule_templates (
  id BIGINT PRIMARY KEY,
  period_number INT NOT NULL,
  period_name TEXT NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  period_type TEXT DEFAULT 'regular'
);

-- Class Sessions (teacher assignments)
CREATE TABLE class_sessions (
  id BIGINT PRIMARY KEY,
  teacher_id UUID NOT NULL REFERENCES teachers(id),
  subject TEXT NOT NULL,
  grade TEXT NOT NULL,
  section TEXT NOT NULL,
  room TEXT,
  period_id BIGINT REFERENCES schedule_templates(id),
  day_of_week INT NOT NULL, -- 0=Sunday, 6=Saturday
  is_active BOOLEAN DEFAULT true
);

-- Scan Sessions (attendance records)
CREATE TABLE scan_sessions (
  id UUID PRIMARY KEY,
  teacher_id UUID NOT NULL,
  session_date DATE NOT NULL,
  grade TEXT NOT NULL,
  section TEXT NOT NULL,
  subject TEXT NOT NULL,
  period_number INT NOT NULL,
  present_count INT DEFAULT 0,
  absent_count INT DEFAULT 0,
  late_count INT DEFAULT 0,
  total_students INT DEFAULT 0,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Indexes for Performance

```sql
-- Fast teacher schedule lookups
CREATE INDEX idx_class_sessions_teacher_day 
ON class_sessions(teacher_id, day_of_week) 
WHERE is_active = true;

-- Fast attendance lookups
CREATE INDEX idx_scan_sessions_teacher_date 
ON scan_sessions(teacher_id, session_date);

-- Composite key for attendance matching
CREATE INDEX idx_scan_sessions_composite 
ON scan_sessions(grade, section, subject, period_number, session_date);
```

## 🔄 Data Flow

### 1. Server-Side Query (API Route)

```typescript
// src/app/api/teacher/schedule/route.ts
import { getDailySchedule } from '@/lib/schedule';

export async function GET(request: NextRequest) {
  const teacherId = searchParams.get('teacherId');
  const schedule = await getDailySchedule(teacherId);
  return NextResponse.json(schedule);
}
```

### 2. Service Layer (Business Logic)

```typescript
// src/lib/schedule/service/schedule-service.ts
export async function getDailySchedule(teacherId: string, date: Date) {
  // 1. Check cache
  const cached = scheduleCache.get(cacheKey);
  if (cached) return enrichScheduleWithRealtime(cached, date);
  
  // 2. Fetch from database (parallel)
  const [sessions, attendanceMap] = await Promise.all([
    fetchClassSessions(teacherId, dayOfWeek),
    fetchAttendanceSnapshots(teacherId, date),
  ]);
  
  // 3. Build schedule classes
  const classes = sessions.map(session => ({
    session,
    status: calculateStatus(...),
    attendance: attendanceMap.get(key),
    progress: calculateProgress(...),
  }));
  
  // 4. Cache and return
  scheduleCache.set(cacheKey, schedule);
  return schedule;
}
```

### 3. Repository Layer (Database Access)

```typescript
// src/lib/schedule/data/repository.ts
export async function fetchClassSessions(teacherId: string, dayOfWeek: number) {
  const serviceClient = createServiceClient();
  
  const { data } = await serviceClient
    .from('class_sessions')
    .select(`
      id,
      subject,
      grade,
      section,
      room,
      schedule_templates (
        period_number,
        period_name,
        start_time,
        end_time
      )
    `)
    .eq('teacher_id', teacherId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true);
  
  return transformToD omainModel(data);
}
```

### 4. Client-Side Hook (React)

```typescript
// src/lib/schedule/hooks/use-schedule.ts
export function useSchedule(teacherId: string) {
  const [schedule, setSchedule] = useState(null);
  
  useEffect(() => {
    async function fetchSchedule() {
      const response = await fetch(`/api/teacher/schedule?teacherId=${teacherId}`);
      const data = await response.json();
      setSchedule(data);
    }
    
    fetchSchedule();
    const interval = setInterval(fetchSchedule, 300000); // 5 min
    return () => clearInterval(interval);
  }, [teacherId]);
  
  // Real-time status updates (every second)
  const enrichedSchedule = useMemo(() => 
    enrichScheduleWithRealtime(schedule, new Date()),
    [schedule, currentTime]
  );
  
  return { schedule: enrichedSchedule };
}
```

### 5. UI Component

```typescript
// src/components/teacher/schedule-section.tsx
export function ScheduleSection({ teacherId }: Props) {
  const { schedule, currentClass, nextClass } = useSchedule(teacherId);
  
  return (
    <div>
      {currentClass && <CurrentClassCard class={currentClass} />}
      {nextClass && <NextClassCard class={nextClass} />}
      <ScheduleList classes={schedule.classes} />
    </div>
  );
}
```

## 🚀 Performance Optimizations

### 1. Caching Strategy

```typescript
// Schedule data: 5-minute TTL
scheduleCache.set(key, schedule, { ttl: 300000 });

// Attendance data: 1-minute TTL (more volatile)
attendanceCache.set(key, attendance, { ttl: 60000 });
```

### 2. Parallel Fetching

```typescript
// ✅ GOOD: Parallel fetching
const [sessions, attendance] = await Promise.all([
  fetchClassSessions(teacherId, dayOfWeek),
  fetchAttendanceSnapshots(teacherId, date),
]);

// ❌ BAD: Sequential fetching
const sessions = await fetchClassSessions(teacherId, dayOfWeek);
const attendance = await fetchAttendanceSnapshots(teacherId, date);
```

### 3. Efficient Status Calculation

```typescript
// ✅ GOOD: Cached current time (1-second TTL)
const currentMinutes = getCurrentMinutes(); // Cached

// ❌ BAD: New Date() on every call
const currentMinutes = new Date().getHours() * 60 + new Date().getMinutes();
```

### 4. Composite Key Lookups

```typescript
// Fast O(1) lookup using composite key
const key = `${grade}-${section}-${subject}-${period}`;
const attendance = attendanceMap.get(key);

// vs. O(n) array search
const attendance = attendanceArray.find(a => 
  a.grade === grade && a.section === section && ...
);
```

## 🔧 Supabase Configuration

### RLS Policies

```sql
-- Teachers can read their own class sessions
CREATE POLICY "Teachers read own sessions"
ON class_sessions FOR SELECT
USING (teacher_id = auth.uid());

-- Teachers can read their own attendance
CREATE POLICY "Teachers read own attendance"
ON scan_sessions FOR SELECT
USING (teacher_id = auth.uid());

-- Service role bypasses RLS for joins
-- Use createServiceClient() for complex queries
```

### Service Client Usage

```typescript
// ✅ Use service client for joins (bypasses RLS)
const serviceClient = createServiceClient();
const { data } = await serviceClient
  .from('class_sessions')
  .select('*, schedule_templates(*)');

// ✅ Use regular client for simple queries
const supabase = await createClient();
const { data } = await supabase
  .from('scan_sessions')
  .select('*')
  .eq('teacher_id', teacherId);
```

## 🧪 Testing

### Unit Tests

```bash
npm test src/lib/schedule/__tests__/integration.test.ts
```

### Integration Tests

```typescript
// Test complete flow
it('fetches and enriches schedule', async () => {
  const schedule = await getDailySchedule('teacher-123');
  expect(schedule.classes).toHaveLength(5);
  expect(schedule.stats.total).toBe(5);
});
```

### E2E Tests

```typescript
// Test API endpoint
it('returns schedule for teacher', async () => {
  const res = await fetch('/api/teacher/schedule?teacherId=123');
  expect(res.status).toBe(200);
  const data = await res.json();
  expect(data.schedule).toBeDefined();
});
```

## 📈 Monitoring

### Performance Metrics

```typescript
import { perfMonitor } from '@/lib/schedule/monitoring/performance';

// Get stats for specific operation
const stats = perfMonitor.getStats('getDailySchedule');
console.log(stats);
// { count: 1000, avg: '23.45', p95: '45.67', p99: '89.12' }
```

### Cache Statistics

```typescript
import { scheduleCache } from '@/lib/schedule';

console.log(scheduleCache.getStats());
// { size: 150, maxSize: 200, ttl: 300000 }
```

## 🐛 Troubleshooting

### No Classes Showing

1. Check teacher has class_sessions for today's day_of_week
2. Verify is_active = true
3. Check schedule_templates exist for period_id
4. Verify RLS policies allow access

```sql
-- Debug query
SELECT cs.*, st.*
FROM class_sessions cs
LEFT JOIN schedule_templates st ON cs.period_id = st.id
WHERE cs.teacher_id = 'teacher-uuid'
  AND cs.day_of_week = 5  -- Friday
  AND cs.is_active = true;
```

### Attendance Not Showing

1. Check scan_sessions exist for today's date
2. Verify composite key matches (grade-section-subject-period)
3. Check status is 'active' or 'completed'

```sql
-- Debug query
SELECT *
FROM scan_sessions
WHERE teacher_id = 'teacher-uuid'
  AND session_date = CURRENT_DATE;
```

### Slow Performance

1. Check cache hit rate (should be > 80%)
2. Verify indexes exist
3. Check query execution time

```sql
-- Analyze query performance
EXPLAIN ANALYZE
SELECT cs.*, st.*
FROM class_sessions cs
LEFT JOIN schedule_templates st ON cs.period_id = st.id
WHERE cs.teacher_id = 'teacher-uuid'
  AND cs.day_of_week = 5;
```

## 🎓 Best Practices

1. **Always use service client for joins** - Bypasses RLS
2. **Cache aggressively** - Schedule data changes infrequently
3. **Parallel fetch** - Sessions and attendance in parallel
4. **Composite keys** - Fast O(1) lookups
5. **Real-time enrichment** - Status calculated client-side
6. **Monitor performance** - Track p95/p99 latencies

---

**Built with 💜 for world-class performance**
