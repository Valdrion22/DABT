# Example Pages Guide

**Purpose:** Production-ready examples showing the new API architecture  
**Status:** ✅ Type-safe, Supabase-optimized, ready to use

---

## 📄 What Are These Pages?

### 1. Students Page Example
**File:** `src/app/dashboard/students/students-page-example.tsx`

**Purpose:**
- Student search and management interface
- Shows how to use the new data layer with React Query
- Demonstrates automatic caching and optimistic updates

**Features:**
- ✅ Search students by name or ID
- ✅ Filter by grade
- ✅ Automatic caching (60 seconds)
- ✅ Debounced search (reduces API calls)
- ✅ Optimistic UI updates
- ✅ Type-safe Supabase queries

**Use Case:**
When you need to search and manage students in your dashboard.

**API Used:**
```typescript
import { useStudents, useUpdateStudent } from '@/lib/data';

// Automatic caching, refetching, error handling
const { data: students, isLoading } = useStudents({
  search: 'Ahmed',
  grade: '10',
  active: true
});

// Mutation with auto-refetch
const mutation = useUpdateStudent();
mutation.mutate({ id, updates });
```

---

### 2. Behavior Queue Example
**File:** `src/app/dashboard/behavior/behavior-queue-example.tsx`

**Purpose:**
- Real-time incident queue for Student Affairs
- Shows behavior incidents requiring attention
- Demonstrates real-time updates with polling

**Features:**
- ✅ Real-time updates (auto-refetch every 30 seconds)
- ✅ Status filtering (pending, in review, closed)
- ✅ Status updates (requested → on_the_way → arrived → in_review → closed)
- ✅ Severity indicators (level 1, 2, 3)
- ✅ Automatic cache invalidation
- ✅ Type-safe Supabase queries

**Use Case:**
When Student Affairs staff need to manage behavior incidents in real-time.

**API Used:**
```typescript
import { useIncidentQueue } from '@/lib/data';
import { updateIncidentStatus } from '@/lib/mutations';

// Auto-refetches every 30 seconds
const { data: incidents } = useIncidentQueue(['requested']);

// Update status with auto-refetch
await updateIncidentStatus(incidentId, 'on_the_way');
```

---

## 🎯 How They Work with Supabase

### Type Safety
All queries are fully typed to match your Supabase schema:

```typescript
// Student type matches Supabase table
export interface Student {
  id: number;
  school_id: number;
  student_id_number: string;
  full_name_ar: string;
  full_name_en: string | null;
  grade: string;
  section: string;
  is_active: boolean;
}

// Incident type matches Supabase view
export interface IncidentQueueItem {
  id: string;
  student_id: number;
  incident_type: string;
  severity_level: 'level_1' | 'level_2' | 'level_3';
  status: string;
  student_name_ar?: string;
  student_grade?: number;
}
```

### Automatic Caching
React Query caches all Supabase queries:

```typescript
// First call: Fetches from Supabase
const { data } = useStudents({ grade: '10' });

// Second call (within 60s): Uses cache
const { data } = useStudents({ grade: '10' }); // Instant!
```

### Background Refetching
Data stays fresh automatically:

```typescript
// Stale after 60 seconds
// Automatically refetches in background
// UI stays responsive
const { data, isFetching } = useStudents();
```

### Optimistic Updates
UI updates immediately, then syncs with Supabase:

```typescript
mutation.mutate({ id, updates }, {
  onMutate: async (newData) => {
    // Update UI immediately
    queryClient.setQueryData(['students'], (old) => 
      old.map(s => s.id === id ? { ...s, ...newData } : s)
    );
  },
  onError: () => {
    // Rollback on error
    queryClient.invalidateQueries(['students']);
  }
});
```

---

## 🚀 How to Use These Examples

### Option 1: Copy and Customize
```bash
# Copy the example
cp src/app/dashboard/students/students-page-example.tsx \
   src/app/dashboard/students/page.tsx

# Customize for your needs
# - Add more filters
# - Change styling
# - Add more actions
```

### Option 2: Learn the Pattern
Study the examples to understand:
1. How to use React Query hooks
2. How to handle loading/error states
3. How to implement search and filters
4. How to do optimistic updates

### Option 3: Use as Reference
Keep them as working examples while building your own components.

---

## 📊 Performance Benefits

### Before (Direct Supabase Calls)
```typescript
// Every render = new API call
const [students, setStudents] = useState([]);
useEffect(() => {
  supabase.from('students').select('*').then(setStudents);
}, [search]); // Fetches on every search change
```

**Problems:**
- No caching
- Duplicate requests
- Manual loading states
- Manual error handling

