# 🏗️ Source Directory Restructuring Plan

**Date:** 2026-04-16  
**Phase:** Source Code Organization  
**Goal:** Clean, scalable, feature-based architecture

---

## 🔍 Current State Analysis

### File Counts
```
Total files in src/: 353 files

app/          84 files  (Next.js routes)
components/   158 files (React components)
hooks/        13 files  (React hooks)
lib/          94 files  (Core library)
styles/       1 file    (Global styles)
types/        2 files   (TypeScript types)
workers/      1 file    (Web workers)
```

### Issues Identified

#### 1. Duplicate Directories ❌
```
❌ src/hooks/          (13 files)
❌ src/lib/hooks/      (6 files)
   → Need to consolidate

❌ src/types/          (2 files)
❌ src/lib/types/      (6 files)
   → Need to consolidate
```

#### 2. Deprecated Code ❌
```
❌ src/lib/data-provider/  (deprecated - needs deletion)
```

#### 3. Poor Component Organization ❌
```
❌ Flat structure in components/
❌ No clear feature grouping
❌ Mixed concerns (behavior, exits, students, etc.)
```

#### 4. Inconsistent Naming ❌
```
❌ Some use kebab-case: find-student/
❌ Some use camelCase: lessonSwap/
❌ Some use PascalCase: components/
```

#### 5. Scattered Utilities ❌
```
❌ Utils in multiple places
❌ No clear organization
❌ Hard to find specific utilities
```

---

## ✅ Target Structure

### New `/src` Organization

