# Architecture

## High-Level Structure

```
Next.js 15 App Router
├── API Routes (src/app/api/)
│   └── Feature-based endpoints (attendance, exits, health-cards, referrals)
├── Page Routes (src/app/dashboard/, src/app/login/)
└── Server/Client Components with RSC

State Management
├── Zustand stores (src/lib/hooks/) - Global state
└── React Context (src/contexts/) - Component-level state

Feature Modules (src/features/)
├── Self-contained feature directories
├── Contains components, hooks, types per feature
└── Examples: attendance, exits, health-cards, referrals, scanner

Shared Utilities (src/lib/)
├── API helpers & protected route handlers
├── Database queries & operations
├── Authentication & authorization
├── Caching & optimization
└── Error handling & utilities
```

## Key Architectural Decisions

### 1. Feature-based Organization
Code organized by feature (attendance, exits, health-cards) not by technical layer. Each feature directory contains components, types, utilities.

### 2. Supabase Backend
PostgreSQL with Row-Level Security (RLS) policies. Users only access school-scoped data. JWT auth.

### 3. Server Components by Default
Next.js 15 React Server Components (RSC) for performance. Client components only where interactivity needed (marked `'use client'`).

### 4. Protected API Routes
`src/lib/api/protected-handler.ts` wraps all API routes requiring auth. Handles JWT validation + school/user context automatically.

### 5. Multi-language Support
Full Arabic (RTL) + English via `src/contexts/language-context.tsx`. Preference in localStorage.

### 6. Role-Based Access Control (RBAC)
Enforced at database (RLS policies) + application level. Roles: principal, vice_principal, teacher, attendance_officer, leadership, health_officer, student, parent.

## API Pattern

All protected API routes follow this:

```typescript
// src/app/api/feature/[action]/route.ts
import { protectedHandler } from '@/lib/api/protected-handler';

export const POST = protectedHandler(async (req, context) => {
  // context.user, context.school_id automatically available
  // User auth & school context pre-validated
  return Response.json(data);
});
```

## Data Flow

```
User Request
    ↓
Middleware (auth check)
    ↓
API Route (protectedHandler)
    ↓
Database Query (RLS filtered by school_id)
    ↓
Response
```

## Security Layers

1. **Middleware** - JWT validation on all protected routes
2. **RLS Policies** - Database-level school isolation
3. **Protected Handler** - Application-level auth + role checks
4. **Type Safety** - TypeScript + Zod validation
