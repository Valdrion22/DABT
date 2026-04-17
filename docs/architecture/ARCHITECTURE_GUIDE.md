# DABT v2 - SUPABASE ARCHITECTURE GUIDE

## 🏗️ ARCHITECTURE OVERVIEW

This document provides the complete architectural patterns for DABT v2's Supabase integration.

## 📊 DATA FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER REQUEST                             │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    NEXT.JS APP ROUTER                            │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              SERVER COMPONENTS (READ)                     │  │
│  │  - Fetch data at request time                            │  │
│  │  - Use queries from src/lib/queries/*                    │  │
│  │  - Pass data as props to client components               │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             │                                     │
│                             ▼                                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              CLIENT COMPONENTS (UI + REALTIME)            │  │
│  │  - Receive data as props                                 │  │
│  │  - Handle user interactions                              │  │
│  │  - Subscribe to real-time updates                        │  │
│  │  - Call server actions for mutations                     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             │                                     │
│                             ▼                                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              SERVER ACTIONS (WRITE)                       │  │
│  │  - Handle all mutations                                  │  │
│  │  - Validate with Zod                                     │  │
│  │  - Enforce RLS with school_id                            │  │
│  │  - Revalidate cache                                      │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      SUPABASE (DATABASE)                         │
│  - PostgreSQL with RLS                                           │
│  - Real-time subscriptions                                       │
│  - Row-Level Security enforced                                   │
└─────────────────────────────────────────────────────────────────┘
```

## 🎯 PATTERN 1: SERVER COMPONENT (READ)

### Use Case
- Dashboard pages
- List pages
- Reports
- Analytics
- Any page that displays data

### Example: Students List Page

#### ❌ BEFORE (Wrong - Client-side fetching)
```typescript
// src/app/dashboard/students/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { supabaseService } from '@/lib/services/supabase.service'

export default function StudentsPage() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    async function fetchStudents() {
      const client = supabaseService.getClient()
      const { data } = await client
        .from('students')
        .select('*')
        .eq('school_id', 1) // Hardcoded!
      
      setStudents(data)
      setLoading(false)
    }
    
    fetchStudents()
  }, [])
  
  if (loading) return <div>Loading...</div>
  
  return <StudentsList students={students} />
}
```

#### ✅ AFTER (Correct - Server Component)
```typescript
// src/app/dashboard/students/page.tsx
import { getStudents } from '@/lib/queries/students'
import { StudentsList } from '@/components/students/students-list'
import { ErrorDisplay } from '@/components/errors/error-display'

export default async function StudentsPage({
  searchParams
}: {
  searchParams: { grade?: string; section?: string; search?: string }
}) {
  // Fetch data on server
  const { data: students, error } = await getStudents({
    grade: searchParams.grade,
    section: searchParams.section,
    search: searchParams.search,
    active: true
  })
  
  // Handle errors
  if (error) {
    return <ErrorDisplay error={error} />
  }
  
  // Pass data as props
  return (
    <div>
      <h1>Students</h1>
      <StudentsList students={students} />
    </div>
  )
}
```

### Benefits
- ✅ Data fetched on server (faster, more secure)
- ✅ No loading states needed
- ✅ SEO-friendly
- ✅ Automatic caching with React cache()
- ✅ School ID from authenticated user (no hardcoding)

## 🎯 PATTERN 2: SERVER ACTION (WRITE)

### Use Case
- Form submissions
- Data updates
- Data deletions
- Any mutation operation

### Example: Update Student

#### ❌ BEFORE (Wrong - API Route)
```typescript
// src/app/api/students/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { supabaseService } from '@/lib/services/supabase.service'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await request.json()
  const client = supabaseService.getClient()
  
  const { data, error } = await client
    .from('students')
    .update(body)
    .eq('id', params.id)
    .select()
    .single()
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
  
  return NextResponse.json(data)
}

// Client component
'use client'

async function updateStudent(id: number, data: any) {
  const response = await fetch(`/api/students/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  })
  return response.json()
}
```

#### ✅ AFTER (Correct - Server Action)
```typescript
// src/lib/actions/students.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import { getUserSchoolId } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const UpdateStudentSchema = z.object({
  full_name_ar: z.string().min(1).optional(),
  full_name_en: z.string().min(1).optional(),
  grade: z.string().optional(),
  section: z.string().optional(),
})

export async function updateStudent(studentId: number, updates: unknown) {
  try {
    // Get authenticated user's school
    const supabase = await createClient()
    const schoolId = await getUserSchoolId()
    
    if (!schoolId) {
      return { error: 'Unauthorized', success: false }
    }
    
    // Validate input
    const validatedUpdates = UpdateStudentSchema.parse(updates)
    
    // Verify student belongs to user's school
    const { data: student } = await supabase
      .from('students')
      .select('school_id')
      .eq('id', studentId)
      .single()
    
    if (!student || student.school_id !== schoolId) {
      return { error: 'Student not found', success: false }
    }
    
    // Update student
    const { data, error } = await supabase
      .from('students')
      .update({
        ...validatedUpdates,
        updated_at: new Date().toISOString()
      })
      .eq('id', studentId)
      .eq('school_id', schoolId) // RLS enforcement
      .select()
      .single()
    
    if (error) {
      return { error: error.message, success: false }
    }
    
    // Revalidate cache
    revalidatePath('/dashboard/students')
    revalidatePath(`/dashboard/students/${studentId}`)
    
    return { success: true, data }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false
    }
  }
}

// Client component
'use client'

import { updateStudent } from '@/lib/actions/students'

export function StudentForm({ student }) {
  async function handleSubmit(formData: FormData) {
    const result = await updateStudent(student.id, {
      full_name_ar: formData.get('name_ar'),
      grade: formData.get('grade')
    })
    
    if (result.success) {
      // Show success message
    } else {
      // Show error
    }
  }
  
  return <form action={handleSubmit}>...</form>
}
```

### Benefits
- ✅ No API routes needed
- ✅ Automatic validation with Zod
- ✅ School ID from authenticated user
- ✅ Automatic cache revalidation
- ✅ Type-safe with TypeScript
- ✅ RLS enforcement

## 🎯 PATTERN 3: CLIENT COMPONENT WITH REALTIME

### Use Case
- Real-time dashboards
- Live notifications
- Active exit requests
- Behavior incident timers

### Example: Real-time Exit Requests

#### ❌ BEFORE (Wrong - Polling)
```typescript
'use client'

import { useEffect, useState } from 'react'

export function ExitsList() {
  const [exits, setExits] = useState([])
  
  useEffect(() => {
    // Poll every 5 seconds
    const interval = setInterval(async () => {
      const response = await fetch('/api/exits')
      const data = await response.json()
      setExits(data)
    }, 5000)
    
    return () => clearInterval(interval)
  }, [])
  
  return <div>{/* Render exits */}</div>
}
```

#### ✅ AFTER (Correct - Real-time Subscription)
```typescript
// Server Component (page.tsx)
import { getExitRequests } from '@/lib/queries/exits'
import { RealtimeExits } from '@/components/exits/realtime-exits'

