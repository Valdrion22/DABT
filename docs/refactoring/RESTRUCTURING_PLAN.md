# 🏗️ DABT v2 - Root & Folder Structure Refactoring Plan

**Date:** 2026-04-16  
**Phase:** Structure Cleanup & Organization  
**Goal:** Clean, professional, production-ready folder structure

---

## 🚨 Current Problems

### Root Directory Issues
```
❌ 30+ markdown files scattered in root
❌ Python scripts in root (should be in /scripts)
❌ Backup files (exits-page-backup.tsx)
❌ Multiple similar docs (README.md, README_REFACTORING.md, QUICK_START.md, etc.)
❌ Build artifacts (.next, tsconfig.tsbuildinfo)
❌ Inconsistent naming (some UPPERCASE, some lowercase)
```

### Source Directory Issues
```
❌ Duplicate hooks (src/hooks/ AND src/lib/hooks/)
❌ data-provider still exists (deprecated)
❌ Multiple similar utilities scattered
❌ Inconsistent component organization
❌ Types split between src/types/ and src/lib/types/
```

---

## ✅ Target Structure

### Root Directory (Clean & Professional)
```
dabt-v2/
├── .github/              # GitHub workflows, templates
├── .vscode/              # VS Code settings
├── docs/                 # ALL documentation here
│   ├── architecture/     # Architecture guides
│   ├── development/      # Dev guides, setup
│   ├── refactoring/      # Refactoring docs
│   └── api/              # API documentation
├── scripts/              # ALL scripts here
│   ├── python/           # Python tools
│   ├── sql/              # SQL scripts
│   └── dev/              # Development scripts
├── public/               # Static assets
├── src/                  # Source code
├── supabase/             # Supabase config (lowercase)
├── .env.example          # Environment template
├── .gitignore
├── next.config.js
├── package.json
├── README.md             # Main README only
├── tailwind.config.ts
└── tsconfig.json
```

### Source Directory (Organized & Scalable)
```
src/
├── app/                  # Next.js 15 App Router
│   ├── (auth)/           # Auth route group
│   │   ├── login/
│   │   └── layout.tsx
│   ├── (dashboard)/      # Dashboard route group
│   │   ├── dashboard/
│   │   └── layout.tsx
│   ├── (public)/         # Public pages
│   │   ├── privacy/
│   │   ├── terms/
│   │   └── layout.tsx
│   ├── api/              # API routes
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/           # React components
│   ├── features/         # Feature-specific components
│   │   ├── attendance/
│   │   ├── behavior/
│   │   ├── exits/
│   │   ├── students/
│   │   └── scanner/
│   ├── layout/           # Layout components
│   │   ├── header/
│   │   ├── sidebar/
│   │   └── footer/
│   ├── shared/           # Shared/common components
│   │   ├── buttons/
│   │   ├── forms/
│   │   ├── modals/
│   │   └── cards/
│   └── ui/               # shadcn/ui components
│
├── lib/                  # Core library code
│   ├── api/              # API clients & fetchers
│   │   ├── queries/      # Server-side queries
│   │   ├── mutations/    # Server-side mutations (actions)
│   │   └── hooks/        # Client-side data hooks
│   ├── auth/             # Authentication
│   ├── database/         # Database utilities
│   │   ├── supabase/     # Supabase client
│   │   ├── schemas/      # Zod schemas
│   │   └── types/        # Database types
│   ├── i18n/             # Internationalization
│   ├── services/         # Business logic services
│   ├── stores/           # State management (Zustand)
│   ├── utils/            # Utility functions
│   │   ├── date/
│   │   ├── format/
│   │   ├── validation/
│   │   └── helpers/
│   └── config/           # Configuration
│
├── hooks/                # Global React hooks
│   ├── use-auth.ts
│   ├── use-theme.ts
│   └── use-media-query.ts
│
├── styles/               # Global styles
│   ├── globals.css
│   └── themes/
│
├── types/                # Global TypeScript types
│   ├── models/           # Data models
│   ├── api/              # API types
│   └── common/           # Common types
│
└── workers/              # Web Workers
    └── qr-decoder.worker.ts
```

---

## 📋 Restructuring Tasks

### Phase 1: Root Directory Cleanup (30 min)

#### 1.1 Create New Directories
```bash
mkdir -p docs/architecture
mkdir -p docs/development
mkdir -p docs/refactoring
mkdir -p docs/api
mkdir -p scripts/python
mkdir -p scripts/sql
mkdir -p scripts/dev
```

