# Adding Features

## Adding a New Feature

1. Create feature directory in `src/features/[feature-name]/`
2. Add feature-specific components and hooks
3. Create API routes in `src/app/api/[feature-name]/`
4. Use `protectedHandler` for authenticated endpoints
5. Add types in feature directory or `src/types/`
6. Add navigation entry if user-facing

## Adding a New API Endpoint

```typescript
// src/app/api/feature/action/route.ts
import { protectedHandler } from '@/lib/api/protected-handler';

export const POST = protectedHandler(async (req, context) => {
  const { school_id, user_id, role } = context;
  
  // Your logic here
  const body = await req.json();
  const result = await someOperation(body, school_id);
  
  return Response.json({ success: true, data: result });
}, {
  requiredRoles: ['teacher', 'principal']  // Optional role check
});
```

### Protected Handler Context

`context` object contains:
- `user` - Full user object from database
- `user_id` - User UUID
- `school_id` - School UUID (for multi-tenancy)
- `role` - User role
- `person_id` - Person ID (for teachers/students)

## Adding a New Component

```typescript
// src/features/feature-name/components/my-component.tsx
'use client';  // Only if interactivity needed

import { useLanguage } from '@/contexts/language-context';

interface MyComponentProps {
  studentId: string;
  onComplete?: () => void;
}

export function MyComponent({ studentId, onComplete }: MyComponentProps) {
  const { language } = useLanguage();
  
  return (
    <div>
      {/* Component content */}
    </div>
  );
}
```

## Adding a New Zustand Store

```typescript
// src/lib/hooks/use-feature-store.ts
import { create } from 'zustand';

interface FeatureState {
  data: any[];
  isLoading: boolean;
  setData: (data: any[]) => void;
  setLoading: (loading: boolean) => void;
}

export const useFeatureStore = create<FeatureState>((set) => ({
  data: [],
  isLoading: false,
  setData: (data) => set({ data }),
  setLoading: (isLoading) => set({ isLoading }),
}));

// Usage in component
const data = useFeatureStore((s) => s.data);
const setData = useFeatureStore((s) => s.setData);
```

## Adding a New Page

```typescript
// src/app/dashboard/feature/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { FeatureClient } from './feature-client';

export default async function FeaturePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect('/login');
  
  const { data: userData } = await supabase
    .from('users')
    .select('school_id, role')
    .eq('id', user.id)
    .single();
  
  if (!userData) redirect('/login');
  
  return <FeatureClient schoolId={userData.school_id} role={userData.role} />;
}
```

## Adding Database Types

```typescript
// src/types/feature.types.ts
export interface FeatureRecord {
  id: string;
  school_id: string;
  created_at: string;
  updated_at: string;
  // ... other fields
}

export interface FeatureCreateInput {
  // Fields for creating new record
}

export interface FeatureUpdateInput {
  // Fields for updating record
}
```

## Feature Module Structure

```
src/features/feature-name/
├── components/
│   ├── feature-list.tsx
│   ├── feature-form.tsx
│   └── feature-card.tsx
├── hooks/
│   ├── use-feature-query.ts
│   └── use-feature-mutation.ts
├── types/
│   └── feature.types.ts
├── utils/
│   └── feature-helpers.ts
└── index.ts  # Export public API
```
