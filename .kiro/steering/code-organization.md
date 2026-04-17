---
inclusion: auto
---

# Code Organization Standards

## File Naming Rules

### ❌ DON'T use prefixes unless absolutely necessary
- ❌ `advanced-calculator.ts`
- ❌ `enhanced-button.tsx`
- ❌ `super-modal.tsx`
- ❌ `custom-hook.ts`

### ✅ DO use simple, clear names
- ✅ `calculator.ts`
- ✅ `button.tsx`
- ✅ `modal.tsx`
- ✅ `use-auth.ts`

**Why?** Companies like NVIDIA, Google, Meta don't add marketing adjectives to code. The code quality speaks for itself.

## File Size Rules

### Maximum Lines Per File
- **Components**: 150 lines max
- **Hooks**: 100 lines max
- **Utils**: 80 lines max
- **Services**: 200 lines max

### When to Split Files

#### ❌ BAD: One giant file
```
src/components/dashboard.tsx (800 lines)
```

#### ✅ GOOD: Split by responsibility
```
src/components/dashboard/
  ├── index.tsx (50 lines - main component)
  ├── header.tsx (40 lines)
  ├── stats.tsx (60 lines)
  ├── chart.tsx (80 lines)
  └── filters.tsx (45 lines)
```

## Directory Structure

### Feature-Based Organization
```
src/features/auth/
  ├── components/
  │   ├── form.tsx
  │   └── button.tsx
  ├── hooks/
  │   ├── use-login.ts
  │   └── use-session.ts
  ├── api/
  │   └── client.ts
  └── types.ts
```

### Shared Code
```
src/lib/
  ├── api/
  ├── hooks/
  ├── utils/
  └── types/
```

## Component Organization

### Split Large Components
```typescript
// ❌ BAD: 500 line component
export function Dashboard() {
  // 500 lines of code...
}

// ✅ GOOD: Split into focused components
export function Dashboard() {
  return (
    <Layout>
      <Header />
      <Stats />
      <Charts />
      <Table />
    </Layout>
  );
}
```

## Hook Organization

### One Hook Per File
```typescript
// ❌ BAD: Multiple hooks in one file
export function useAuth() { }
export function useUser() { }
export function useSession() { }

// ✅ GOOD: Separate files
// use-auth.ts
export function useAuth() { }

// use-user.ts
export function useUser() { }

// use-session.ts
export function useSession() { }
```

## API Organization

### Split by Resource
```
src/lib/api/
  ├── users/
  │   ├── get.ts
  │   ├── create.ts
  │   └── update.ts
  ├── posts/
  │   ├── get.ts
  │   └── create.ts
  └── index.ts (re-exports)
```

## Examples from Big Tech

### Google's Approach
- Simple names: `button.ts`, `dialog.ts`, `menu.ts`
- Small files: 50-150 lines average
- Clear separation: one component = one file

### NVIDIA's Approach
- No marketing prefixes
- Modular architecture
- Each file has ONE clear purpose

### Meta's Approach
- Feature folders
- Colocated tests
- Minimal nesting

## Refactoring Checklist

When you see a file that's too large:

1. **Identify responsibilities** - What does this file do?
2. **Extract components** - Can UI be split?
3. **Extract hooks** - Can logic be separated?
4. **Extract utils** - Can helpers be isolated?
5. **Create index** - Re-export for clean imports

## Import Organization

```typescript
// ✅ GOOD: Clean imports from index
import { Button, Input, Modal } from '@/components/ui';

// ❌ BAD: Deep imports
import { Button } from '@/components/ui/button/button-component';
```

## Summary

- **Simple names** - No prefixes unless needed
- **Small files** - 50-200 lines max
- **One purpose** - Each file does ONE thing
- **Easy to edit** - Find and modify quickly
- **Professional** - Like NVIDIA, Google, Meta