```
src/
├── app/                          # Next.js 15 App Router
│   ├── (auth)/                   # Auth route group
│   │   ├── login/
│   │   └── layout.tsx
│   │
│   ├── (dashboard)/              # Dashboard route group
│   │   ├── dashboard/
│   │   │   ├── (features)/       # Feature routes
│   │   │   │   ├── attendance/
│   │   │   │   ├── behavior/
│   │   │   │   ├── exits/
│   │   │   │   ├── students/
│   │   │   │   ├── scanner/
│   │   │   │   └── settings/
│   │   │   ├── teacher/          # Role-specific
│   │   │   ├── principal/        # Role-specific
│   │   │   ├── page.tsx          # Main dashboard
│   │   │   └── layout.tsx
│   │   └── layout.tsx            # Dashboard layout
│   │
│   ├── (public)/                 # Public pages
│   │   ├── privacy/
│   │   ├── terms/
│   │   └── layout.tsx
│   │
│   ├── api/                      # API routes
│   │   └── health/
│   │
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── features/                     # Feature modules (NEW!)
│   ├── attendance/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── behavior/
│   │   ├── components/
│   │   │   ├── wizard/
│   │   │   ├── incident-card.tsx
│   │   │   └── severity-badge.tsx
│   │   ├── hooks/
│   │   │   ├── use-behavior-data.ts
│   │   │   └── use-behavior-summary.ts
│   │   ├── types/
│   │   │   └── behavior.ts
│   │   └── utils/
│   │       └── severity-calculator.ts
│   │
│   ├── exits/
│   │   ├── components/
│   │   │   ├── wizard/
│   │   │   ├── exit-card.tsx
│   │   │   └── status-badge.tsx
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── students/
│   │   ├── components/
│   │   │   ├── student-card.tsx
│   │   │   ├── student-list-item.tsx
│   │   │   └── student-profile-modal.tsx
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── scanner/
│   │   ├── components/
│   │   │   ├── camera/
│   │   │   ├── dock/
│   │   │   ├── overlays/
│   │   │   └── sheets/
│   │   ├── hooks/
│   │   │   ├── use-camera-composer.ts
│   │   │   ├── use-scanner-dock.ts
│   │   │   └── use-qr-decoder.ts
│   │   ├── types/
│   │   └── utils/
│   │
│   └── auth/
│       ├── components/
│       ├── hooks/
│       ├── types/
│       └── utils/
│
├── components/                   # Shared components
│   ├── layout/
│   │   ├── header/
│   │   ├── sidebar/
│   │   ├── footer/
│   │   └── dashboard-shell/
│   │
│   ├── navigation/
│   │   ├── nav-bar.tsx
│   │   ├── breadcrumbs.tsx
│   │   └── tabs.tsx
│   │
│   ├── ui/                       # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   └── ...
│   │
│   ├── shared/                   # Common components
│   │   ├── loading-spinner.tsx
│   │   ├── error-boundary.tsx
│   │   ├── empty-state.tsx
│   │   └── data-table.tsx
│   │
│   └── decorative/               # Visual elements
│       └── background-blobs.tsx
│
├── lib/                          # Core library
│   ├── api/
│   │   ├── client/               # Client-side API
│   │   │   ├── hooks/            # React Query hooks
│   │   │   └── fetchers/         # Fetch functions
│   │   │
│   │   └── server/               # Server-side API
│   │       ├── queries/          # Read operations
│   │       │   ├── attendance.ts
│   │       │   ├── behavior.ts
│   │       │   ├── exits.ts
│   │       │   └── students.ts
│   │       │
│   │       └── mutations/        # Write operations (actions)
│   │           ├── attendance.ts
│   │           ├── behavior.ts
│   │           ├── exits.ts
│   │           └── students.ts
│   │
│   ├── database/
│   │   ├── client.ts             # Supabase client
│   │   ├── server.ts             # Server client
│   │   ├── types.ts              # Database types
│   │   └── schemas/              # Zod schemas
│   │       ├── attendance.ts
│   │       ├── behavior.ts
│   │       ├── exits.ts
│   │       └── students.ts
│   │
│   ├── auth/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   ├── session.ts
│   │   └── permissions.ts
│   │
│   ├── i18n/
│   │   ├── config.ts
│   │   ├── translations/
│   │   └── use-translation.ts
│   │
│   ├── services/                 # Business logic
│   │   ├── attendance.service.ts
│   │   ├── behavior.service.ts
│   │   ├── exits.service.ts
│   │   └── students.service.ts
│   │
│   ├── stores/                   # State management
│   │   ├── auth.store.ts
│   │   ├── ui.store.ts
│   │   └── scanner.store.ts
│   │
│   ├── utils/                    # Utilities
│   │   ├── date/
│   │   │   ├── format.ts
│   │   │   ├── parse.ts
│   │   │   └── calculations.ts
│   │   │
│   │   ├── format/
│   │   │   ├── name.ts
│   │   │   ├── number.ts
│   │   │   └── text.ts
│   │   │
│   │   ├── validation/
│   │   │   ├── schemas.ts
│   │   │   └── rules.ts
│   │   │
│   │   └── helpers/
│   │       ├── array.ts
│   │       ├── object.ts
│   │       └── string.ts
│   │
│   ├── config/
│   │   ├── app.ts
│   │   ├── routes.ts
│   │   └── constants.ts
│   │
│   └── errors/
│       ├── types.ts
│       └── handlers.ts
│
├── hooks/                        # Global React hooks
│   ├── use-auth.ts
│   ├── use-theme.ts
│   ├── use-media-query.ts
│   ├── use-online-status.ts
│   └── use-keyboard-shortcut.ts
│
├── types/                        # Global TypeScript types
│   ├── models/
│   │   ├── user.ts
│   │   ├── school.ts
│   │   └── common.ts
│   │
│   ├── api/
│   │   ├── requests.ts
│   │   └── responses.ts
│   │
│   └── ui/
│       └── components.ts
│
├── styles/                       # Global styles
│   ├── globals.css
│   └── themes/
│
└── workers/                      # Web Workers
    └── qr-decoder.worker.ts
```

---

## 📋 Restructuring Tasks

### Phase 1: Create New Structure (15 min)

```bash
# Create features directory
mkdir -p src/features/{attendance,behavior,exits,students,scanner,auth}/{components,hooks,types,utils}

# Create organized lib structure
mkdir -p src/lib/api/{client/{hooks,fetchers},server/{queries,mutations}}
mkdir -p src/lib/database/schemas
mkdir -p src/lib/utils/{date,format,validation,helpers}

# Create organized components structure
mkdir -p src/components/{layout/{header,sidebar,footer},navigation,shared,decorative}

# Create organized types structure
mkdir -p src/types/{models,api,ui}
```

### Phase 2: Move Components to Features (45 min)

#### Behavior Feature
```bash
# Move behavior components
mv src/components/behavior/* src/features/behavior/components/

# Move behavior hooks (if any)
mv src/lib/hooks/use-behavior*.ts src/features/behavior/hooks/

# Move behavior types
mv src/lib/types/behavior*.ts src/features/behavior/types/
```

