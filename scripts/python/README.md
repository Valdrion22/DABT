# Python Analysis Scripts

This directory contains Python scripts for analyzing the codebase for errors, optimization opportunities, and code quality issues.

## Scripts Overview

### 1. 🔍 scan_typescript_diagnostics.py
Scans TypeScript/TSX files for common errors and type issues.

**What it detects:**
- Missing module imports
- Type mismatches (e.g., invalid prop values)
- Missing type declarations
- Property access on undefined types

**Usage:**
```bash
python scripts/python/scan_typescript_diagnostics.py
```

**Output:**
- Console report with categorized errors
- `typescript_diagnostics_report.json` - Detailed JSON report

**Example Output:**
```
📊 TYPESCRIPT DIAGNOSTICS REPORT
================================
🔢 Total Errors Found: 5

📋 Errors by Category:
  • missing_module: 2
  • type_mismatch: 3

📁 Affected Files: 2
  src/app/dashboard/attendance/attendance-client.tsx (5 errors)
    Line 6: Cannot find module - UI Component "tabs" may not exist
    Line 38: Type "lg" is not assignable to Button size prop
    💡 Suggestion: Change size="lg" to size="default" or size="sm"
```

### 2. 🚀 analyze_api_optimization.py
Analyzes API routes and Supabase queries for optimization opportunities.

**What it detects:**
- Unnecessary API routes (simple Supabase wrappers)
- N+1 query patterns
- Sequential queries that could be parallelized
- Missing select() field specifications
- Redundant API calls

**Usage:**
```bash
python scripts/python/analyze_api_optimization.py
```

**Output:**
- Console report with recommendations
- `api_optimization_report.json` - Detailed JSON report

**Example Output:**
```
🚀 API OPTIMIZATION ANALYSIS REPORT
===================================
📊 SUMMARY:
  • Total API Routes: 3
  • Unnecessary API Routes: 0
  • Direct Supabase Queries: 27
  • Optimization Suggestions: 1

💡 RECOMMENDATIONS:
  1. [HIGH] Remove Unnecessary API Routes
     Found 0 API routes that are simple Supabase wrappers
     Action: Replace with direct Supabase client calls
     Benefits:
       • Reduced latency
       • Simpler codebase
```

### 3. 📋 full_code_analysis.py
Combines both TypeScript diagnostics and API optimization analysis.

**Usage:**
```bash
python scripts/python/full_code_analysis.py
```

**Output:**
- Combined console report
- Both JSON reports (typescript_diagnostics_report.json + api_optimization_report.json)
- Priority action list

**Example Output:**
```
📋 COMBINED SUMMARY
===================
🔴 TypeScript Issues: 5
   • missing_module: 2
   • type_mismatch: 3

🟡 API Optimization Opportunities: 1
   • Unnecessary API routes: 0
   • Total API routes: 3

🎯 TOP PRIORITY ACTIONS:
  1. Fix 5 TypeScript errors
     Impact: Critical - prevents compilation
  
  2. Fix 0 high-priority performance issues
     Impact: High - significantly improves performance
```

## Other Existing Scripts

### scan_hardcoded_text.py
Scans for hardcoded text that should be translated.

### detect_missing_pages.py
Detects missing pages in the application.

### scan_typescript_errors.py
Alternative TypeScript error scanner.

### refactor_scanner.py
Scans for code that needs refactoring.

## Requirements

All scripts use Python 3 standard library only. No external dependencies required.

**Minimum Python Version:** Python 3.7+

## Installation

No installation needed! Just run the scripts directly:

```bash
# From project root
python scripts/python/scan_typescript_diagnostics.py
python scripts/python/analyze_api_optimization.py
python scripts/python/full_code_analysis.py
```

## Output Files

All scripts generate JSON reports in the project root:

- `typescript_diagnostics_report.json` - TypeScript error details
- `api_optimization_report.json` - API optimization suggestions

**JSON Report Structure:**
```json
{
  "total_errors": 5,
  "errors_by_category": {
    "missing_module": 2,
    "type_mismatch": 3
  },
  "errors_by_file": {
    "src/app/dashboard/attendance/attendance-client.tsx": [...]
  },
  "all_errors": [...],
  "recommendations": [...]
}
```

## Integration with CI/CD

You can integrate these scripts into your CI/CD pipeline:

```yaml
# Example GitHub Actions
- name: Run Code Analysis
  run: |
    python scripts/python/full_code_analysis.py
    if [ $? -ne 0 ]; then
      echo "Code analysis found issues"
      exit 1
    fi
```

## Limitations

### TypeScript Diagnostics Scanner
- **Path Aliases:** May not resolve TypeScript path aliases (e.g., `@/lib/utils`)
- **False Positives:** Can report errors for files that exist but aren't found by the scanner
- **Best Practice:** Use alongside actual TypeScript compiler (`tsc --noEmit`)

### API Optimization Analyzer
- **Static Analysis Only:** Cannot detect runtime performance issues
- **Heuristic-Based:** Uses patterns to detect issues, may miss complex cases
- **Manual Review:** Recommendations should be manually reviewed before implementation

## Best Practices

1. **Run Before Commits:** Use these scripts to catch issues early
2. **Combine with TypeScript:** Always verify with `tsc --noEmit` or `npm run type-check`
3. **Review Suggestions:** Not all suggestions may apply to your use case
4. **Track Progress:** Use JSON reports to track improvements over time

## Troubleshooting

### "No module named 'X'" Error
Make sure you're running Python 3.7 or higher:
```bash
python --version
# or
python3 --version
```

### "Permission Denied" Error
On Unix systems, you may need to make scripts executable:
```bash
chmod +x scripts/python/*.py
```

### "UnicodeDecodeError"
Some files may have encoding issues. The scanner will skip these files and continue.

## Contributing

To add a new analysis script:

1. Create a new Python file in `scripts/python/`
2. Follow the existing pattern:
   - Use classes for analyzers
   - Generate both console and JSON reports
   - Include error handling
   - Add documentation
3. Update this README with the new script details

## Support

For issues or questions:
1. Check the console output for detailed error messages
2. Review the JSON reports for more context
3. Verify with TypeScript compiler for accuracy
4. Check the main project documentation

## License

These scripts are part of the main project and follow the same license.
