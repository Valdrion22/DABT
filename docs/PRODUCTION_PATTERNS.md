# Production Patterns & Best Practices

## 🎯 Core Principles

1. **Real Integration Only** - No mocks, no placeholders
2. **Performance First** - Optimize queries, minimize API calls
3. **Error Handling Always** - Every operation can fail
4. **Type Safety** - TypeScript strict mode
5. **Clean Architecture** - Separation of concerns

## 📚 Common Patterns

### 1. Server-Side Query Pattern

```typescript
'use server';

import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { cache } from 'react';
import { 
  createSuccessResponse, 
  handleAPIError, 
  assertAuthorized 
} from '@/lib/error-handling/api-errors';

export const getResource = cache(async (filters?) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    // Always validate authorization
    assertAuthorized(!!schoolId, 'Unauthorized');
    
    // Build optimized query
    let query = supabase
      .from('table_name')
      .select('id, name, created_at') // Only needed fields
      .eq('school_id', schoolId);
    
    // Apply filters
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    
    // Execute query
    const { data, error } = await query.order('created_at', { ascending: false });
    
    if (error) throw error;
    
    return createSuccessResponse(data);
  } catch (error) {
    return handleAPIError(error);
  }
});
```

### 2. Client-Side Real-Time Pattern

```typescript
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function Component({ initialData }) {
  const [data, setData] = useState(initialData);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    
    const channel = supabase
      .channel('table-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'table_name',
      }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setData(prev => [payload.new, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setData(prev => prev.map(item => 
            item.id === payload.new.id ? payload.new : item
          ));
        } else if (payload.eventType === 'DELETE') {
          setData(prev => prev.filter(item => item.id !== payload.old.id));
        }
      })
      .subscribe((status) => {
        setIsLive(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div>
      {isLive && <LiveBadge />}
      {/* Render data */}
    </div>
  );
}
```

### 3. Mutation Pattern

```typescript
'use server';

import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import {
  createSuccessResponse,
  handleAPIError,
  assertAuthorized,
  assertExists,
  validateRequiredFields,
} from '@/lib/error-handling/api-errors';

export async function createResource(input: CreateInput) {
  try {
    // Validate input
    validateRequiredFields(input, ['name', 'type']);
    
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    assertAuthorized(!!schoolId, 'Unauthorized');
    
    // Insert data
    const { data, error } = await supabase
      .from('table_name')
      .insert({
        ...input,
        school_id: schoolId,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    
    // Revalidate affected pages
    revalidatePath('/dashboard/resource');
    
    return createSuccessResponse(data);
  } catch (error) {
    return handleAPIError(error);
  }
}
```

### 4. Optimized Batch Query Pattern

```typescript
import { executeBatchQueries } from '@/lib/api/query-optimizer';

export async function getDashboardData() {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    assertAuthorized(!!schoolId);
    
    // Execute all queries in parallel
    const results = await executeBatchQueries({
      students: supabase
        .from('students')
        .select('id, full_name_ar')
        .eq('school_id', schoolId)
        .eq('is_active', true),
      
      exits: supabase
        .from('exit_requests')
        .select('id, status')
        .eq('school_id', schoolId)
        .eq('status', 'pending'),
      
      incidents: supabase
        .from('behavior_incidents')
        .select('id, severity')
        .eq('school_id', schoolId)
        .eq('resolution_status', 'pending'),
    });
    
    return createSuccessResponse({
      students: results.students.data || [],
      exits: results.exits.data || [],
      incidents: results.incidents.data || [],
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
```

### 5. Paginated Query Pattern

```typescript
import { paginatedQuery } from '@/lib/api/query-optimizer';

export async function getStudentsPaginated(page: number = 1) {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    assertAuthorized(!!schoolId);
    
    const result = await paginatedQuery(supabase, 'students', {
      fields: ['id', 'full_name_ar', 'grade', 'section'],
      filters: {
        school_id: schoolId,
        is_active: true,
      },
      pagination: {
        page,
        pageSize: 20,
      },
      orderBy: {
        column: 'full_name_ar',
        ascending: true,
      },
    });
    
    return createSuccessResponse(result.data, {
      count: result.count,
      page: result.page,
      pageSize: result.pageSize,
      hasMore: result.hasMore,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
```

### 6. Search with Debouncing Pattern

```typescript
'use client';

import { useState, useCallback } from 'react';
import { createDebouncedQuery } from '@/lib/api/query-optimizer';
import { searchStudents } from '@/lib/api/server/queries/students';

export function SearchComponent() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // Debounced search (300ms)
  const debouncedSearch = useCallback(
    createDebouncedQuery(async (query: string) => {
      setLoading(true);
      try {
        const { data } = await searchStudents(query);
        setResults(data || []);
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  return (
    <input
      type="search"
      onChange={(e) => debouncedSearch(e.target.value)}
      placeholder="Search students..."
    />
  );
}
```

