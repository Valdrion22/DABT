# Performance Optimization Guide

## Overview

Comprehensive performance optimization strategies for DABT, covering frontend, backend, database, and infrastructure optimizations.

**Performance Goals:**
- **First Contentful Paint (FCP)**: < 1.5s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Time to Interactive (TTI)**: < 3.5s
- **Cumulative Layout Shift (CLS)**: < 0.1
- **First Input Delay (FID)**: < 100ms
- **API Response Time (p95)**: < 100ms
- **Database Query Time (p95)**: < 50ms

---

## Frontend Optimization

### 1. Code Splitting

**Route-Based Splitting:**
```typescript
// Automatic with Next.js App Router
// Each route in app/ directory is automatically code-split

// app/attendance/scanner/page.tsx
export default function ScannerPage() {
  // This page's code is loaded only when navigated to
  return <AttendanceScanner />;
}
```

**Component-Based Splitting:**
```typescript
// Dynamic imports for heavy components
import dynamic from 'next/dynamic';

const QRScanner = dynamic(() => import('@/components/qr-scanner'), {
  loading: () => <Skeleton className="h-96 w-full" />,
  ssr: false // Client-side only
});

const PDFViewer = dynamic(() => import('@/components/pdf-viewer'), {
  loading: () => <LoadingSpinner />
});

export function AttendancePage() {
  return (
    <div>
      <QRScanner />
      <PDFViewer src="/report.pdf" />
    </div>
  );
}
```

**Library Splitting:**
```typescript
// Split heavy libraries
const Chart = dynamic(() => import('react-chartjs-2'), {
  loading: () => <ChartSkeleton />
});

// Load only when needed
const [showChart, setShowChart] = useState(false);

return (
  <div>
    <button onClick={() => setShowChart(true)}>Show Analytics</button>
    {showChart && <Chart data={chartData} />}
  </div>
);
```

### 2. Image Optimization

**Next.js Image Component:**
```typescript
import Image from 'next/image';

// ✅ OPTIMIZED: Automatic optimization
export function StudentPhoto({ src, alt }: { src: string; alt: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={200}
      height={200}
      quality={85}
      placeholder="blur"
      blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRg..."
      sizes="(max-width: 768px) 100vw, 200px"
      priority={false} // Lazy load by default
    />
  );
}

// ❌ UNOPTIMIZED: Regular img tag
<img src={src} alt={alt} />
```

**Image Formats:**
```typescript
// next.config.js
module.exports = {
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30 // 30 days
  }
};
```

### 3. Bundle Size Optimization

**Analyze Bundle:**
```bash
# Install analyzer
npm install @next/bundle-analyzer

# next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true'
});

module.exports = withBundleAnalyzer({
  // ... config
});

# Run analysis
ANALYZE=true npm run build
```

**Tree Shaking:**
```typescript
// ✅ GOOD: Named imports (tree-shakeable)
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils/date';

// ❌ BAD: Default imports (entire module)
import * as utils from '@/lib/utils';
```

**Remove Unused Dependencies:**
```bash
# Find unused dependencies
npx depcheck

# Remove unused packages
npm uninstall unused-package
```

### 4. React Performance

**Memoization:**
```typescript
import { memo, useMemo, useCallback } from 'react';

// Memoize expensive components
export const StudentCard = memo(function StudentCard({ student }: Props) {
  return <div>{student.name}</div>;
});

// Memoize expensive computations
export function StudentList({ students }: { students: Student[] }) {
  const sortedStudents = useMemo(() => {
    return students.sort((a, b) => a.name.localeCompare(b.name));
  }, [students]);
  
  const handleSelect = useCallback((id: number) => {
    console.log('Selected:', id);
  }, []);
  
  return (
    <div>
      {sortedStudents.map(student => (
        <StudentCard
          key={student.id}
          student={student}
          onSelect={handleSelect}
        />
      ))}
    </div>
  );
}
```

