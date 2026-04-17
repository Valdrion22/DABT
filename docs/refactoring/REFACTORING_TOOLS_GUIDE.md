# 🛠️ DABT v2 Refactoring Tools Guide

**Complete toolkit for automated refactoring and production readiness**

---

## 📦 Available Tools

### 1. **refactor_scanner.py** - Main Scanner
Comprehensive code analysis tool that scans your entire codebase for production readiness issues.

**Features:**
- Scans 345+ files automatically
- Detects 6 categories of issues
- Generates detailed reports (Markdown & JSON)
- Calculates production readiness score
- Provides specific fix suggestions

**Usage:**
```bash
# Full scan with Markdown report
python refactor_scanner.py

# Generate JSON report
python refactor_scanner.py --json

# Custom output file
python refactor_scanner.py --output MY_REPORT.md

# Fix environment variables automatically
python refactor_scanner.py --fix-env
```

**Output:**
- `REFACTORING_SCAN_REPORT.md` - Human-readable report
- `REFACTORING_SCAN_REPORT.json` - Machine-readable data

---

### 2. **refactor_status.py** - Status Dashboard
Quick visual dashboard showing current refactoring progress.

**Features:**
- Visual progress bar
- Issue breakdown by severity
- Top problem files
- Production readiness checklist
- Quick command reference

**Usage:**
```bash
python refactor_status.py
```

**Output:**
```
======================================================================
 🚀 DABT v2 REFACTORING STATUS DASHBOARD
======================================================================

📊 PRODUCTION READINESS SCORE
   0/100 [░░░░░░░░░░░░░░░░░░░░]
   ❌ POOR - Critical issues must be fixed

🔍 ISSUE BREAKDOWN
   🔴 Critical:   42 issues
   🟠 High:       32 issues
   ...
```

---

### 3. **auto_fix_rls.py** - Automatic Fixer
Automatically fixes common RLS and hardcoded value issues.

**Features:**
- Adds school_id filters to queries
- Replaces hardcoded values
- Marks complex issues for manual review
- Safe - only modifies targeted patterns

**Usage:**
```bash
python auto_fix_rls.py
```

**What it fixes:**
- `const schoolId = 1` → `const schoolId = await getUserSchoolId()`
- `school_id: 1` → `school_id: await getUserSchoolId()`
- `.eq('school_id', 1)` → `.eq('school_id', await getUserSchoolId())`

---

### 4. **analyze_project.py** - Architecture Analyzer
Generates comprehensive project structure documentation.

**Features:**
- Directory tree visualization
- Module breakdown
- Supabase usage analysis
- Architecture quality assessment

**Usage:**
```bash
python analyze_project.py
```

**Output:**
- `PROJECT_STRUCTURE_AUDIT.md` - Complete architecture documentation

---

## 🎯 Typical Workflow

### Initial Assessment
```bash
# 1. Run full scan
python refactor_scanner.py --json

# 2. View dashboard
python refactor_status.py

# 3. Read detailed report
# Open REFACTORING_SCAN_REPORT.md
```

### Fix Issues
```bash
# 4. Fix environment variables
python refactor_scanner.py --fix-env

# 5. Auto-fix common issues
python auto_fix_rls.py

# 6. Manual fixes for complex issues
# Use report to guide manual fixes
```

### Verify Progress
```bash
# 7. Re-scan
python refactor_scanner.py --json

# 8. Check progress
python refactor_status.py

# 9. Repeat until score >= 80
```

---

## 📊 Issue Categories

### 🔒 Missing RLS (CRITICAL)
**What:** Supabase queries without school_id filters
**Risk:** Data leakage between schools
**Fix:** Add `.eq('school_id', schoolId)` to all queries

**Example:**
```typescript
// ❌ BEFORE
const { data } = await supabase
  .from('students')
  .select('*')

// ✅ AFTER
const schoolId = await getUserSchoolId()
const { data } = await supabase
  .from('students')
  .select('*')
  .eq('school_id', schoolId)
```

### 🔢 Hardcoded Values (HIGH)
**What:** Hardcoded school_id = 1 or user IDs
**Risk:** Works only for one school
**Fix:** Use `getUserSchoolId()` helper

**Example:**
```typescript
// ❌ BEFORE
const schoolId = 1

// ✅ AFTER
const schoolId = await getUserSchoolId()
```

### 🎭 Mock Data (HIGH)
**What:** Mock data constants or feature flags
**Risk:** Not using real database
**Fix:** Remove mock data, use Supabase queries

**Example:**
```typescript
// ❌ BEFORE
const students = MOCK_STUDENTS

// ✅ AFTER
const { data: students } = await supabase
  .from('students')
  .select('*')
  .eq('school_id', schoolId)
```