export default async function ExitsPage() {
  const { data: exits } = await getExitRequests({ status: 'pending' })
  const schoolId = await getUserSchoolId()
  
  return <RealtimeExits initialExits={exits} schoolId={schoolId} />
}

// Client Component (realtime-exits.tsx)
'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

export function RealtimeExits({ initialExits, schoolId }) {
  const [exits, setExits] = useState(initialExits)
  
  useEffect(() => {
    const supabase = createClient()
    
    const channel = supabase
      .channel('exit_requests')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'exit_requests',
        filter: `school_id=eq.${schoolId}`
      }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setExits(prev => [payload.new, ...prev])
        } else if (payload.eventType === 'UPDATE') {
          setExits(prev => prev.map(exit => 
            exit.id === payload.new.id ? payload.new : exit
          ))
        } else if (payload.eventType === 'DELETE') {
          setExits(prev => prev.filter(exit => exit.id !== payload.old.id))
        }
      })
      .subscribe()
    
    return () => {
      supabase.removeChannel(channel)
    }
  }, [schoolId])
  
  return (
    <div>
      {exits.map(exit => (
        <ExitCard key={exit.id} exit={exit} />
      ))}
    </div>
  )
}
```

### Benefits
- ✅ Real-time updates without polling
- ✅ Initial data from server (fast first load)
- ✅ Efficient WebSocket connection
- ✅ Automatic reconnection
- ✅ School ID filtering

## 🎯 PATTERN 4: DASHBOARD WITH STATS

### Example: Teacher Dashboard

#### ✅ CORRECT IMPLEMENTATION
```typescript
// src/app/dashboard/teacher/page.tsx
import { getTeacherDashboardStats } from '@/lib/queries/dashboard-stats'
import { getStudents } from '@/lib/queries/students'
import { getRecentActivity } from '@/lib/queries/dashboard-stats'
import { TeacherDashboardClient } from './teacher-dashboard-client'