**Virtualization:**
```typescript
import { useVirtualizer } from '@tanstack/react-virtual';

export function VirtualizedStudentList({ students }: { students: Student[] }) {
  const parentRef = useRef<HTMLDivElement>(null);
  
  const virtualizer = useVirtualizer({
    count: students.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80, // Row height
    overscan: 5
  });
  
  return (
    <div ref={parentRef} className="h-screen overflow-auto">
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          position: 'relative'
        }}
      >
        {virtualizer.getVirtualItems().map(virtualRow => (
          <div
            key={virtualRow.index}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualRow.size}px`,
              transform: `translateY(${virtualRow.start}px)`
            }}
          >
            <StudentCard student={students[virtualRow.index]} />
          </div>
        ))}
      </div>
    </div>
  );
}
```

**Lazy State Initialization:**
```typescript
// ✅ GOOD: Lazy initialization
const [data, setData] = useState(() => {
  return expensiveComputation();
});

// ❌ BAD: Runs on every render
const [data, setData] = useState(expensiveComputation());
```

### 5. CSS Optimization

**Critical CSS:**
```typescript
// app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        {/* Inline critical CSS */}
        <style dangerouslySetInnerHTML={{
          __html: `
            body { margin: 0; font-family: system-ui; }
            .loading { display: flex; justify-content: center; }
          `
        }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

**CSS Modules:**
```typescript
// ✅ GOOD: CSS Modules (scoped, tree-shakeable)
import styles from './student-card.module.css';

export function StudentCard() {
  return <div className={styles.card}>...</div>;
}

// ❌ BAD: Global CSS (not tree-shakeable)
import './student-card.css';
```

**Tailwind Optimization:**
```javascript
// tailwind.config.js
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {}
  },
  // Remove unused utilities
  purge: {
    enabled: process.env.NODE_ENV === 'production',
    content: ['./src/**/*.{js,ts,jsx,tsx}']
  }
};
```

### 6. Font Optimization

**Next.js Font Optimization:**
```typescript
// app/layout.tsx
import { Inter, Cairo } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter'
});

const cairo = Cairo({
  subsets: ['arabic'],
  display: 'swap',
  variable: '--font-cairo'
});

export default function RootLayout({ children }) {
  return (
    <html className={`${inter.variable} ${cairo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

**Preload Fonts:**
```typescript
// app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        <link
          rel="preload"
          href="/fonts/inter.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

---

## Backend Optimization

### 1. API Response Optimization

**Compression:**
```typescript
// next.config.js
module.exports = {
  compress: true, // Enable gzip compression
};
```

**Response Caching:**
```typescript
// app/api/students/route.ts
export async function GET(req: Request) {
  const students = await getStudents();
  
  return Response.json(students, {
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      'CDN-Cache-Control': 'public, s-maxage=3600'
    }
  });
}
```

**Pagination:**
```typescript
// app/api/students/route.ts
export async function GET(req: Request) {
  const url = new URL(req.url);
  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = parseInt(url.searchParams.get('limit') || '50');
  const offset = (page - 1) * limit;
  
  const { data, count } = await supabase
    .from('students')
    .select('*', { count: 'exact' })
    .range(offset, offset + limit - 1);
  
  return Response.json({
    data,
    pagination: {
      page,
      limit,
      total: count,
      pages: Math.ceil(count / limit)
    }
  });
}
```

**Field Selection:**
```typescript
// Allow clients to specify fields
export async function GET(req: Request) {
  const url = new URL(req.url);
  const fields = url.searchParams.get('fields') || '*';
  
  const { data } = await supabase
    .from('students')
    .select(fields);
  
  return Response.json(data);
}

// Usage: /api/students?fields=id,name,grade
```

### 2. Database Query Optimization

**Indexing Strategy:**
```sql
-- Composite indexes for common queries
CREATE INDEX idx_attendance_school_date 
  ON attendance_logs(school_id, scanned_at DESC);

-- Partial indexes for filtered queries
CREATE INDEX idx_students_active 
  ON students(school_id, grade, section)
  WHERE is_active = true;

-- Covering indexes (include columns)
CREATE INDEX idx_students_covering 
  ON students(school_id, grade)
  INCLUDE (name_ar, name_en, section);

-- GIN indexes for full-text search
CREATE INDEX idx_students_search 
  ON students USING gin(to_tsvector('english', name_en));
```

**Query Optimization:**
```typescript
// ✅ GOOD: Select only needed columns
const { data } = await supabase
  .from('students')
  .select('id, name_ar, name_en, grade')
  .eq('school_id', schoolId);

// ❌ BAD: Select all columns
const { data } = await supabase
  .from('students')
  .select('*')
  .eq('school_id', schoolId);
```

**Avoid N+1 Queries:**
```typescript
// ✅ GOOD: Single query with join
const { data } = await supabase
  .from('students')
  .select(`
    *,
    health_cards (*)
  `)
  .eq('school_id', schoolId);

// ❌ BAD: N+1 queries
const { data: students } = await supabase
  .from('students')
  .select('*')
  .eq('school_id', schoolId);

for (const student of students) {
  const { data: healthCards } = await supabase
    .from('health_cards')
    .select('*')
    .eq('student_id', student.id);
}
```

**Connection Pooling:**
```typescript
// Use Supabase connection pooler
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    db: {
      schema: 'public'
    },
    auth: {
      persistSession: false
    },
    global: {
      headers: {
        'x-connection-pooler': 'true'
      }
    }
  }
);
```

### 3. Caching Strategy

**Multi-Layer Caching:**
```typescript
// lib/cache/strategy.ts
export async function getCachedData<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: {
    ttl: number;
    staleWhileRevalidate?: number;
  }
): Promise<T> {
  // Layer 1: Memory cache
  const memoryCache = getFromMemory(key);
  if (memoryCache && !isExpired(memoryCache)) {
    return memoryCache.data;
  }
  
  // Layer 2: Edge cache (Turso)
  const edgeCache = await getFromTurso(key);
  if (edgeCache && !isExpired(edgeCache)) {
    setInMemory(key, edgeCache.data, options.ttl);
    return edgeCache.data;
  }
  
  // Layer 3: Database (Supabase)
  const data = await fetcher();
  
  // Update caches
  await setInTurso(key, data, options.ttl);
  setInMemory(key, data, options.ttl);
  
  return data;
}

