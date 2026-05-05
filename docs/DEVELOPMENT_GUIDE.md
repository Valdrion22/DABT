# Development Guide

## Overview

This guide covers local development setup, coding standards, testing practices, and contribution workflows for DABT.

---

## Local Development Setup

### Prerequisites

**Required:**
- Node.js 18.x or higher
- npm 9.x or higher
- Git 2.x or higher
- VS Code (recommended) or similar IDE

**Recommended:**
- Supabase CLI
- Vercel CLI
- PostgreSQL client (pgAdmin, DBeaver)

### Initial Setup

**1. Clone Repository**
```bash
git clone https://github.com/your-org/dabt.git
cd dabt
```

**2. Install Dependencies**
```bash
npm install
```

**3. Environment Configuration**

Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Configure environment variables:
```env
# Supabase (Development)
NEXT_PUBLIC_SUPABASE_URL=https://your-dev-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-dev-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-dev-service-role-key

# Turso (Development)
TURSO_DATABASE_URL=libsql://your-dev-db.turso.io
TURSO_AUTH_TOKEN=your-dev-token

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# Development Tools
NEXT_PUBLIC_ENABLE_DEV_TOOLS=true
```

**4. Database Setup**

```bash
# Link to Supabase project
npx supabase link --project-ref your-project-ref

# Push migrations
npx supabase db push

# Seed development data (optional)
npx supabase db seed
```

**5. Start Development Server**

```bash
npm run dev
```

Open http://localhost:3000

---

## Project Structure

### Directory Organization

```
dabt/
├── .ai-docs/              # AI assistant documentation
├── docs/                  # Human documentation
├── public/                # Static assets
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── api/          # API routes
│   │   ├── attendance/   # Attendance pages
│   │   ├── behavior/     # Behavior pages
│   │   ├── dashboard/    # Dashboard pages
│   │   └── ...
│   ├── components/       # React components
│   │   ├── ui/          # shadcn/ui primitives
│   │   ├── common/      # Shared components
│   │   └── ...
│   ├── features/         # Feature modules
│   │   ├── attendance/
│   │   ├── behavior/
│   │   ├── exits/
│   │   └── ...
│   ├── lib/              # Utilities and helpers
│   │   ├── api/         # API utilities
│   │   ├── auth/        # Authentication
│   │   ├── supabase/    # Supabase clients
│   │   └── ...
│   ├── hooks/            # Custom React hooks
│   ├── types/            # TypeScript types
│   ├── contexts/         # React contexts
│   └── styles/           # Global styles
├── supabase/
│   └── migrations/       # Database migrations
├── tests/                # Test files
└── scripts/              # Build/utility scripts
```

### File Naming Conventions

**Components:**
```
kebab-case.tsx          # student-card.tsx
```

**Hooks:**
```
use-feature-name.ts     # use-attendance.ts
```

**Types:**
```
feature.types.ts        # attendance.types.ts
```

**API Routes:**
```
route.ts                # app/api/attendance/scan/route.ts
```

**Tests:**
```
*.test.ts               # student-card.test.tsx
*.test.tsx
```

---

## Coding Standards

### TypeScript

**Strict Mode:**
```typescript
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

**Type Definitions:**
```typescript
// ✅ GOOD: Explicit types
interface Student {
  id: number;
  name: string;
  grade: number;
}

function getStudent(id: number): Promise<Student> {
  // ...
}

// ❌ BAD: Implicit any
function getStudent(id) {
  // ...
}
```

**Avoid `any`:**
```typescript
// ✅ GOOD: Use unknown for truly unknown types
function processData(data: unknown) {
  if (typeof data === 'string') {
    // TypeScript knows data is string here
  }
}

// ❌ BAD: Using any
function processData(data: any) {
  // No type safety
}
```

### React Components

**Server Components (Default):**
```typescript
// app/dashboard/page.tsx
// Server Component by default
export default async function DashboardPage() {
  const data = await fetchData(); // Can use async/await
  
  return <Dashboard data={data} />;
}
```

**Client Components:**
```typescript
// components/attendance-scanner.tsx
'use client'; // Explicit client component