#### 1.2 Move Documentation Files
```bash
# Architecture docs
mv ARCHITECTURE_GUIDE.md docs/architecture/
mv PROJECT_STRUCTURE_AUDIT.md docs/architecture/
mv DASHBOARD_UNIFICATION_COMPLETE.md docs/architecture/

# Development docs
mv QUICK_START.md docs/development/
mv BUILD_STATUS.md docs/development/
mv IMPLEMENTATION_CHECKLIST.md docs/development/

# Refactoring docs
mv README_REFACTORING.md docs/refactoring/
mv REFACTORING_*.md docs/refactoring/
mv MIGRATION_GUIDE.md docs/refactoring/
mv PHASE_2_EXECUTION_PLAN.md docs/refactoring/
mv START_HERE_NEXT_SESSION.md docs/refactoring/

# Production docs
mv PRODUCTION_*.md docs/production/
mv BEFORE_AFTER_COMPARISON.md docs/production/
```

#### 1.3 Move Scripts
```bash
# Python scripts
mv *.py scripts/python/
mv cleanup-useless-files.ps1 scripts/dev/

# SQL scripts (rename Supabase to supabase)
mv Supabase supabase
```

#### 1.4 Clean Up Root
```bash
# Remove backup files
rm exits-page-backup.tsx

# Remove duplicate/obsolete docs
rm QUICK_REFERENCE.md  # Consolidate into main docs
rm STRUCTURE_QUICK_REFERENCE.md
rm SUPABASE_CLEANUP_COMPLETE.md

# Keep only essential files in root
# - package.json, tsconfig.json, next.config.js
# - .env.example, .gitignore
# - README.md (main only)
# - Config files (tailwind, postcss, eslint)
```

#### 1.5 Update README.md
Create a clean, professional main README with:
- Project overview
- Quick start
- Links to detailed docs
- Tech stack
- License

### Phase 2: Source Directory Restructuring (45 min)

#### 2.1 Consolidate Hooks
```bash
# Move all hooks to src/hooks/
mv src/lib/hooks/* src/hooks/
rmdir src/lib/hooks/

# Organize by category
mkdir -p src/hooks/data
mkdir -p src/hooks/ui
mkdir -p src/hooks/utils

# Move to appropriate folders
mv src/hooks/use-*-data.ts src/hooks/data/
mv src/hooks/use-sidebar*.ts src/hooks/ui/
mv src/hooks/use-dropdown*.ts src/hooks/ui/
```

#### 2.2 Consolidate Types
```bash
# Move all types to src/types/
mv src/lib/types/* src/types/
rmdir src/lib/types/

# Organize by category
mkdir -p src/types/models
mkdir -p src/types/api
mkdir -p src/types/common

# Move database types
mv src/lib/supabase/types.ts src/types/models/database.ts
```

#### 2.3 Reorganize Components
```bash
# Create feature-based structure
mkdir -p src/components/features/attendance
mkdir -p src/components/features/behavior
mkdir -p src/components/features/exits
mkdir -p src/components/features/students
mkdir -p src/components/features/scanner

# Move components to features
mv src/components/behavior/* src/components/features/behavior/
mv src/components/exits/* src/components/features/exits/
mv src/components/students/* src/components/features/students/
mv src/components/scanner/* src/components/features/scanner/

# Create shared components
mkdir -p src/components/shared
mv src/components/errors src/components/shared/
mv src/components/loading-spinner.tsx src/components/shared/
```

#### 2.4 Reorganize Lib
```bash
# Rename actions to mutations (clearer naming)
mv src/lib/actions src/lib/api/mutations

# Move queries
mv src/lib/queries src/lib/api/queries

# Create hooks directory for data fetching
mkdir -p src/lib/api/hooks

# Consolidate database
mkdir -p src/lib/database
mv src/lib/supabase src/lib/database/supabase
mv src/lib/schemas src/lib/database/schemas

# Organize utils
mkdir -p src/lib/utils/date
mkdir -p src/lib/utils/format
mkdir -p src/lib/utils/validation
mv src/lib/utils/name-formatter.ts src/lib/utils/format/
mv src/lib/utils/date-utils.ts src/lib/utils/date/
```

#### 2.5 Delete Deprecated Code
```bash
# Remove data-provider (deprecated)
rm -rf src/lib/data-provider/

# Remove unused/duplicate files
rm src/hooks/use-dashboard-data.improved.ts  # Keep only one version
```

#### 2.6 Organize App Routes with Route Groups
```bash
# Create route groups for better organization
mkdir -p src/app/\(auth\)
mkdir -p src/app/\(dashboard\)
mkdir -p src/app/\(public\)

# Move routes to groups
mv src/app/login src/app/\(auth\)/
mv src/app/dashboard src/app/\(dashboard\)/
mv src/app/privacy src/app/\(public\)/
mv src/app/terms src/app/\(public\)/
```

### Phase 3: Update Imports (30 min)