// Usage
const students = await getCachedData(
  `students:${schoolId}`,
  () => fetchStudentsFromDB(schoolId),
  { ttl: 3600, staleWhileRevalidate: 7200 }
);
```

**Cache Invalidation:**
```typescript
// lib/cache/invalidation.ts
export async function invalidateCache(pattern: string) {
  // Invalidate memory cache
  clearMemoryCache(pattern);
  
  // Invalidate edge cache
  await clearTursoCache(pattern);
  
  // Revalidate Next.js cache
  revalidatePath('/dashboard');
  revalidateTag('students');
}

// Usage after data mutation
await updateStudent(studentId, updates);
await invalidateCache(`students:${schoolId}`);
```

**Stale-While-Revalidate:**
```typescript
// app/api/students/route.ts
export async function GET(req: Request) {
  const students = await getStudents();
  
  return Response.json(students, {
    headers: {
      // Serve stale for 5 min, revalidate in background for 10 min
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600'
    }
  });
}
```

---

## Database Optimization

### 1. Table Partitioning

**Time-Based Partitioning:**
```sql
-- Partition attendance_logs by month
CREATE TABLE attendance_logs (
  id UUID DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL,
  student_id INTEGER NOT NULL,
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status TEXT NOT NULL,
  PRIMARY KEY (id, scanned_at)
) PARTITION BY RANGE (scanned_at);

-- Create monthly partitions
CREATE TABLE attendance_logs_2026_05 PARTITION OF attendance_logs
  FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');

CREATE TABLE attendance_logs_2026_06 PARTITION OF attendance_logs
  FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');

-- Automatic partition creation (cron job)
CREATE OR REPLACE FUNCTION create_next_month_partition()
RETURNS void AS $$
DECLARE
  next_month DATE := date_trunc('month', CURRENT_DATE + interval '1 month');
  partition_name TEXT := 'attendance_logs_' || to_char(next_month, 'YYYY_MM');
BEGIN
  EXECUTE format(
    'CREATE TABLE IF NOT EXISTS %I PARTITION OF attendance_logs
     FOR VALUES FROM (%L) TO (%L)',
    partition_name,
    next_month,
    next_month + interval '1 month'
  );
END;
$$ LANGUAGE plpgsql;
```

### 2. Query Performance

**EXPLAIN ANALYZE:**
```sql
-- Analyze query performance
EXPLAIN ANALYZE
SELECT s.*, COUNT(a.id) as attendance_count
FROM students s
LEFT JOIN attendance_logs a ON s.id = a.student_id
WHERE s.school_id = 'school-uuid'
  AND a.scanned_at >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY s.id;

