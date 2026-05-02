# DABT E2E Tests

Comprehensive end-to-end tests for all roles, pages, and functionality.

## Test Coverage

### User Roles (6)
- **Teacher** - Ahmed Al-Harthi (`ahmed.harthi@school.om`)
- **Teacher** - Fatima Al-Saeedi (`fatima.saeedi@school.om`)
- **Teacher** - Mohammed Al-Balushi (`mohammed.balushi@school.om`)
- **Principal** - Abdullah Al-Hinai (`abdullah.hinai@school.om`)
- **Absence Officer** - Salim Al-Rashidi (`salim.rashidi@school.om`)
- **Student Affairs** - Maryam Al-Balushi (`maryam.balushi@school.om`)

### Dashboard Routes (29)
- `/dashboard` - Main dashboard
- `/dashboard/absences` - Absence management
- `/dashboard/active-exits` - Active exit requests
- `/dashboard/analytics` - Analytics & charts
- `/dashboard/attendance` - Attendance tracking
- `/dashboard/attendance-officer` - Attendance officer dashboard
- `/dashboard/behavior` - Behavior incidents
- `/dashboard/cards` - Student cards
- `/dashboard/exits` - Exit management
- `/dashboard/features` - Feature flags
- `/dashboard/find-student` - Student search
- `/dashboard/health-cards` - Health card management
- `/dashboard/history` - Activity history
- `/dashboard/late-returns` - Late return tracking
- `/dashboard/live-movement` - Live student movement
- `/dashboard/principal` - Principal dashboard
- `/dashboard/print-all` - Bulk card printing
- `/dashboard/print-student` - Single card printing
- `/dashboard/profile` - User profile
- `/dashboard/referrals` - Student referrals
- `/dashboard/reports` - Report generation
- `/dashboard/scanner` - QR scanner
- `/dashboard/schedule` - Class schedule
- `/dashboard/settings` - System settings
- `/dashboard/sponsors` - Student sponsors
- `/dashboard/student-affairs` - Student affairs dashboard
- `/dashboard/students` - Student management
- `/dashboard/support` - Support & help
- `/dashboard/teacher` - Teacher dashboard

### Scanner Modes (5)
- `attendance` - Mark attendance
- `exit` - Create exit request
- `exit_return` - Mark student returned
- `bus_checkin` - Bus boarding
- `trust_verify` - Verify student identity

## Running Tests

### Prerequisites
1. Dev server running on `http://localhost:2035`
2. Test users created in Supabase (see migrations)
3. Node.js and Playwright installed

### Quick Start

**Windows (PowerShell):**
```powershell
# Start dev server (separate terminal)
npm run dev

# Run tests
.\run-tests.ps1
```

**Linux/Mac:**
```bash
# Start dev server (separate terminal)
npm run dev

# Run tests
./run-tests.sh
```

### Manual Test Execution

```bash
# Run all tests
npx playwright test e2e/comprehensive-test.spec.ts

# Run specific test suite
npx playwright test e2e/comprehensive-test.spec.ts -g "Login Page"

# Run with UI mode (interactive)
npx playwright test e2e/comprehensive-test.spec.ts --ui

# Run in headed mode (see browser)
npx playwright test e2e/comprehensive-test.spec.ts --headed

# Run specific role tests
npx playwright test e2e/comprehensive-test.spec.ts -g "teacher"
npx playwright test e2e/comprehensive-test.spec.ts -g "principal"
```

## Test Structure

### `comprehensive-test.spec.ts`
Main test file with all test suites:

1. **All Roles - All Pages - All Buttons**
   - Tests every route for every role
   - Clicks all visible buttons
   - Captures screenshots

2. **Login Page**
   - Form validation
   - Language toggle
   - Test account visibility

3. **Scanner - All Modes**
   - Tests all 5 scanner modes
   - Verifies UI loads correctly

4. **Principal Specific Pages**
   - Principal dashboard
   - Referrals page

5. **Wizard Flows**
   - Behavior incident wizard
   - Exit request wizard
   - Print wizard

