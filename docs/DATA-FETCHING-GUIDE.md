# Data Fetching Guide

**Quick reference for fetching real data from Supabase in the Dabt application**

---

## Quick Start

All data in the application comes from Supabase. There are three main ways to fetch data:

### 1. Using API Service (Recommended for new features)

```typescript
import { apiService } from '@/lib/services/api.service';

// In a component or hook
const students = await apiService.getStudents(schoolId);
const teachers = await apiService.getTeachers(schoolId);
const stats = await apiService.getDashboardStats(schoolId);
```

### 2. Using Data Provider (Legacy, but still works)

```typescript
import { dataProvider } from '@/lib/data-provider';

// In a component or hook
const students = await dataProvider.getStudents(schoolId);
const incidents = await dataProvider.getBehaviorIncidents(schoolId);
```

### 3. Using Custom Hooks (Best for React components)

```typescript
import { useTeacherStats, useRecentActivity } from '@/lib/hooks/use-teacher-data';
import { useLiveViewData, useStudentsData } from '@/lib/hooks/use-principal-data';

// In a component
const { stats, isLoading, error, refresh } = useTeacherStats();
const { students, isLoading, error } = useStudentsData();
```

---

## Common Patterns

### Pattern 1: Fetch Data in useEffect

```typescript
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/contexts/auth-context';
import { apiService } from '@/lib/services/api.service';

export default function MyPage() {
  const { session } = useAuth();
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      if (!session?.schoolId) {
        setData([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const result = await apiService.getStudents(session.schoolId);
        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        console.error('Failed to fetch data:', err);
        if (!cancelled) {
          setError(err.message);
          setData([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [session?.schoolId]);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {data.map(item => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  );
}
```

### Pattern 2: Create a Custom Hook

```typescript
// src/lib/hooks/use-my-data.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/contexts/auth-context';
import { apiService } from '@/lib/services/api.service';

export function useMyData() {
  const { session } = useAuth();
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!session?.schoolId) return;

    setIsLoading(true);
    try {
      const result = await apiService.getStudents(session.schoolId);
      setData(result);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [session?.schoolId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    isLoading,
    error,
    refresh: fetchData,
  };
}
```

### Pattern 3: Real-Time Subscriptions

```typescript
'use client';

import { useState, useEffect } from 'react';
import { supabaseService } from '@/lib/services/supabase.service';
import { apiService } from '@/lib/services/api.service';

export function useRealtimeData() {
  const [data, setData] = useState([]);

  useEffect(() => {
    // Initial fetch
    const fetchData = async () => {
      const result = await apiService.getStudents(1);
      setData(result);
    };
    fetchData();

    // Set up real-time subscription
    const client = supabaseService.getClient();
    if (client) {
      const channel = client
        .channel('my-channel')
        .on(
          'postgres_changes',
          {
            event: '*', // or 'INSERT', 'UPDATE', 'DELETE'
            schema: 'public',
            table: 'students',
          },
          () => {
            // Refresh data when changes occur
            fetchData();
          }
        )
        .subscribe();

      return () => {
        client.removeChannel(channel);
      };
    }
  }, []);

  return { data };
}
```

---

## Available API Methods

### Students
```typescript
// Get all students for a school
const students = await apiService.getStudents(schoolId);

// Get students by class
const students = await apiService.getStudentsByClass(schoolId, grade, section);

// Get single student
const student = await apiService.getStudentById(id);
const student = await apiService.getStudentByPersonId(personId);

// Search students
const students = await apiService.searchStudents(schoolId, 'query');

// Get Pulse card students
const students = await apiService.getPulseCardStudents(schoolId);
```

### Teachers
```typescript
// Get all teachers
const teachers = await apiService.getTeachers(schoolId);

// Get single teacher
const teacher = await apiService.getTeacherById(id);

// Get teacher schedule
const schedule = await apiService.getTeacherSchedule(teacherId, date);
```

### Classes
```typescript
// Get all classes
const classes = await apiService.getClasses(schoolId);

// Get single class
const classData = await apiService.getClassById(id);
```

### Attendance & Scanning
```typescript
// Create scan session
const session = await apiService.createScanSession({
  school_id: schoolId,
  teacher_id: teacherId,
  class_id: classId,
  mode: 'attendance',
  location: 'Classroom 101',
});

// Save scan events
const events = await apiService.saveScanEvents([
  {
    session_id: sessionId,
    person_id: personId,
    school_id: schoolId,
    student_id: studentId,
    scanner_location: 'Main Gate',
    card_type: 'standard',
  },
]);

// Get today's attendance
const attendance = await apiService.getTodayAttendance(schoolId, grade, section);

// Get scan history
const history = await apiService.getStudentScanHistory(studentId, 50);
```

### Behavior Management
```typescript
// Get behavior incidents
const incidents = await apiService.getBehaviorIncidents(studentId);

// Create behavior incident
const incident = await apiService.createBehaviorIncident({
  school_id: schoolId,
  student_id: studentId,
  teacher_id: teacherId,
  violation_type: 'Disruption',
  violation_category: 'classroom',
  severity_level: 'level_2',
});

// Get recent incidents
const incidents = await apiService.getRecentIncidents(schoolId, 20);
```

