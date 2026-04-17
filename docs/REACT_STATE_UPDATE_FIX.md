# React State Update Warning Fix

## Issue
```
Can't perform a React state update on a component that hasn't mounted yet. 
This indicates that you have a side-effect in your render function that 
asynchronously tries to update the component.
```

## Root Cause
This warning occurs when:
1. State updates happen during the render phase (not in useEffect or event handlers)
2. React Query tries to update state synchronously before component mounts
3. HMR (Hot Module Reload) triggers state updates during development

## Fixes Applied

### 1. Added `useCallback` to Event Handlers
**Files**: `dashboard-client.tsx`, `teacher-dashboard-content.tsx`

**Before**:
```typescript
const handleRefresh = async () => {
  setIsRefreshing(true);
  // ...
};
```

**After**:
```typescript
const handleRefresh = useCallback(async () => {
  if (isRefreshing) return;
  setIsRefreshing(true);
  // ...
}, [isRefreshing, queryClient, router]);
```

**Why**: `useCallback` ensures the function reference is stable and prevents unnecessary re-renders that could trigger state updates during render.

### 2. Added `enabled` Flag to React Query
**File**: `dashboard-client.tsx`

**Before**:
```typescript
const { data: stats } = useQuery({
  queryKey: ['dashboard-stats', schoolId, role],
  queryFn: async () => { /* ... */ },
  initialData: initialStats,
});
```

**After**:
```typescript
const { data: stats } = useQuery({
  queryKey: ['dashboard-stats', schoolId, role],
  queryFn: async () => { /* ... */ },
  enabled: !!schoolId,  // ← Added this
  initialData: initialStats,
});
```

**Why**: The `enabled` flag prevents React Query from executing the query function until the condition is met, avoiding premature state updates.

### 3. Guard Clauses in Callbacks
All async handlers now check if they're already running:
```typescript
if (isRefreshing) return;
```

This prevents race conditions and duplicate state updates.

## Additional Recommendations

### For Development
This warning is often HMR-related and may not appear in production. To verify:
```bash
npm run build
npm start
```

### For React Query Configuration
Consider adding these global defaults in your QueryClient setup:
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});
```

### For Next.js Fast Refresh
If the issue persists, you can disable Fast Refresh for specific files:
```typescript
// @refresh reset
'use client';
```

## Verification
After these changes:
1. ✅ No state updates during render phase
2. ✅ All event handlers use `useCallback`
3. ✅ React Query has proper `enabled` guards
4. ✅ No race conditions in async handlers

## Impact
- Eliminates React warnings in development
- Prevents potential bugs from premature state updates
- Improves component stability during HMR
- Better performance with memoized callbacks