#### 3.1 Create Path Aliases
Update `tsconfig.json`:
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/features/*": ["./src/components/features/*"],
      "@/shared/*": ["./src/components/shared/*"],
      "@/ui/*": ["./src/components/ui/*"],
      "@/lib/*": ["./src/lib/*"],
      "@/api/*": ["./src/lib/api/*"],
      "@/hooks/*": ["./src/hooks/*"],
      "@/types/*": ["./src/types/*"],
      "@/utils/*": ["./src/lib/utils/*"],
      "@/config/*": ["./src/lib/config/*"]
    }
  }
}
```

#### 3.2 Update Import Statements
Use find & replace to update imports:
```bash
# Old: @/lib/queries/students
# New: @/api/queries/students

# Old: @/lib/actions/behavior
# New: @/api/mutations/behavior

# Old: @/lib/hooks/use-teacher-data
# New: @/hooks/data/use-teacher-data

# Old: @/lib/supabase/types
# New: @/types/models/database
```

### Phase 4: Documentation Updates (15 min)

#### 4.1 Update All Documentation
- Update file paths in all docs
- Update import examples
- Update folder structure diagrams
- Create new docs/README.md as index

#### 4.2 Create New Documentation
- `docs/architecture/FOLDER_STRUCTURE.md` - Explain new structure
- `docs/development/IMPORT_GUIDE.md` - Import path guide
- `docs/refactoring/RESTRUCTURING_COMPLETE.md` - What changed

---

## 🎯 Benefits of New Structure

### Developer Experience
✅ **Clear organization** - Easy to find files
✅ **Consistent naming** - No confusion
✅ **Scalable** - Easy to add new features
✅ **Professional** - Industry best practices

### Code Quality
✅ **No duplicates** - Single source of truth
✅ **Better imports** - Clear, semantic paths
✅ **Type safety** - Centralized types
✅ **Maintainable** - Logical grouping

### Production Ready
✅ **Clean root** - Professional appearance
✅ **Organized docs** - Easy onboarding
✅ **Clear structure** - Easy deployment
✅ **Best practices** - Next.js 15 patterns

---

## 📊 File Movement Summary

### Root Directory
```
Before: 50+ files in root
After:  12 essential files in root
Moved:  38 files to docs/ and scripts/
```

### Source Directory
```
Before: Scattered across 15+ directories
After:  Organized into 6 main categories
Consolidated: hooks, types, components
Deleted: data-provider, duplicates
```

---

## ⚠️ Breaking Changes

### Import Paths
All import paths will change. Need to update:
- [ ] All component imports
- [ ] All hook imports
- [ ] All type imports
- [ ] All API imports
- [ ] All utility imports

### File Locations
Files moved to new locations:
- [ ] Documentation → docs/
- [ ] Scripts → scripts/
- [ ] Components → features/
- [ ] Hooks → consolidated
- [ ] Types → consolidated

---

## 🚀 Execution Plan

### Step-by-Step Execution

1. **Backup Everything** (5 min)
   ```bash
   git add .
   git commit -m "Pre-restructuring backup"
   git branch backup-before-restructure
   ```

2. **Create New Structure** (10 min)
   - Create all new directories
   - Don't move files yet

3. **Move Files Systematically** (30 min)
   - Start with docs (safest)
   - Then scripts
   - Then source files
   - Update imports as you go

4. **Update Imports** (30 min)
   - Use automated find & replace
   - Test after each major change
   - Fix TypeScript errors

5. **Update Documentation** (15 min)
   - Update all path references
   - Create new structure docs
   - Update README.md

6. **Test Everything** (20 min)
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   npm run dev  # Manual testing
   ```

7. **Commit Changes** (5 min)
   ```bash
   git add .
   git commit -m "refactor: restructure project for production readiness"
   ```

### Total Time: ~2 hours

---

## 📝 Checklist

### Pre-Restructuring
- [ ] Backup current state
- [ ] Document current structure
- [ ] List all import paths
- [ ] Create restructuring branch

### During Restructuring
- [ ] Create new directories
- [ ] Move documentation files
- [ ] Move script files
- [ ] Reorganize src/ directory
- [ ] Delete deprecated code
- [ ] Update import paths
- [ ] Update tsconfig.json paths

### Post-Restructuring
- [ ] TypeScript compiles
- [ ] No lint errors
- [ ] Build succeeds
- [ ] Dev server runs
- [ ] Manual testing passes
- [ ] Documentation updated
- [ ] Commit changes

---

## 🎉 Success Criteria

Restructuring is complete when:
- ✅ Root has < 15 files
- ✅ All docs in docs/
- ✅ All scripts in scripts/
- ✅ Source organized by feature
- ✅ No duplicate files
- ✅ TypeScript compiles
- ✅ All tests pass
- ✅ Documentation updated
- ✅ Professional structure

---

**Next Steps:** Execute Phase 1 (Root Cleanup) first, then proceed systematically through each phase.
