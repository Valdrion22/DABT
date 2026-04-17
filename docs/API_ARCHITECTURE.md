# API Architecture - Production Grade

**Style:** NVIDIA/Vercel/Linear - Clean, modular, no prefixes  
**Pattern:** Hybrid (React Query + Server Actions)

---

## 📁 Structure

```
src/lib/
├── data/              # React Query hooks (reads)
│   ├── index.ts       # Central export
│   ├── students.ts    # Student queries
│   ├── attendance.ts  # Attendance queries
│   ├── behavior.ts    # Behavior queries
│   └── exits.ts       # Exit queries
│
├── mutations/         # Server actions (writes)
│   ├── index.ts       # Central export
│   ├── students.ts    # Student mutations
│   └── behavior.ts    # Behavior mutations
│
└── supabase/          # Database client
    ├── client.ts      # Client-side
    └── server.ts      # Server-side
```

---

## 🎯 Usage

### Reading Data (React Query)

```typescript
'use client';
import { useStudents, useStudent } from '@/lib/data';

function StudentList() {
  const { data: students, isLoading } = useStudents({
    grade: '10',
    section: 'A'
  });
  
  if (isLoading) return <Loading />;
  
  return <List items={students} />;
}
```

### Writing Data (Server Actions)

```typescript
'use client';
import { updateStudent } from '@/lib/mutations';
import { useUpdateStudent } from '@/lib/data';

function StudentForm() {
  const mutation = useUpdateStudent();
  
  async function handleSubmit(formData: FormData) {
    mutation.mutate({
      id: studentId,
      updates: { full_name_ar: formData.get('name') }
    });
  }
  
  return <form action={handleSubmit}>...</form>;
}
```

---

## ✅ Benefits

1. **Clean imports** - No prefixes, just `useStudents`
2. **Small files** - Each file < 200 lines
3. **Type-safe** - Full TypeScript
4. **Cached** - React Query handles caching
5. **Validated** - Server actions use Zod
6. **Real-time ready** - Easy to add subscriptions

---

## 🔄 Migration Path

### Old (Deprecated)
```typescript
import { useTeacherStats } from '@/hooks/use-teacher-data';
```

### New (Production)
```typescript
import { useStudents } from '@/lib/data';
```

---

## 📝 Rules

1. **Reads** → `/lib/data/` (React Query hooks)
2. **Writes** → `/lib/mutations/` (Server actions)
3. **No prefixes** → Just `useStudents`, not `useStudentsQuery`
4. **Small files** → Max 200 lines per file
5. **Central exports** → Import from `/lib/data` or `/lib/mutations`

---

## 🚀 Next Steps

1. Migrate components to use new hooks
2. Delete old `/lib/api/server/` structure
3. Remove deprecated hooks
4. Add real-time subscriptions where needed