### ⚠️ Client-Side Queries (MEDIUM)
**What:** Supabase queries in client components
**Risk:** Exposes database structure, slower
**Fix:** Move to Server Components or Server Actions

**Example:**
```typescript
// ❌ BEFORE (Client Component)
'use client'
const { data } = await supabase.from('students').select('*')

// ✅ AFTER (Server Component)
// No 'use client' directive
const { data } = await supabase.from('students').select('*')
```

### ⚙️ Environment Issues (MEDIUM)
**What:** Mock flags enabled in .env.local
**Risk:** Using mock data in production
**Fix:** Set to false

**Example:**
```bash
# ❌ BEFORE
NEXT_PUBLIC_USE_MOCK_DATA=true

# ✅ AFTER
NEXT_PUBLIC_USE_MOCK_DATA=false
```

---

## 🎯 Production Readiness Criteria

### Score Breakdown

| Score | Status | Meaning |
|-------|--------|---------|
| 90-100 | ✅ EXCELLENT | Ready for production |
| 80-89 | ✅ GOOD | Minor fixes needed |
| 60-79 | ⚠️ FAIR | Important fixes required |
| 0-59 | ❌ POOR | Critical issues must be fixed |

### Checklist

- [ ] **No critical issues** (0 critical)
- [ ] **< 5 high priority issues**
- [ ] **Score >= 80**
- [ ] **RLS enforced** (0 missing_rls)
- [ ] **No mock data** (0 mock_data)
- [ ] **Environment configured** (0 env_issues)

---

## 📁 Generated Files

| File | Purpose | Format |
|------|---------|--------|
| `REFACTORING_SCAN_REPORT.md` | Detailed issue report | Markdown |
| `REFACTORING_SCAN_REPORT.json` | Machine-readable data | JSON |
| `PROJECT_STRUCTURE_AUDIT.md` | Architecture documentation | Markdown |
| `REFACTORING_PROGRESS.md` | Progress tracking | Markdown |

---

## 🔧 Advanced Usage

### Custom Scan Patterns
Edit `refactor_scanner.py` to add custom patterns:

```python
self.patterns = {
    'custom_issue': [
        (r'your_pattern_here', 'Description'),
    ],
}
```

### Whitelist Tables
Some tables don't need school_id (e.g., system tables):

```python
self.skip_tables = {'schools', 'system_settings', 'auth'}
```

### Export for CI/CD
```bash
# Generate JSON for automated checks
python refactor_scanner.py --json

# Check score in CI
python -c "import json; data=json.load(open('REFACTORING_SCAN_REPORT.json')); exit(0 if data['score'] >= 80 else 1)"
```

---

## 🐛 Troubleshooting

### "No scan data found"
**Solution:** Run `python refactor_scanner.py --json` first

### "Permission denied"
**Solution:** Run with appropriate permissions or check file ownership

### "Module not found"
**Solution:** Ensure you're in the project root directory

### False Positives
**Solution:** Some issues may be intentional (e.g., setup scripts). Review manually.

---

## 📚 Related Documents

- `REFACTORING_ACTION_PLAN.md` - Original refactoring plan
- `REFACTORING_PROGRESS.md` - Current progress status
- `ARCHITECTURE_GUIDE.md` - Supabase patterns reference
- `REFACTORING_SCAN_REPORT.md` - Latest scan results

---

## 🎓 Best Practices

### Before Committing
```bash
# Always scan before committing
python refactor_scanner.py --json
python refactor_status.py

# Ensure score is improving
# Fix critical issues first
```

### During Development
```bash
# Quick status check
python refactor_status.py

# Full scan after major changes
python refactor_scanner.py
```

### Before Production
```bash
# Final verification
python refactor_scanner.py --json

# Must have:
# - Score >= 90
# - 0 critical issues
# - 0 missing RLS
# - 0 mock data
```

---

## 💡 Tips

1. **Fix by Priority:** Critical → High → Medium → Low
2. **Fix by File:** Focus on top problem files first
3. **Verify Often:** Re-scan after each major fix
4. **Automate:** Use auto_fix_rls.py for common patterns
5. **Manual Review:** Some issues need human judgment

---

## 🚀 Quick Start

```bash
# Complete refactoring workflow
python refactor_scanner.py --fix-env  # Fix environment
python auto_fix_rls.py                # Auto-fix common issues
python refactor_scanner.py --json     # Re-scan
python refactor_status.py             # Check progress

# Repeat until production ready!
```

---

**Last Updated:** 2026-04-16  
**Version:** 1.0.0  
**Maintainer:** DABT v2 Team