#### Exits Feature
```bash
# Move exits components
mv src/components/exits/* src/features/exits/components/

# Move exits hooks
mv src/lib/hooks/use-exit*.ts src/features/exits/hooks/

# Move exits types
mv src/lib/types/exit*.ts src/features/exits/types/
```

#### Students Feature
```bash
# Move students components
mv src/components/students/* src/features/students/components/

# Move students hooks
mv src/lib/hooks/use-student*.ts src/features/students/hooks/

# Move students types
mv src/lib/types/student*.ts src/features/students/types/
```

#### Scanner Feature
```bash
# Move scanner components
mv src/components/scanner/* src/features/scanner/components/

# Move scanner hooks
mv src/hooks/use-camera*.ts src/features/scanner/hooks/
mv src/hooks/use-scanner*.ts src/features/scanner/hooks/

# Move scanner types
mv src/lib/scanner/* src/features/scanner/utils/
```

#### Auth Feature
```bash
# Move auth components
mv src/components/auth/* src/features/auth/components/

# Move auth hooks
mv src/lib/hooks/use-auth*.ts src/features/auth/hooks/
```

### Phase 3: Reorganize Lib (30 min)

#### API Reorganization
```bash
# Rename actions to mutations
mv src/lib/actions src/lib/api/server/mutations

# Move queries
mv src/lib/queries src/lib/api/server/queries

# Move hooks
mv src/lib/hooks src/lib/api/client/hooks
```

#### Database Reorganization
```bash
# Create database directory
mkdir -p src/lib/database

# Move Supabase
mv src/lib/supabase/client.ts src/lib/database/client.ts
mv src/lib/supabase/server.ts src/lib/database/server.ts
mv src/lib/supabase/types.ts src/lib/database/types.ts

# Move schemas
mv src/lib/schemas/* src/lib/database/schemas/
```

#### Utils Reorganization
```bash
# Organize utils by category
mv src/lib/utils/name-formatter.ts src/lib/utils/format/name.ts
mv src/lib/utils/date-utils.ts src/lib/utils/date/
mv src/lib/utils/validation*.ts src/lib/utils/validation/
```

### Phase 4: Consolidate Duplicates (20 min)

#### Hooks Consolidation
```bash
# Move all hooks to src/hooks/
mv src/lib/hooks/* src/hooks/

# Delete empty directory
rmdir src/lib/hooks
```

#### Types Consolidation
```bash
# Move all types to src/types/
mv src/lib/types/* src/types/models/

# Delete empty directory
rmdir src/lib/types
```

### Phase 5: Delete Deprecated Code (5 min)

```bash
# Delete data-provider
rm -rf src/lib/data-provider/

# Delete any backup files
find src -name "*.bak" -delete
find src -name "*.old" -delete
```

### Phase 6: Organize Shared Components (20 min)

```bash
# Move layout components
mv src/components/layout/* src/components/layout/

# Move navigation components
mv src/components/navigation/* src/components/navigation/

# Move shared components
mv src/components/loading-spinner.tsx src/components/shared/
mv src/components/error-boundary.tsx src/components/shared/

# Keep ui/ as is (shadcn/ui)
```

### Phase 7: Update App Routes (30 min)

```bash
# Create route groups
mkdir -p src/app/\(auth\)
mkdir -p src/app/\(dashboard\)
mkdir -p src/app/\(public\)

# Move auth routes
mv src/app/login src/app/\(auth\)/

# Move dashboard routes
mv src/app/dashboard src/app/\(dashboard\)/

# Move public routes
mv src/app/privacy src/app/\(public\)/
mv src/app/terms src/app/\(public\)/
```

---

## 🔄 Import Path Updates