export default async function TeacherDashboardPage() {
  // Fetch all data in parallel
  const [statsResult, studentsResult, activityResult] = await Promise.all([
    getTeacherDashboardStats(),
    getStudents({ active: true }),
    getRecentActivity(10)
  ])
  
  // Handle errors
  if (statsResult.error) {
    return <ErrorDisplay error={statsResult.error} />
  }
  
  // Pass data to client component
  return (
    <TeacherDashboardClient
      stats={statsResult.data}
      students={studentsResult.data}
      recentActivity={activityResult.data}
    />
  )
}

// src/app/dashboard/teacher/teacher-dashboard-client.tsx
'use client'

import { useRealtimeStats } from '@/lib/hooks/use-realtime-stats'

export function TeacherDashboardClient({ stats, students, recentActivity }) {
  // Only use hook for real-time updates
  const liveStats = useRealtimeStats(stats)
  
  return (
    <div>
      <StatsCards stats={liveStats} />
      <StudentsList students={students} />
      <ActivityFeed activities={recentActivity} />
    </div>
  )
}
```

## 🔒 SECURITY PATTERNS

### Always Include school_id

#### ❌ WRONG
```typescript
const { data } = await supabase
  .from('students')
  .select('*') // Exposes ALL schools!
```

#### ✅ CORRECT
```typescript
const schoolId = await getUserSchoolId()

const { data } = await supabase
  .from('students')
  .select('*')
  .eq('school_id', schoolId) // REQUIRED
```

### Never Use service_role in Frontend

#### ❌ WRONG
```typescript
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY // FORBIDDEN!
)
```

#### ✅ CORRECT
```typescript
// Client-side
const supabase = createClient() // Uses anon key

// Server-side
const supabase = await createClient() // Uses cookies + RLS
```

## 📦 COMPLETE EXAMPLE: ATTENDANCE FLOW

### 1. Scanner Page (Client Component)
```typescript
// src/app/dashboard/scanner/page.tsx
'use client'

import { submitAttendanceBulk } from '@/lib/actions/attendance'
import { QRScanner } from '@/components/scanner/qr-scanner'

export default function ScannerPage() {
  const [scans, setScans] = useState([])
  
  async function handleSubmit() {
    const result = await submitAttendanceBulk(scans)
    
    if (result.success) {
      toast.success(`${result.processed} students marked`)
      setScans([])
    } else {
      toast.error(result.error)
    }
  }
  
  return (
    <div>
      <QRScanner onScan={(scan) => setScans(prev => [...prev, scan])} />
      <button onClick={handleSubmit}>Submit Attendance</button>
    </div>
  )
}
```

### 2. Server Action (Write)
```typescript
// src/lib/actions/attendance.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function submitAttendanceBulk(scans: unknown[]) {
  const supabase = await createClient()
  const schoolId = await getUserSchoolId()
  
  // Validate scans
  const validatedScans = AttendanceScanSchema.array().parse(scans)
  
  // Insert into database
  const { data, error } = await supabase
    .from('attendance_logs')
    .insert(validatedScans.map(scan => ({
      ...scan,
      school_id: schoolId,
      scanned_at: new Date().toISOString()
    })))
  
  if (error) {
    return { error: error.message, success: false }
  }
  
  revalidatePath('/dashboard/attendance')
  return { success: true, processed: data.length }
}
```

### 3. Attendance History Page (Server Component)
```typescript
// src/app/history/attendance/page.tsx
import { getAttendanceLogs } from '@/lib/queries/attendance'
import { AttendanceTable } from '@/components/attendance/attendance-table'

export default async function AttendanceHistoryPage({
  searchParams
}: {
  searchParams: { date?: string }
}) {
  const { data: logs } = await getAttendanceLogs({
    startDate: searchParams.date || new Date().toISOString().split('T')[0]
  })
  
  return (
    <div>
      <h1>Attendance History</h1>
      <AttendanceTable logs={logs} />
    </div>
  )
}
```

## 🎯 KEY TAKEAWAYS

1. **Server Components for READ** - Fetch data on server, pass as props
2. **Server Actions for WRITE** - All mutations through server actions
3. **Client Components for REALTIME** - Only for live updates and interactions
4. **Always Filter by school_id** - Multi-tenant security
5. **Never Use service_role** - Frontend uses anon key + RLS
6. **Validate Everything** - Use Zod schemas
7. **Revalidate Cache** - Use `revalidatePath()` after mutations
8. **Type Safety** - Use Database types from schema

---

**Last Updated**: 2026-04-16
**Version**: 1.0.0
