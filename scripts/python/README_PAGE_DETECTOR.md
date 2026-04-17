# Missing Pages Detector

## Overview

This Python script automatically detects missing pages, API routes, and components in your Next.js application by analyzing the file system structure and comparing it against expected patterns.

## Features

- 🔍 **Route Detection**: Scans `src/app` directory to find all existing routes
- ❌ **Missing Pages**: Identifies expected dashboard pages that don't exist
- 🔌 **API Routes**: Checks for missing API endpoints
- 🧩 **Component Analysis**: Detects missing components referenced in code
- ✅ **Supabase Check**: Verifies Supabase configuration files
- 📊 **Detailed Reports**: Generates both console and JSON reports
- 🎯 **Priority Levels**: Categorizes missing items by importance (high/medium/low)

## Usage

### Basic Usage

```bash
python scripts/python/detect_missing_pages.py
```

### Output Files

The script generates:
1. **Console Report**: Detailed output in terminal
2. **JSON Report**: `missing_pages_report.json` in project root
3. **Creation Commands**: Shell commands to create missing files

## What It Detects

### Dashboard Pages
- `/dashboard/attendance` - Attendance tracking
- `/dashboard/behavior` - Behavior management
- `/dashboard/exits` - Exit permits
- `/dashboard/reports` - Report generation
- `/dashboard/schedule` - Schedule management
- `/dashboard/students` - Student management
- `/dashboard/teachers` - Teacher management
- `/dashboard/classes` - Class management
- `/dashboard/analytics` - Analytics dashboard

### API Routes
- `/api/behavior` - Behavior CRUD
- `/api/attendance` - Attendance CRUD
- `/api/exits` - Exit permits CRUD
- `/api/students` - Student CRUD
- `/api/teachers` - Teacher CRUD
- `/api/classes` - Class CRUD
- `/api/reports` - Report generation

### Components
- Behavior components (BehaviorForm, BehaviorList, BehaviorWizard)
- Attendance components (AttendanceForm, AttendanceList)
- Exit permit components (ExitPermitForm, ExitPermitList)
- Student components (StudentList, StudentForm)
- Teacher components (TeacherList, TeacherForm)
- Class components (ClassList, ClassForm)
- Schedule components (ScheduleView)
- Report components (ReportGenerator)

## Report Structure

### Console Output

```
🚀 Starting Next.js Page Detection...
📁 Project Root: /path/to/project

🔍 Scanning existing routes...
✅ Found 29 existing routes

❌ MISSING PAGES (13):
--------------------------------------------------------------------------------
🔴 HIGH PRIORITY:
  Route: /dashboard/attendance
  File:  src/app/dashboard/attendance/page.tsx
  ...
```

### JSON Output

```json
{
  "missing_pages": [
    {
      "route": "/dashboard/attendance",
      "expected_file_path": "src/app/dashboard/attendance/page.tsx",
      "page_type": "page",
      "priority": "high",
      "reason": "Attendance tracking page",
      "suggested_component": "AttendancePage"
    }
  ],
  "missing_components": [...],
  "existing_routes": [...],
  "summary": {
    "total_missing_pages": 13,
    "total_missing_components": 14,
    "total_existing_routes": 29
  }
}
```

## Priority Levels

### 🔴 High Priority
Critical features that should exist for core functionality:
- Attendance tracking
- Behavior management
- Exit permits

### 🟡 Medium Priority
Important features for complete system:
- Reports
- Schedule management
- Teacher/Class management
- API routes

### 🟢 Low Priority
Nice-to-have features:
- Analytics dashboard
- Advanced reporting

## Customization

### Adding Custom Routes

Edit the `check_expected_dashboard_routes()` method:

```python
expected_routes = {
    '/dashboard/my-custom-page': {
        'priority': 'high', 
        'reason': 'My custom feature'
    },
}
```

### Adding Custom Components

Edit the `scan_for_missing_components()` method:

```python
component_patterns = {
    'MyComponent': 'src/features/my-feature/components/my-component.tsx',
}
```

## Integration with CI/CD

You can integrate this script into your CI/CD pipeline:

```yaml
# .github/workflows/check-pages.yml
name: Check Missing Pages

on: [push, pull_request]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Set up Python
        uses: actions/setup-python@v2
        with:
          python-version: '3.x'
      - name: Run page detector
        run: python scripts/python/detect_missing_pages.py
      - name: Upload report
        uses: actions/upload-artifact@v2
        with:
          name: missing-pages-report
          path: missing_pages_report.json
```

## Troubleshooting

### Script Not Finding Routes

**Problem**: Script reports all routes as missing

**Solution**: Ensure you're running from project root:
```bash
cd /path/to/project
python scripts/python/detect_missing_pages.py
```

### Permission Errors

**Problem**: Cannot write JSON report

**Solution**: Check write permissions:
```bash
chmod +w .
```

### Python Version

**Requirement**: Python 3.7+

**Check version**:
```bash
python --version
```

## Related Files

- **Report**: `docs/MISSING_PAGES_REPORT.md` - Human-readable report
- **JSON**: `missing_pages_report.json` - Machine-readable data
- **Script**: `scripts/python/detect_missing_pages.py` - The detector script

## Next Steps

After running the script:

1. **Review the report** in `docs/MISSING_PAGES_REPORT.md`
2. **Prioritize** based on HIGH/MEDIUM/LOW labels
3. **Create missing pages** using the generated commands
4. **Build components** for the missing pages
5. **Test** each new page with Supabase
6. **Re-run script** to verify completion

## Example Workflow

```bash
# 1. Run detector
python scripts/python/detect_missing_pages.py

# 2. Review report
cat docs/MISSING_PAGES_REPORT.md

# 3. Create missing directories
mkdir -p src/app/dashboard/attendance

# 4. Create page file
touch src/app/dashboard/attendance/page.tsx

# 5. Re-run to verify
python scripts/python/detect_missing_pages.py
```

## Support

For issues or questions:
1. Check the console output for detailed error messages
2. Review the JSON report for structured data
3. Verify file paths match your project structure
4. Ensure Python 3.7+ is installed

---

**Last Updated**: April 17, 2026  
**Version**: 1.0.0  
**Author**: School Management System Team