### Update tsconfig.json

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      
      // Features
      "@/features/*": ["./src/features/*"],
      "@/features/attendance/*": ["./src/features/attendance/*"],
      "@/features/behavior/*": ["./src/features/behavior/*"],
      "@/features/exits/*": ["./src/features/exits/*"],
      "@/features/students/*": ["./src/features/students/*"],
      "@/features/scanner/*": ["./src/features/scanner/*"],
      "@/features/auth/*": ["./src/features/auth/*"],
      
      // Components
      "@/components/*": ["./src/components/*"],
      "@/ui/*": ["./src/components/ui/*"],
      "@/shared/*": ["./src/components/shared/*"],
      "@/layout/*": ["./src/components/layout/*"],
      
      // Library
      "@/lib/*": ["./src/lib/*"],
      "@/api/*": ["./src/lib/api/*"],
      "@/queries/*": ["./src/lib/api/server/queries/*"],
      "@/mutations/*": ["./src/lib/api/server/mutations/*"],
      "@/database/*": ["./src/lib/database/*"],
      "@/services/*": ["./src/lib/services/*"],
      "@/stores/*": ["./src/lib/stores/*"],
      "@/utils/*": ["./src/lib/utils/*"],
      "@/config/*": ["./src/lib/config/*"],
      
      // Global
      "@/hooks/*": ["./src/hooks/*"],
      "@/types/*": ["./src/types/*"]
    }
  }
}
```

### Import Replacements

```typescript
// OLD IMPORTS
import { getStudents } from '@/lib/queries/students';
import { createBehaviorIncident } from '@/lib/actions/behavior';
import { StudentCard } from '@/components/students/student-card';
import { useTeacherData } from '@/lib/hooks/use-teacher-data';
import { dataProvider } from '@/lib/data-provider';

// NEW IMPORTS
import { getStudents } from '@/queries/students';
import { createBehaviorIncident } from '@/mutations/behavior';
import { StudentCard } from '@/features/students/components/student-card';
import { useTeacherData } from '@/hooks/use-teacher-data';
// dataProvider deleted - use queries/mutations instead
```

---

## 📊 Benefits

### Developer Experience
✅ **Feature-based organization** - Easy to find related code
✅ **Clear boundaries** - Each feature is self-contained
✅ **Scalable** - Easy to add new features
✅ **Consistent** - Predictable structure

### Code Quality
✅ **No duplicates** - Single source of truth
✅ **Better imports** - Semantic, short paths
✅ **Type safety** - Centralized types
✅ **Maintainable** - Logical grouping

### Team Collaboration
✅ **Clear ownership** - Features can be owned by teams
✅ **Parallel development** - No conflicts
✅ **Easy onboarding** - Intuitive structure
✅ **Better reviews** - Changes are localized

---

## ⚠️ Breaking Changes

### All Import Paths Will Change
Every import statement needs updating:
- Components moved to features
- Queries/actions renamed and moved
- Hooks consolidated
- Types consolidated
- Utils reorganized

### Estimated Impact
- **Files to update:** ~300+
- **Import statements:** ~1000+
- **Time required:** 3-4 hours

---

## 🚀 Execution Strategy

### Approach: Incremental Migration

1. **Create new structure** (don't move files yet)
2. **Move one feature at a time** (start with smallest)
3. **Update imports for that feature**
4. **Test that feature**
5. **Repeat for next feature**

### Recommended Order

1. **Auth** (smallest, least dependencies)
2. **Students** (medium, well-defined)
3. **Exits** (medium, well-defined)
4. **Behavior** (large, complex)
5. **Scanner** (large, many dependencies)
6. **Attendance** (if exists)

### Testing Strategy

After each feature migration:
```bash
# Type check
npm run typecheck

# Build
npm run build

# Test
npm run dev
```

---

## 📝 Checklist

### Pre-Migration
- [ ] Backup current state
- [ ] Document current imports
- [ ] Create new directory structure
- [ ] Update tsconfig.json paths

### During Migration
- [ ] Move auth feature
- [ ] Move students feature
- [ ] Move exits feature
- [ ] Move behavior feature
- [ ] Move scanner feature
- [ ] Reorganize lib/
- [ ] Consolidate hooks
- [ ] Consolidate types
- [ ] Delete deprecated code
- [ ] Update all imports

### Post-Migration
- [ ] TypeScript compiles
- [ ] No lint errors
- [ ] Build succeeds
- [ ] All features work
- [ ] Tests pass
- [ ] Documentation updated

---

## 🎯 Success Criteria

Migration is complete when:
- ✅ All features in `features/` directory
- ✅ No duplicate directories (hooks, types)
- ✅ No deprecated code (data-provider)
- ✅ Clean lib/ organization
- ✅ All imports updated
- ✅ TypeScript compiles
- ✅ All tests pass
- ✅ Application works

---

## 📞 Next Steps

1. **Review this plan**
2. **Create backup**
3. **Start with Phase 1** (create structure)
4. **Migrate incrementally** (one feature at a time)
5. **Test continuously**
6. **Update documentation**

---

**Estimated Total Time:** 4-6 hours  
**Complexity:** High  
**Impact:** High (better organization, scalability)

---

**Ready to start? Begin with Phase 1: Create New Structure**
