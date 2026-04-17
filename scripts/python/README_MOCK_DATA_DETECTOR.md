# Mock Data & Fake API Detector

## Overview

This Python script scans your codebase to identify pages and components that are using mock data or fake APIs instead of proper Supabase API integration. It's designed to help migrate from development/placeholder data to production-ready Supabase queries.

## What It Detects

### 1. **Mock Data Imports** (High Priority)
- `import mockData from './mock-data'`
- `from '@/lib/mock-data'`
- Files importing fake/mock data modules

### 2. **Fake API Calls** (High Priority)
- `fetch('/api/fake/...')`
- `setTimeout(() => { /* fake response */ })`
- Promise-based mock responses
- Commented fake API endpoints

### 3. **Hardcoded Arrays** (Medium Priority)
- `const students = [{ id: 1, name: 'John' }, ...]`
- Large hardcoded data arrays that should come from database
- Static data that should be dynamic

### 4. **Local State Only** (Low Priority)
- `useState([])` with no API calls
- Temporary placeholder state
- State that should be populated from Supabase

## Usage

### Basic Usage

```bash
# From project root
python scripts/python/detect_mock_data_usage.py
```

### What You Get

1. **Console Report** - Human-readable summary with:
   - Total issues found
   - Breakdown by severity (High/Medium/Low)
   - Breakdown by type
   - Top files with most issues
   - Detailed high-priority issues with suggestions

2. **JSON Report** - `mock_data_report.json` with:
   - Complete issue list
   - Grouped by severity, type, and file
   - Code snippets and line numbers
   - Actionable suggestions

## Report Structure

### Summary Section
```
📊 SUMMARY
  Total Issues Found: 45
  Files Affected: 23
  🔴 High Severity: 12
  🟡 Medium Severity: 28
  🟢 Low Severity: 5
```

### High Priority Issues
Shows detailed information for each high-priority issue:
- File path and line number
- Type of mock data usage
- Code snippet with context
- Specific suggestion for fixing

### Example Output
```
🔴 HIGH PRIORITY ISSUES (Replace Immediately)
--------------------------------------------------------------------------------

📁 src/app/dashboard/students/page.tsx:45
   Type: mock_data
   💡 Replace mock data import with Supabase query. See src/lib/api/server/queries/ for examples.
   Code:
      import { mockStudents } from '@/lib/mock-data'
      
      const students = mockStudents.filter(s => s.grade === grade)
```

## Severity Levels

### 🔴 High Severity
- Mock data imports
- Fake API endpoints
- Files with TODO/FIXME comments about replacing mocks
- **Action**: Replace immediately before production

### 🟡 Medium Severity
- Hardcoded data arrays
- Files that already have some Supabase usage but still have mocks
- **Action**: Review and migrate during refactoring

### 🟢 Low Severity
- Local state that might be legitimate
- Small configuration arrays
- **Action**: Review to confirm if migration needed

## How to Fix Issues

### Pattern 1: Replace Mock Data Import

**Before:**
```typescript
import { mockStudents } from '@/lib/mock-data'

export default function StudentsPage() {
  const students = mockStudents
  // ...
}
```

**After:**
```typescript
import { getStudents } from '@/lib/api/server/queries/students'

export default async function StudentsPage() {
  const students = await getStudents()
  // ...
}
```

### Pattern 2: Replace Fake API Call

**Before:**
```typescript
const fetchData = async () => {
  // TODO: Replace with real API
  const response = await fetch('/api/fake/students')
  return response.json()
}
```

**After:**
```typescript
import { createClient } from '@/lib/supabase/client'

const fetchData = async () => {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('students')
    .select('*')
  
  if (error) throw error
  return data
}
```

### Pattern 3: Replace Hardcoded Array

**Before:**
```typescript
const [students, setStudents] = useState([
  { id: 1, name: 'John Doe', grade: 10 },
  { id: 2, name: 'Jane Smith', grade: 11 },
])
```

**After:**
```typescript
const [students, setStudents] = useState([])

useEffect(() => {
  const loadStudents = async () => {
    const data = await getStudents()
    setStudents(data)
  }
  loadStudents()
}, [])
```

## Reference Implementations

Look at these files for proper Supabase integration patterns:

### Server-Side Queries
- `src/lib/api/server/queries/students.ts`
- `src/lib/api/server/queries/attendance.ts`
- `src/lib/api/server/queries/behavior.ts`
- `src/lib/api/server/queries/dashboard-stats.ts`

### Client-Side Hooks
- `src/hooks/use-teacher-data.ts`
- `src/hooks/use-student-affairs-data.ts`
- `src/hooks/use-supabase-auth.ts`

### Complete Feature Example
- `src/features/behavior/` - Full implementation with Supabase integration

## Integration with CI/CD

Add to your build process:

```json
// package.json
{
  "scripts": {
    "check:mock-data": "python scripts/python/detect_mock_data_usage.py",
    "prebuild": "npm run check:mock-data"
  }
}
```

The script exits with code 1 if high-severity issues are found, failing the build.

## Configuration

Edit the script to customize:

- **Skip patterns**: Add directories/files to ignore
- **Scan extensions**: Add/remove file types
- **Mock patterns**: Add custom patterns to detect
- **Severity rules**: Adjust severity determination logic

## Common False Positives

Some legitimate uses that might be flagged:

1. **Test files** - Mock data is appropriate in tests
2. **Configuration constants** - Small static arrays are fine
3. **Type definitions** - Example data in comments
4. **Storybook stories** - Component examples need mock data

To exclude these, add to `skip_patterns` in the script.

## Troubleshooting

### Script doesn't find issues
- Check that you're running from project root
- Verify `src/` directory exists
- Check file extensions match `scan_extensions`

### Too many false positives
- Adjust patterns in the script
- Add specific files/directories to `skip_patterns`
- Review severity determination logic

### Missing real issues
- Add custom patterns to `mock_patterns`
- Check if files are being skipped unintentionally

## Next Steps After Running

1. **Review JSON report** - `mock_data_report.json`
2. **Prioritize high-severity issues** - Start with these
3. **Create migration tasks** - One file/component at a time
4. **Reference behavior implementation** - Use as template
5. **Test thoroughly** - Ensure Supabase queries work correctly
6. **Remove mock data files** - Once all usages are replaced

## Related Documentation

- `docs/SUPABASE_MIGRATION_GUIDE.md` - General migration guide
- `docs/AI_CONVERSION_PROMPT.md` - Conversion patterns
- `scripts/sql/` - Database setup and test data
- `src/features/behavior/` - Reference implementation

## Support

If you find issues or need to add custom detection patterns, edit the script or create a new issue.
