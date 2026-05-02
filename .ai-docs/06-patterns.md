# Code Patterns & Conventions

## Error Handling

- Centralized error handling in `src/lib/error-handling/`
- API routes throw errors (handled by `protectedHandler`)
- Always include meaningful error messages + error codes

```typescript
throw new Error('Student not found', { cause: { code: 'STUDENT_NOT_FOUND' } });
```

## Database Queries

- All queries filtered by `school_id` for multi-tenancy
- Use Row-Level Security (RLS) policies for data isolation
- Queries in `src/lib/*` should be composable and reusable

```typescript
const { data } = await supabase
  .from('students')
  .select('*')
  .eq('school_id', school_id)  // Always filter by school
  .eq('is_active', true);
```

## Components

- Use `'use client'` sparingly - prefer Server Components
- Feature components live in `src/features/[feature]/`
- Reusable UI components go in `src/components/`
- Props should be typed explicitly

```typescript
// Server Component (default)
export default async function StudentList() {
  const students = await fetchStudents();
  return <div>{/* ... */}</div>;
}

// Client Component (only when needed)
'use client';
export function InteractiveButton() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

## State Management

- **Zustand stores** in `src/lib/hooks/` for global state
- **React Context** for feature-level state
- Avoid prop drilling - use context or stores for shared state

```typescript
// Zustand store
import { create } from 'zustand';

export const useAttendanceStore = create((set) => ({
  session: null,
  setSession: (session) => set({ session }),
}));

// Usage
const session = useAttendanceStore((s) => s.session);
```

## Types

- Define API response types in `src/types/`
- Use `Zod` for runtime schema validation on API boundaries
- Database types auto-generated or manually defined in `src/types/database.ts`

```typescript
import { z } from 'zod';

const StudentSchema = z.object({
  id: z.string().uuid(),
  full_name_ar: z.string(),
  grade: z.number(),
});

type Student = z.infer<typeof StudentSchema>;
```

## Code Organization

- Keep feature logic self-contained in `src/features/`
- Shared utilities belong in `src/lib/`
- Components in `src/components/` should be dumb/presentational
- Use index files to control exports and reduce coupling

## Multi-Language Support

```typescript
import { useLanguage } from '@/contexts/language-context';

export function MyComponent() {
  const { language, t } = useLanguage();
  
  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {language === 'ar' ? 'نص عربي' : 'English text'}
    </div>
  );
}
```

## Naming Conventions

- **Components:** PascalCase (`StudentCard.tsx`)
- **Files:** kebab-case (`student-card.tsx`)
- **Hooks:** camelCase with `use` prefix (`useAttendance`)
- **Constants:** UPPER_SNAKE_CASE (`MAX_STUDENTS`)
- **Types/Interfaces:** PascalCase (`StudentProfile`)
