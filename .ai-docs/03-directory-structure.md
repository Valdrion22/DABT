# Directory Structure

## `src/app/` - Next.js 15 App Router

- **api/** - API endpoints organized by feature
- **auth/** - Authentication pages (login, register)
- **dashboard/** - Main app interface with role-based sub-routes
  - `attendance/`, `exits/`, `behavior/`, `health-cards/`, `reports/`
- **login/** - Login interface
- **layout.tsx** - Root layout with global providers

## `src/features/` - Feature Modules

Self-contained features with own components, hooks, types:

- `attendance/` - Check-in/attendance scanning
- `attendance-officer/` - Dedicated attendance officer interface
- `exits/` - Exit pass management and tracking
- `health-cards/` - Medical card administration
- `referrals/` - Student referral system
- `scanner/` - QR code scanner
- `student-affairs/` - Student profile and affairs management
- `behavior/` - Behavior tracking and incident management
- `print/` - Card printing system

## `src/lib/` - Core Utilities

- **api/** - API helpers, protected routes, rate limiting, query optimization
- **auth/** - Authentication, identity parsing, role management
- **attendance/** - Attendance session logic
- **cache/** - Caching strategies
- **error-handling/** - Error utilities
- **exits/** - Exit management logic
- **health-cards/** - Health card utilities
- **hooks/** - Zustand stores (state management)
- **actions/** - Server actions
- **constants/** - App constants and configurations
- **env.ts** - Environment variable validation (loaded at startup)

## `src/components/` - Shared React Components

- **common/** - Reusable UI components
- **ui/** - shadcn/ui components
- **layout/** - Layout components
- **navigation/** - Navigation UI
- **shell/** - App shell/main layout
- **smart/** - Intelligent components with built-in logic
- **teacher/** - Teacher-specific components
- **landing/** - Landing page components

## `src/types/` - TypeScript Definitions

Database schema types, API response types, shared interfaces.

## `src/hooks/` - Custom React Hooks

Query hooks, form hooks, Zustand store hooks.

## `src/contexts/` - React Context Providers

- **language-context.tsx** - Multi-language support (Arabic/English)
- Other component-level state contexts

## File Naming Conventions

- **Components:** `kebab-case.tsx` (e.g., `student-card.tsx`)
- **Hooks:** `use-feature-name.ts` (e.g., `use-attendance.ts`)
- **Types:** `feature.types.ts` (e.g., `attendance.types.ts`)
- **API Routes:** `route.ts` in feature directory
- **Tests:** `*.test.ts` or `*.test.tsx`