-- Look for:
-- - Sequential scans (add indexes)
-- - High execution time
-- - Large row counts
```

**Materialized Views:**
```sql
-- Pre-compute expensive aggregations
CREATE MATERIALIZED VIEW student_attendance_summary AS
SELECT
  s.id,
  s.school_id,
  s.name_ar,
  s.name_en,
  COUNT(a.id) FILTER (WHERE a.status = 'present') as present_count,
  COUNT(a.id) FILTER (WHERE a.status = 'absent') as absent_count,
  COUNT(a.id) FILTER (WHERE a.status = 'late') as late_count,
  ROUND(
    COUNT(a.id) FILTER (WHERE a.status = 'present')::NUMERIC / 
    NULLIF(COUNT(a.id), 0) * 100,
    2
  ) as attendance_rate
FROM students s
LEFT JOIN attendance_logs a ON s.id = a.student_id
  AND a.scanned_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY s.id, s.school_id, s.name_ar, s.name_en;

-- Create index on materialized view
CREATE INDEX idx_attendance_summary_school 
  ON student_attendance_summary(school_id);

-- Refresh periodically (cron job)
REFRESH MATERIALIZED VIEW CONCURRENTLY student_attendance_summary;
```

### 3. Database Maintenance

**VACUUM:**
```sql
-- Regular vacuum to reclaim space
VACUUM ANALYZE attendance_logs;

-- Full vacuum (requires table lock)
VACUUM FULL attendance_logs;

-- Auto-vacuum configuration
ALTER TABLE attendance_logs SET (
  autovacuum_vacuum_scale_factor = 0.1,
  autovacuum_analyze_scale_factor = 0.05
);
```

**Statistics:**
```sql
-- Update table statistics
ANALYZE students;

-- Set statistics target for better query planning
ALTER TABLE students ALTER COLUMN name_en SET STATISTICS 1000;
```

---

## Infrastructure Optimization

### 1. CDN Configuration

**Vercel Edge Network:**
```typescript
// next.config.js
module.exports = {
  headers: async () => [
    {
      source: '/static/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable'
        }
      ]
    },
    {
      source: '/api/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, s-maxage=60, stale-while-revalidate=120'
        }
      ]
    }
  ]
};
```

### 2. Edge Functions

**Geographically Distributed:**
```typescript
// app/api/students/route.ts
export const runtime = 'edge'; // Deploy to edge

export async function GET(req: Request) {
  // Runs close to user
  const students = await getStudents();
  return Response.json(students);
}
```

### 3. Load Balancing

**Database Read Replicas:**
```typescript
// lib/supabase/client.ts
export function createReadClient() {
  return createClient(
    process.env.SUPABASE_READ_REPLICA_URL!, // Read replica
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export function createWriteClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!, // Primary
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

// Usage
const readClient = createReadClient();
const students = await readClient.from('students').select('*');

const writeClient = createWriteClient();
await writeClient.from('students').insert(newStudent);
```

---

## Monitoring & Profiling

### 1. Performance Monitoring

**Web Vitals:**
```typescript
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
```

**Custom Metrics:**
```typescript
// lib/monitoring/performance.ts
export function measurePerformance(name: string, fn: () => void) {
  const start = performance.now();
  fn();
  const duration = performance.now() - start;
  
  // Send to monitoring service
  if (duration > 100) {
    console.warn(`Slow operation: ${name} took ${duration}ms`);
  }
}

// Usage
measurePerformance('render-student-list', () => {
  renderStudentList(students);
});
```

### 2. Database Monitoring

**Slow Query Log:**
```sql
-- Enable slow query logging
ALTER SYSTEM SET log_min_duration_statement = 100; -- Log queries > 100ms
SELECT pg_reload_conf();

-- View slow queries
SELECT query, mean_exec_time, calls
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;
```

---

## Performance Checklist

### Pre-Deployment

- [ ] Bundle size < 200KB (gzipped)
- [ ] Lighthouse score > 90
- [ ] All images optimized
- [ ] Code splitting implemented
- [ ] Caching strategy in place
- [ ] Database indexes created
- [ ] API responses < 100ms (p95)
- [ ] No console.log in production

### Post-Deployment

- [ ] Monitor Core Web Vitals
- [ ] Track API response times
- [ ] Monitor database performance
- [ ] Review error rates
- [ ] Check cache hit rates

---

**Document Version**: 1.0  
**Last Updated**: 2026-05-05  
**Maintained By**: Scientific Innovation and Research Department, Muscat Directorate