### After (React Query + New API)
```typescript
// Automatic caching, deduplication, background refetch
const { data: students, isLoading, error } = useStudents({ search });
```

**Benefits:**
- ✅ Automatic caching (60s)
- ✅ Request deduplication
- ✅ Automatic loading states
- ✅ Automatic error handling
- ✅ Background refetching
- ✅ Optimistic updates

---

## 🎓 Real-World Scenarios

### Scenario 1: Student Search
**User types "Ahmed" in search box**

1. Input debounced (300ms wait)
2. React Query checks cache
3. If cached: Instant results
4. If not: Fetch from Supabase
5. Cache for 60 seconds
6. Background refetch after 60s

**Result:** Fast, responsive search with minimal API calls

### Scenario 2: Incident Queue
**Student Affairs staff monitoring incidents**

1. Page loads: Fetch incidents from Supabase
2. Cache for 10 seconds
3. Auto-refetch every 30 seconds
4. Staff clicks "On My Way"
5. Optimistic update: UI changes immediately
6. Server action: Update Supabase
7. Cache invalidation: Refetch queue
8. UI syncs with server

**Result:** Real-time updates with instant feedback

### Scenario 3: Multiple Components
**Dashboard with multiple student widgets**

```typescript
// Widget A
const { data } = useStudents({ grade: '10' });

// Widget B (uses same cache)
const { data } = useStudents({ grade: '10' }); // Instant!

// Widget C (different query)
const { data } = useStudents({ grade: '11' }); // New fetch
```

**Result:** Efficient data sharing across components

---

## 🔧 Customization Guide

### Add More Filters
```typescript
const { data: students } = useStudents({
  search: 'Ahmed',
  grade: '10',
  section: 'A',
  active: true,
  // Add custom filters in /lib/data/students.ts
});
```

### Change Cache Duration
```typescript
const { data } = useStudents({}, {
  staleTime: 300000, // 5 minutes instead of 60 seconds
});
```

### Add Real-Time Subscriptions
```typescript
useEffect(() => {
  const supabase = createClient();
  const channel = supabase
    .channel('students')
    .on('postgres_changes', { table: 'students' }, () => {
      queryClient.invalidateQueries(['students']);
    })
    .subscribe();
  
  return () => supabase.removeChannel(channel);
}, []);
```

### Add Infinite Scroll
```typescript
import { useInfiniteQuery } from '@tanstack/react-query';

const { data, fetchNextPage } = useInfiniteQuery({
  queryKey: ['students', 'infinite'],
  queryFn: ({ pageParam = 0 }) => fetchStudents(pageParam),
  getNextPageParam: (lastPage) => lastPage.nextCursor,
});
```

---

## ✅ Checklist: Using These Examples

### Before Using
- [ ] React Query provider is set up (`src/app/providers.tsx`)
- [ ] Supabase client is configured
- [ ] Database tables exist (students, incident_queue_with_students)
- [ ] RLS policies are set up

### When Using
- [ ] Import from `/lib/data` (not direct Supabase)
- [ ] Handle loading states (`isLoading`)
- [ ] Handle error states (`error`)
- [ ] Use proper TypeScript types
- [ ] Test caching behavior

### After Using
- [ ] Verify data is cached (check React Query DevTools)
- [ ] Test real-time updates
- [ ] Check bundle size
- [ ] Monitor API call frequency

---

## 🆘 Troubleshooting

### "Property does not exist on type 'never'"
**Fix:** Types are exported from `/lib/data/students.ts` and `/lib/data/behavior.ts`

```typescript
import type { Student } from '@/lib/data/students';
import type { IncidentQueueItem } from '@/lib/data/behavior';
```

### Data not updating after mutation
**Fix:** Invalidate queries after mutation

```typescript
queryClient.invalidateQueries({ queryKey: ['students'] });
```

### Too many API calls
**Fix:** Increase staleTime

```typescript
staleTime: 300000, // 5 minutes
```

### Cache not working
**Fix:** Ensure query keys are consistent

```typescript
// Same key = same cache
useStudents({ grade: '10' }); // Key: ['students', { grade: '10' }]
useStudents({ grade: '10' }); // Uses cache ✅
useStudents({ grade: 10 });   // Different key (string vs number) ❌
```

---

## 🏆 Summary

These example pages show you:
- ✅ How to use the new clean API
- ✅ How to integrate with Supabase
- ✅ How to implement caching
- ✅ How to handle real-time updates
- ✅ How to do optimistic updates
- ✅ Production-ready patterns

**Use them as templates for your own pages!** 🚀