import { useState } from 'react';

export function AttendanceScanner() {
  const [scanning, setScanning] = useState(false);
  
  return (
    <button onClick={() => setScanning(true)}>
      Scan
    </button>
  );
}
```

**Component Structure:**
```typescript
// ✅ GOOD: Well-structured component
interface StudentCardProps {
  student: Student;
  onSelect?: (id: number) => void;
}

export function StudentCard({ student, onSelect }: StudentCardProps) {
  // Hooks at top
  const [expanded, setExpanded] = useState(false);
  
  // Event handlers
  const handleClick = () => {
    setExpanded(!expanded);
    onSelect?.(student.id);
  };
  
  // Render
  return (
    <div onClick={handleClick}>
      <h3>{student.name}</h3>
      {expanded && <StudentDetails student={student} />}
    </div>
  );
}
```

### API Routes

**Protected Handler Pattern:**
```typescript
// app/api/attendance/scan/route.ts
import { protectedHandler } from '@/lib/api/protected-handler';
import { scanAttendanceSchema } from '@/lib/validation/attendance';

export const POST = protectedHandler(async (req, context) => {
  // Parse and validate input
  const body = await req.json();
  const validated = scanAttendanceSchema.parse(body);
  
  // Check permissions
  if (!canAccessStudent(context.user, validated.student_id)) {
    return Response.json(
      { error: 'Unauthorized' },
      { status: 403 }
    );
  }
  
  // Business logic
  const result = await scanAttendance(validated, context);
  
  // Return response
  return Response.json(result);
});
```

### Error Handling

**Consistent Error Format:**
```typescript
// lib/error-handling/api-error.ts
export class APIError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number = 500,
    public details?: any
  ) {
    super(message);
    this.name = 'APIError';
  }
}

// Usage
throw new APIError(
  'Student not found',
  'STUDENT_NOT_FOUND',
  404,
  { student_id: 12345 }
);
```

**Error Boundaries:**
```typescript
// components/error-boundary.tsx
'use client';

import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Error caught by boundary:', error, errorInfo);
    // Log to error tracking service
  }
  
  render() {
    if (this.state.hasError) {
      return this.props.fallback || <ErrorFallback />;
    }
    
    return this.props.children;
  }
}
```

---

## State Management

### Zustand Stores

**Store Definition:**
```typescript
// lib/hooks/use-attendance-store.ts
import { create } from 'zustand';

interface AttendanceState {
  scannedStudents: number[];
  addScannedStudent: (id: number) => void;
  clearScanned: () => void;
}

export const useAttendanceStore = create<AttendanceState>((set) => ({
  scannedStudents: [],
  
  addScannedStudent: (id) =>
    set((state) => ({
      scannedStudents: [...state.scannedStudents, id]
    })),
  
  clearScanned: () =>
    set({ scannedStudents: [] })
}));
```

**Usage:**
```typescript
// components/attendance-scanner.tsx
'use client';

import { useAttendanceStore } from '@/lib/hooks/use-attendance-store';

export function AttendanceScanner() {
  const { scannedStudents, addScannedStudent } = useAttendanceStore();
  
  const handleScan = (studentId: number) => {
    addScannedStudent(studentId);
  };
  
  return (
    <div>
      <p>Scanned: {scannedStudents.length}</p>
      {/* Scanner UI */}
    </div>
  );
}
```

### React Context

**Context for Feature-Scoped State:**
```typescript
// contexts/language-context.tsx
'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'ar' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('ar');
  
  const t = (key: string) => {
    // Translation logic
    return translations[language][key] || key;
  };
  
  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
```

---

## Data Fetching

### Server Components

**Direct Database Access:**
```typescript
// app/dashboard/page.tsx
import { createServerClient } from '@/lib/supabase/server';