6. **Modals and Dialogs**
   - Student profile modal
   - Other interactive dialogs

7. **Settings - All Tabs**
   - Tab navigation
   - Settings forms

8. **Analytics and Reports**
   - Chart rendering
   - Report generation

9. **Live Tracking**
   - Real-time movement tracking

10. **Health Cards Management**
    - Health card CRUD operations

## Test Results

### Screenshots
All screenshots saved to: `test-results/screenshots/`

Structure:
```
test-results/screenshots/
├── login/
│   ├── login-main.png
│   ├── login-lang-toggle.png
│   └── test-accounts-visible.png
├── teacher/
│   └── Ahmed Al-Harthi/
│       ├── main.png
│       ├── attendance.png
│       ├── behavior.png
│       └── ...
├── principal/
│   └── Abdullah Al-Hinai/
│       ├── main.png
│       ├── analytics.png
│       └── ...
├── scanner/
│   ├── scanner-attendance.png
│   ├── scanner-exit.png
│   └── ...
├── wizards/
│   ├── behavior-wizard.png
│   ├── exit-wizard.png
│   └── print-wizard.png
└── ...
```

### HTML Report
View detailed test results:
```bash
npx playwright show-report
```

Opens browser with:
- Test pass/fail status
- Execution time
- Screenshots on failure
- Error stack traces
- Video recordings (on failure)

## Configuration

### `playwright.config.ts`
- **Workers**: 3 (parallel test execution)
- **Timeout**: 30s per test
- **Retries**: 0 (fail fast)
- **Base URL**: `http://localhost:2035`
- **Screenshots**: On failure
- **Video**: On failure
- **Trace**: On first retry

### Adjusting Performance

**Reduce parallelism** (if server overloaded):
```typescript
// playwright.config.ts
workers: 1, // Run tests sequentially
```

**Increase timeouts** (if tests timing out):
```typescript
// playwright.config.ts
timeout: 60000, // 60s per test
navigationTimeout: 30000, // 30s for page loads
```

## Troubleshooting

### Tests Timing Out
- Increase `timeout` in `playwright.config.ts`
- Reduce `workers` to 1
- Check dev server performance
- Verify Supabase connection

### Login Failures
- Verify test users exist in Supabase
- Check user passwords match
- Ensure RLS policies allow access
- Check Supabase auth lock warnings

### Supabase Lock Warnings
```
Lock "lock:sb-xxx-auth-token" was not released within 5000ms
```
**Fix**: Reduce `workers` to avoid concurrent auth requests

### Screenshots Not Captured
- Check `test-results/screenshots/` directory exists
- Verify disk space available
- Check file permissions

### Page Not Found (404)
- Verify route exists in `src/app/dashboard/`
- Check user role has access to route
- Review RLS policies

## CI/CD Integration

### GitHub Actions Example
```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright
        run: npx playwright install --with-deps
      
      - name: Run tests
        run: npx playwright test e2e/comprehensive-test.spec.ts
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

## Best Practices

1. **Run tests locally before pushing**
2. **Keep test users separate from production**
3. **Review screenshots after test runs**
4. **Update tests when routes change**
5. **Monitor test execution time**
6. **Fix flaky tests immediately**

## Maintenance

### Adding New Routes
1. Add route to `DASHBOARD_ROUTES` array
2. Tests will automatically include it

### Adding New User Roles
1. Create user in Supabase
2. Add to `TEST_ACCOUNTS` array
3. Tests will automatically include it

### Adding New Test Suites
```typescript
test.describe('My New Feature', () => {
  test.beforeEach(async ({ page }) => {
    const user = TEST_ACCOUNTS.find(a => a.role === 'teacher');
    await login(page, user!.email, user!.password);
  });

  test('Feature works correctly', async ({ page }) => {
    await page.goto('/dashboard/my-feature');
    // Your test logic
  });
});
```

## Support

For issues or questions:
1. Check test output logs
2. Review HTML report
3. Check screenshots
4. Review Playwright docs: https://playwright.dev
