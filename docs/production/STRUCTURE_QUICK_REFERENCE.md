# 📚 DABT v2 - Structure Quick Reference

## 🎯 Where to Put New Code

### 🔐 Authentication Pages
```
app/(auth)/
├── login/page.tsx          ← Login page
├── register/page.tsx       ← Registration page
└── layout.tsx              ← Auth layout (optional)
```

### 📊 Dashboard Pages
```
app/(dashboard)/
├── page.tsx                ← Main dashboard
├── layout.tsx              ← Dashboard layout
│
├── principal/              ← Principal-specific pages
│   ├── page.tsx
│   ├── analytics/
│   ├── students/
│   ├── teachers/
│   └── settings/
│
├── teacher/                ← Teacher-specific pages
│   ├── page.tsx
│   ├── attendance/
│   ├── behavior/
│   ├── exit-requests/
│   └── schedule/
│
├── attendance/             ← Shared attendance features
├── behavior/               ← Shared behavior features
├── exit-requests/          ← Shared exit request features
├── students/               ← Student management
├── classes/                ← Class management
├── schedule/               ← Schedule management
├── alerts/                 ← Alerts & notifications
└── settings/               ← Settings
```

### 🎨 UI Components
```
components/
├── ui/                     ← shadcn/ui components
│   ├── button.tsx
│   ├── card.tsx
│   ├── dialog.tsx
│   └── ...
│
├── dashboard/              ← Dashboard-specific components
│   ├── stats-card.tsx
│   ├── quick-actions.tsx
│   └── ...
│
├── attendance/             ← Attendance components
│   ├── scanner.tsx
│   ├── attendance-list.tsx
│   └── ...
│
├── behavior/               ← Behavior components
│   ├── incident-form.tsx
│   ├── severity-badge.tsx
│   └── ...
│
├── exit-requests/          ← Exit request components
│   ├── request-form.tsx
│   ├── approval-card.tsx
│   └── ...
│
├── students/               ← Student components
│   ├── student-card.tsx
│   ├── student-list.tsx
│   └── ...
│
├── classes/                ← Class components
│   ├── class-card.tsx
│   ├── class-roster.tsx
│   └── ...
│
├── schedule/               ← Schedule components
│   ├── calendar.tsx
│   ├── period-card.tsx
│   └── ...
│
└── shared/                 ← Shared/common components
    ├── header.tsx
    ├── sidebar.tsx
    ├── loading.tsx
    └── ...
```

### ⚡ Server Actions
```
actions/
├── attendance.ts           ← Attendance actions
│   ├── markAttendance()
│   ├── getAttendanceLog()
│   └── ...
│
├── behavior.ts             ← Behavior actions
│   ├── createIncident()
│   ├── updateIncident()
│   └── ...
│
├── exit-requests.ts        ← Exit request actions
│   ├── createExitRequest()
│   ├── approveExitRequest()
│   └── ...
│
├── students.ts             ← Student actions
│   ├── getStudents()
│   ├── getStudentById()
│   └── ...
│
└── schedule.ts             ← Schedule actions
    ├── getCurrentPeriod()
    ├── getSchedule()
    └── ...
```

### 🪝 Custom Hooks
```
hooks/
├── use-auth.ts             ← Authentication hook
├── use-realtime.ts         ← Real-time subscriptions
├── use-school.ts           ← School context
├── use-attendance.ts       ← Attendance logic
├── use-behavior.ts         ← Behavior logic
└── ...
```

### 📦 Library Code
```
lib/
├── supabase/
│   ├── client.ts           ← Client-side Supabase
│   ├── server.ts           ← Server-side Supabase
│   └── queries.ts          ← Reusable queries
│
├── utils/
│   ├── date.ts             ← Date utilities
│   ├── format.ts           ← Formatting utilities
│   └── ...
│
├── constants/
│   ├── roles.ts            ← Role constants
│   ├── periods.ts          ← Period constants
│   └── ...
│
└── schemas/
    ├── attendance.ts       ← Zod schemas
    ├── behavior.ts
    └── ...
```

### 📝 Type Definitions
```
types/
├── database.ts             ← Supabase database types
├── user.ts                 ← User types
├── school.ts               ← School types
├── attendance.ts           ← Attendance types
├── behavior.ts             ← Behavior types
└── ...
```