### Exit Management
```typescript
// Get exit requests
const exits = await apiService.getExitRequests(schoolId);
const pendingExits = await apiService.getExitRequests(schoolId, 'pending');

// Create exit request
const exit = await apiService.createExitRequest({
  school_id: schoolId,
  student_id: studentId,
  teacher_id: teacherId,
  destination_id: 'clinic',
  duration_minutes: 30,
});

// Approve exit
await apiService.approveExitRequest(exitId);

// Mark as returned
await apiService.markExitReturned(exitId);
```

### Dashboard & Stats
```typescript
// Get dashboard stats
const stats = await apiService.getDashboardStats(schoolId);

// Get recent activity
const activity = await apiService.getRecentActivity(schoolId, 10);

// Get student attendance metrics
const metrics = await apiService.getStudentAttendanceMetrics(studentId, 7);

// Get weekly stats
const stats = await apiService.getWeeklyStats(schoolId, startDate, endDate);
```

---

## Authentication

### Get Current User Session

```typescript
import { useAuth } from '@/lib/contexts/auth-context';

function MyComponent() {
  const { session, user } = useAuth();
  
  // session contains:
  // - schoolId: number
  // - role: 'principal' | 'vice_principal' | 'teacher' | etc.
  // - teacherId: number (if teacher)
  
  // user contains:
  // - name: string
  // - email: string
  // - etc.
}
```

### Direct Supabase Client Access

```typescript
import { supabaseService } from '@/lib/services/supabase.service';

const client = supabaseService.getClient();
if (client) {
  const { data: { session } } = await client.auth.getSession();
  const schoolId = session?.user?.user_metadata?.school_id;
}
```

---

## Error Handling

### Best Practices

```typescript
try {
  const data = await apiService.getStudents(schoolId);
  setData(data);
} catch (error) {
  console.error('Failed to fetch students:', error);
  
  // Show user-friendly error message
  if (error.message.includes('not initialized')) {
    setError('Database connection not available');
  } else if (error.message.includes('permission')) {
    setError('You do not have permission to view this data');
  } else {
    setError('Failed to load data. Please try again.');
  }
}
```

---

## TypeScript Types

All database types are available from:

```typescript
import type { Database } from '@/lib/supabase/types';

type Student = Database['public']['Tables']['students']['Row'];
type Teacher = Database['public']['Tables']['teachers']['Row'];
type BehaviorIncident = Database['public']['Tables']['behavior_incidents']['Row'];
type ExitRequest = Database['public']['Tables']['exit_requests']['Row'];
```

---

## Performance Tips

### 1. Use useMemo for Expensive Calculations

```typescript
const filteredStudents = useMemo(() => {
  return students.filter(s => s.grade === selectedGrade);
}, [students, selectedGrade]);
```

### 2. Debounce Search Queries

```typescript
import { useState, useEffect } from 'react';

const [searchQuery, setSearchQuery] = useState('');
const [debouncedQuery, setDebouncedQuery] = useState('');

useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedQuery(searchQuery);
  }, 300);
  return () => clearTimeout(timer);
}, [searchQuery]);

// Use debouncedQuery for API calls
```

### 3. Cancel Requests on Unmount

```typescript
useEffect(() => {
  let cancelled = false;

  const fetchData = async () => {
    const result = await apiService.getStudents(schoolId);
    if (!cancelled) {
      setData(result);
    }
  };

  fetchData();

  return () => {
    cancelled = true;
  };
}, [schoolId]);
```

---

## Common Mistakes to Avoid

### ❌ Don't: Fetch data on every render

```typescript
// BAD - This will cause infinite loop
function MyComponent() {
  const [data, setData] = useState([]);
  
  const fetchData = async () => {
    const result = await apiService.getStudents(1);
    setData(result);
  };
  
  fetchData(); // ❌ Called on every render!
  
  return <div>{data.length}</div>;
}
```

### ✅ Do: Use useEffect

```typescript
// GOOD
function MyComponent() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      const result = await apiService.getStudents(1);
      setData(result);
    };
    fetchData();
  }, []); // ✅ Only runs once
  
  return <div>{data.length}</div>;
}
```

### ❌ Don't: Forget to handle loading states

```typescript
// BAD - No loading indicator
function MyComponent() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    apiService.getStudents(1).then(setData);
  }, []);
  
  return <div>{data.map(...)}</div>; // ❌ Shows nothing while loading
}
```

### ✅ Do: Show loading states

```typescript
// GOOD
function MyComponent() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    apiService.getStudents(1)
      .then(setData)
      .finally(() => setIsLoading(false));
  }, []);
  
  if (isLoading) return <div>Loading...</div>; // ✅ Shows loading state
  return <div>{data.map(...)}</div>;
}
```

---

## Testing

### Test with Real Data

1. Start the development server: `npm run dev`
2. Login with a test account
3. Open browser DevTools → Network tab
4. Filter by "supabase.co"
5. Verify API calls are being made

### Test Accounts

- Principal: `sulaiman.jabri@school.om` / `principal123`
- Teacher: `majid.husni@school.om` / `teacher123`

---

## Need Help?

- Check the [Real Data Verification Report](./REAL-DATA-VERIFICATION.md)
- Review existing components for examples
- Check the API Service source code: `src/lib/services/api.service.ts`
- Look at custom hooks: `src/lib/hooks/use-teacher-data.ts`, `src/lib/hooks/use-principal-data.ts`

---

**Last Updated:** April 15, 2026