### 7. Error Boundary Pattern

```typescript
import { ErrorBoundary } from '@/lib/error-handling/error-boundary';

export function Page() {
  return (
    <ErrorBoundary
      fallback={
        <div>
          <h1>Something went wrong</h1>
          <button onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      }
    >
      <YourComponent />
    </ErrorBoundary>
  );
}
```

### 8. Loading State Pattern

```typescript
import { Suspense } from 'react';
import { Skeleton } from '@/components/loading/skeletons';

export function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <DataComponent />
    </Suspense>
  );
}

async function DataComponent() {
  const { data } = await getData();
  
  if (!data || data.length === 0) {
    return <EmptyState />;
  }
  
  return <DataList data={data} />;
}
```

### 9. Optimistic Update Pattern

```typescript
'use client';

import { useOptimistic } from 'react';

export function Component({ initialData }) {
  const [optimisticData, addOptimistic] = useOptimistic(
    initialData,
    (state, newItem) => [...state, newItem]
  );

  async function handleCreate(formData) {
    // Optimistic update
    addOptimistic({ id: 'temp', ...formData });
    
    // Actual API call
    const result = await createResource(formData);
    
    if (!result.success) {
      // Handle error - optimistic update will revert
      toast.error(result.error.message);
    }
  }

  return (
    <div>
      {optimisticData.map(item => (
        <Item key={item.id} data={item} />
      ))}
    </div>
  );
}
```

### 10. Retry Pattern

```typescript
import { retryWithBackoff } from '@/lib/error-handling/api-errors';

export async function reliableOperation() {
  return retryWithBackoff(
    async () => {
      const result = await supabase.from('table').select();
      if (result.error) throw result.error;
      return result.data;
    },
    3, // max retries
    1000 // base delay (ms)
  );
}
```

## 🚫 Anti-Patterns (Avoid These)

### ❌ Don't: Fetch all fields
```typescript
// Bad
const { data } = await supabase.from('students').select('*');
```

### ✅ Do: Select only needed fields
```typescript
// Good
const { data } = await supabase
  .from('students')
  .select('id, full_name_ar, grade');
```

---

### ❌ Don't: Sequential queries
```typescript
// Bad - 3 separate API calls
const students = await getStudents();
const exits = await getExits();
const incidents = await getIncidents();
```

### ✅ Do: Parallel queries
```typescript
// Good - 1 parallel batch
const [students, exits, incidents] = await Promise.all([
  getStudents(),
  getExits(),
  getIncidents(),
]);
```

---

### ❌ Don't: No error handling
```typescript
// Bad
const { data } = await supabase.from('students').select();
return data;
```

### ✅ Do: Comprehensive error handling
```typescript
// Good
try {
  const { data, error } = await supabase.from('students').select();
  if (error) throw error;
  return createSuccessResponse(data);
} catch (error) {
  return handleAPIError(error);
}
```

---

### ❌ Don't: Hardcoded values
```typescript
// Bad
<div style={{ color: '#7C3AED', padding: '16px' }}>
```

### ✅ Do: Use design tokens
```typescript
// Good
import { designTokens } from '@/lib/design-system/tokens';

<div style={{ 
  color: designTokens.colors.brand.primary,
  padding: designTokens.spacing[4]
}}>
```

---

### ❌ Don't: No loading states
```typescript
// Bad
{data && <Component data={data} />}
```

### ✅ Do: Show loading states
```typescript
// Good
{loading && <Skeleton />}
{!loading && data && <Component data={data} />}
{!loading && !data && <EmptyState />}
```

## 📊 Performance Checklist

- [ ] Queries select only needed fields
- [ ] Parallel queries where possible
- [ ] Pagination for large datasets
- [ ] Debouncing for search
- [ ] Caching with React.cache
- [ ] Code splitting for heavy components
- [ ] Optimistic updates for better UX
- [ ] Proper indexes on database

## 🛡️ Security Checklist

- [ ] Authentication check
- [ ] Authorization validation
- [ ] RLS policies enforced
- [ ] Input validation
- [ ] SQL injection prevention (Supabase handles this)
- [ ] XSS prevention (React handles this)
- [ ] CSRF protection (Next.js handles this)

## ✅ Quality Checklist

- [ ] TypeScript strict mode
- [ ] Error handling
- [ ] Loading states
- [ ] Empty states
- [ ] Error states
- [ ] Accessibility
- [ ] Mobile responsive
- [ ] Performance optimized

---

**Remember:** Every line of code should be production-ready. No shortcuts, no placeholders, no "TODO" comments.