---

## 🔄 Import Patterns

### ✅ Correct Imports
```typescript
// Components
import { Button } from '@/components/ui/button'
import { StatsCard } from '@/components/dashboard/stats-card'

// Actions
import { markAttendance } from '@/actions/attendance'
import { createIncident } from '@/actions/behavior'

// Hooks
import { useAuth } from '@/hooks/use-auth'
import { useRealtime } from '@/hooks/use-realtime'

// Lib
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils/date'

// Types
import type { User } from '@/types/user'
import type { School } from '@/types/school'
```

### ❌ Incorrect Imports
```typescript
// Don't use src/ prefix
import { Button } from '@/src/components/ui/button'  // ❌

// Don't use relative paths for cross-module imports
import { Button } from '../../../components/ui/button'  // ❌

// Don't import from index files that don't exist
import { markAttendance } from '@/actions'  // ❌ (unless you have index.ts)
```

---

## 🎯 File Naming Conventions

### Pages
- `page.tsx` - Route page
- `layout.tsx` - Route layout
- `loading.tsx` - Loading state
- `error.tsx` - Error boundary
- `not-found.tsx` - 404 page

### Components
- `kebab-case.tsx` - Component files
- `PascalCase` - Component names
- Example: `stats-card.tsx` exports `StatsCard`

### Actions
- `kebab-case.ts` - Action files
- `camelCase` - Function names
- Example: `attendance.ts` exports `markAttendance()`

### Hooks
- `use-kebab-case.ts` - Hook files
- `useCamelCase` - Hook names
- Example: `use-auth.ts` exports `useAuth()`

### Types
- `kebab-case.ts` - Type files
- `PascalCase` - Type names
- Example: `user.ts` exports `User` type

---

## 🚀 Common Patterns

### Server Component with Data Fetching
```typescript
// app/(dashboard)/students/page.tsx
import { getStudents } from '@/actions/students'
import { StudentList } from '@/components/students/student-list'

export default async function StudentsPage() {
  const students = await getStudents()
  
  return (
    <div>
      <h1>Students</h1>
      <StudentList students={students} />
    </div>
  )
}
```

### Client Component with Hook
```typescript
// components/attendance/scanner.tsx
'use client'

import { useAttendance } from '@/hooks/use-attendance'
import { Button } from '@/components/ui/button'

export function Scanner() {
  const { markPresent, isLoading } = useAttendance()
  
  return (
    <Button onClick={markPresent} disabled={isLoading}>
      Mark Present
    </Button>
  )
}
```

### Server Action
```typescript
// actions/attendance.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function markAttendance(studentId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('attendance')
    .insert({ student_id: studentId, status: 'present' })
  
  if (error) throw error
  
  revalidatePath('/dashboard/attendance')
  return data
}
```

### Custom Hook
```typescript
// hooks/use-attendance.ts
'use client'

import { useState } from 'react'
import { markAttendance } from '@/actions/attendance'

export function useAttendance() {
  const [isLoading, setIsLoading] = useState(false)
  
  const markPresent = async (studentId: string) => {
    setIsLoading(true)
    try {
      await markAttendance(studentId)
    } finally {
      setIsLoading(false)
    }
  }
  
  return { markPresent, isLoading }
}
```

---

## 📋 Checklist for New Features

When adding a new feature:

- [ ] Create page in `app/(dashboard)/[feature]/`
- [ ] Create components in `components/[feature]/`
- [ ] Create actions in `actions/[feature].ts`
- [ ] Create hooks in `hooks/use-[feature].ts`
- [ ] Create types in `types/[feature].ts`
- [ ] Add Supabase queries to `lib/supabase/queries.ts`
- [ ] Add RLS policies in Supabase
- [ ] Test with real data (NO MOCK DATA)
- [ ] Verify role-based access
- [ ] Update documentation

---

## 🔗 Related Documents

- `ARCHITECTURE_GUIDE.md` - Full architecture rules
- `RESTRUCTURING_PLAN.md` - Migration plan
- `SUPABASE_INTEGRATION_PLAN.md` - Backend integration

---

**Last Updated**: 2026-04-16