export default async function DashboardPage() {
  const supabase = createServerClient();
  
  const { data: students } = await supabase
    .from('students')
    .select('*')
    .eq('is_active', true);
  
  return <Dashboard students={students} />;
}
```

### Client Components

**SWR Pattern:**
```typescript
// hooks/use-students.ts
import useSWR from 'swr';

export function useStudents(grade?: number) {
  const { data, error, mutate } = useSWR(
    grade ? `/api/students?grade=${grade}` : '/api/students',
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true
    }
  );
  
  return {
    students: data,
    isLoading: !error && !data,
    isError: error,
    mutate
  };
}
```

**Optimistic Updates:**
```typescript
// components/student-list.tsx
'use client';

import { useStudents } from '@/hooks/use-students';

export function StudentList() {
  const { students, mutate } = useStudents();
  
  const handleUpdate = async (id: number, updates: Partial<Student>) => {
    // Optimistic update
    mutate(
      students.map(s => s.id === id ? { ...s, ...updates } : s),
      false // Don't revalidate yet
    );
    
    try {
      // API call
      await fetch(`/api/students/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates)
      });
      
      // Revalidate
      mutate();
    } catch (error) {
      // Rollback on error
      mutate();
    }
  };
  
  return (
    <div>
      {students?.map(student => (
        <StudentCard
          key={student.id}
          student={student}
          onUpdate={handleUpdate}
        />
      ))}
    </div>
  );
}
```

---

## Testing

### Unit Tests

**Component Testing:**
```typescript
// components/student-card.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { StudentCard } from './student-card';

describe('StudentCard', () => {
  const mockStudent = {
    id: 1,
    name: 'Ahmed Mohammed',
    grade: 5,
    section: 'A'
  };
  
  it('renders student name', () => {
    render(<StudentCard student={mockStudent} />);
    expect(screen.getByText('Ahmed Mohammed')).toBeInTheDocument();
  });
  
  it('calls onSelect when clicked', () => {
    const onSelect = jest.fn();
    render(<StudentCard student={mockStudent} onSelect={onSelect} />);
    
    fireEvent.click(screen.getByRole('button'));
    expect(onSelect).toHaveBeenCalledWith(1);
  });
});
```

**Hook Testing:**
```typescript
// hooks/use-attendance.test.ts
import { renderHook, act } from '@testing-library/react';
import { useAttendanceStore } from './use-attendance-store';

describe('useAttendanceStore', () => {
  it('adds scanned student', () => {
    const { result } = renderHook(() => useAttendanceStore());
    
    act(() => {
      result.current.addScannedStudent(1);
    });
    
    expect(result.current.scannedStudents).toEqual([1]);
  });
  
  it('clears scanned students', () => {
    const { result } = renderHook(() => useAttendanceStore());
    
    act(() => {
      result.current.addScannedStudent(1);
      result.current.addScannedStudent(2);
      result.current.clearScanned();
    });
    
    expect(result.current.scannedStudents).toEqual([]);
  });
});
```

**API Testing:**
```typescript
// app/api/attendance/scan/route.test.ts
import { POST } from './route';

describe('POST /api/attendance/scan', () => {
  it('scans attendance successfully', async () => {
    const req = new Request('http://localhost/api/attendance/scan', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer valid-token',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        student_id: 1,
        status: 'present',
        period: 1
      })
    });
    
    const response = await POST(req);
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
  });
  
  it('returns 401 for invalid token', async () => {
    const req = new Request('http://localhost/api/attendance/scan', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        student_id: 1,
        status: 'present'
      })
    });
    
    const response = await POST(req);
    expect(response.status).toBe(401);
  });
});
```

### Integration Tests

**E2E with Playwright:**
```typescript
// tests/e2e/attendance.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Attendance Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'teacher@example.com');
    await page.fill('[name="password"]', 'password');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
  });
  
  test('scans student attendance', async ({ page }) => {
    await page.goto('/attendance/scanner');
    
    // Scan QR code (mock)
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('qr-scanned', {
        detail: { studentId: 1 }
      }));
    });
    
    // Verify success message
    await expect(page.locator('.success-message')).toBeVisible();
    await expect(page.locator('.success-message')).toContainText('Attendance recorded');
  });
});
```

### Running Tests

```bash
# Unit tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage

# E2E tests
npm run test:e2e

# E2E in UI mode
npm run test:e2e:ui
```

---

## Database Development

### Creating Migrations

**1. Create Migration File:**
```bash
# Format: YYYYMMDD_description.sql
touch supabase/migrations/20260505_add_student_notes.sql
```

**2. Write Migration:**
```sql
-- supabase/migrations/20260505_add_student_notes.sql

-- Add notes column to students table
ALTER TABLE students
ADD COLUMN notes TEXT;

-- Add index for text search
CREATE INDEX idx_students_notes_search
ON students USING gin(to_tsvector('english', notes));

-- Update RLS policies if needed
CREATE POLICY "Teachers can update student notes"
  ON students FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users
      WHERE id = auth.uid() AND role IN ('teacher', 'admin')
    )
  );
```

**3. Test Migration:**
```bash
# Apply migration locally
npx supabase db push

# Verify changes
npx supabase db diff
```

**4. Create Rollback Script:**
```sql
-- supabase/migrations/20260505_add_student_notes_rollback.sql

-- Remove notes column
ALTER TABLE students
DROP COLUMN notes;

-- Drop index
DROP INDEX idx_students_notes_search;

-- Drop policy
DROP POLICY "Teachers can update student notes" ON students;
```

### Type Generation

**Generate TypeScript Types:**
```bash
# Generate types from database
npx supabase gen types typescript --local > src/types/database.types.ts
```

**Usage:**
```typescript
// types/database.types.ts (generated)
export interface Database {
  public: {
    Tables: {
      students: {
        Row: {
          id: number;
          name: string;
          grade: number;
          // ...
        };
        Insert: {
          id?: number;
          name: string;
          grade: number;
          // ...
        };
        Update: {
          id?: number;
          name?: string;
          grade?: number;
          // ...
        };
      };
    };
  };
}

// Usage in code
import { Database } from '@/types/database.types';

type Student = Database['public']['Tables']['students']['Row'];
type StudentInsert = Database['public']['Tables']['students']['Insert'];
```

---

## Debugging

### VS Code Configuration

**.vscode/launch.json:**
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev"
    },
    {
      "name": "Next.js: debug client-side",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:3000"
    }
  ]
}
```

### Debug Logging

```typescript
// lib/logger.ts
export const logger = {
  debug: (message: string, meta?: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEBUG] ${message}`, meta);
    }
  },
  
  info: (message: string, meta?: any) => {
    console.log(`[INFO] ${message}`, meta);
  },
  
  warn: (message: string, meta?: any) => {
    console.warn(`[WARN] ${message}`, meta);
  },
  
  error: (message: string, error?: Error, meta?: any) => {
    console.error(`[ERROR] ${message}`, error, meta);
  }
};

// Usage
logger.debug('Scanning attendance', { studentId: 123 });
```

### React DevTools

**Enable in Development:**
```typescript
// app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        {process.env.NODE_ENV === 'development' && (
          <script src="http://localhost:8097"></script>
        )}
      </body>
    </html>
  );
}
```

---

## Performance Optimization

### Bundle Analysis

```bash
# Analyze bundle size
npm run build
npm run analyze
```

### Code Splitting

**Dynamic Imports:**
```typescript
// ✅ GOOD: Dynamic import for heavy component
import dynamic from 'next/dynamic';

const QRScanner = dynamic(() => import('@/components/qr-scanner'), {
  loading: () => <Spinner />,
  ssr: false // Client-side only
});

export function AttendancePage() {
  return (
    <div>
      <QRScanner />
    </div>
  );
}
```

### Image Optimization

```typescript
// ✅ GOOD: Next.js Image component
import Image from 'next/image';

export function StudentPhoto({ src, alt }: { src: string; alt: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={200}
      height={200}
      quality={85}
      placeholder="blur"
      blurDataURL="data:image/jpeg;base64,..."
    />
  );
}
```

### Memoization

```typescript
// ✅ GOOD: Memoize expensive computations
import { useMemo } from 'react';

export function StudentList({ students }: { students: Student[] }) {
  const sortedStudents = useMemo(() => {
    return students.sort((a, b) => a.name.localeCompare(b.name));
  }, [students]);
  
  return (
    <div>
      {sortedStudents.map(student => (
        <StudentCard key={student.id} student={student} />
      ))}
    </div>
  );
}
```

---

## Git Workflow

### Branch Strategy

**Main Branches:**
- `main` - Production code
- `develop` - Development integration
- `staging` - Pre-production testing

**Feature Branches:**
```bash
# Create feature branch
git checkout -b feature/attendance-scanner

# Work on feature
git add .
git commit -m "feat: add QR code scanner"

# Push to remote
git push origin feature/attendance-scanner

# Create pull request
```

### Commit Messages

**Conventional Commits:**
```
feat: add new feature
fix: bug fix
docs: documentation changes
style: formatting changes
refactor: code refactoring
test: add tests
chore: maintenance tasks
perf: performance improvements
ci: CI/CD changes
```

**Examples:**
```bash
git commit -m "feat: add attendance audit logging"
git commit -m "fix: resolve QR scanner camera permissions"
git commit -m "docs: update API documentation"
git commit -m "refactor: extract attendance logic to service"
```

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No new warnings
- [ ] Tests pass locally
```

---

## Common Tasks

### Adding a New Feature

**1. Create Feature Directory:**
```bash
mkdir -p src/features/new-feature
mkdir -p src/features/new-feature/components
mkdir -p src/features/new-feature/hooks
mkdir -p src/features/new-feature/types
```

**2. Define Types:**
```typescript
// src/features/new-feature/types/index.ts
export interface NewFeature {
  id: string;
  name: string;
  // ...
}
```

**3. Create Components:**
```typescript
// src/features/new-feature/components/feature-card.tsx
export function FeatureCard({ feature }: { feature: NewFeature }) {
  return <div>{feature.name}</div>;
}
```

**4. Add API Route:**
```typescript
// app/api/new-feature/route.ts
import { protectedHandler } from '@/lib/api/protected-handler';

export const GET = protectedHandler(async (req, context) => {
  // Implementation
});
```

**5. Create Page:**
```typescript
// app/new-feature/page.tsx
export default function NewFeaturePage() {
  return <div>New Feature</div>;
}
```

**6. Add Tests:**
```typescript
// src/features/new-feature/components/feature-card.test.tsx
describe('FeatureCard', () => {
  it('renders feature name', () => {
    // Test implementation
  });
});
```

**7. Update Documentation:**
```markdown
# docs/FEATURES.md
## New Feature
Description of new feature...
```

---

## Troubleshooting

### Common Development Issues

**1. Port Already in Use:**
```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
PORT=3001 npm run dev
```

**2. Module Not Found:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**3. TypeScript Errors:**
```bash
# Regenerate types
npx supabase gen types typescript --local > src/types/database.types.ts

# Clear Next.js cache
rm -rf .next
npm run dev
```

**4. Database Connection:**
```bash
# Check Supabase status
npx supabase status

# Restart Supabase
npx supabase stop
npx supabase start
```

---

## Resources

### Documentation
- [Next.js Docs](https://nextjs.org/docs)
- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Supabase Docs](https://supabase.com/docs)

### Tools
- [VS Code](https://code.visualstudio.com/)
- [React DevTools](https://react.dev/learn/react-developer-tools)
- [Supabase Studio](https://supabase.com/docs/guides/platform/studio)

### Community
- [Next.js Discord](https://nextjs.org/discord)
- [Supabase Discord](https://discord.supabase.com/)

---

**Document Version**: 1.0  
**Last Updated**: 2026-05-05  
**Maintained By**: Scientific Innovation and Research Department, Muscat Directorate
