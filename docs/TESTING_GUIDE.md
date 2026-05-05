# Testing Guide

## Overview

Comprehensive testing strategy for DABT covering unit tests, integration tests, E2E tests, and performance testing.

**Testing Philosophy:**
- Test behavior, not implementation
- Write tests that provide confidence
- Maintain fast test execution
- Prioritize critical paths
- Automate everything

---

## Testing Stack

### Tools

- **Unit Testing**: Jest + React Testing Library
- **E2E Testing**: Playwright
- **API Testing**: Supertest
- **Performance**: Lighthouse CI
- **Coverage**: Istanbul (via Jest)
- **Mocking**: MSW (Mock Service Worker)

### Configuration

**jest.config.js:**
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy'
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.tsx',
    '!src/**/__tests__/**'
  ],
  coverageThresholds: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  }
};
```

**playwright.config.ts:**
```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] }
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] }
    }
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI
  }
});
```

---

## Unit Testing

### Component Testing

**Basic Component Test:**
```typescript
// components/student-card.test.tsx
import { render, screen } from '@testing-library/react';
import { StudentCard } from './student-card';

describe('StudentCard', () => {
  const mockStudent = {
    id: 1,
    name_ar: 'أحمد محمد',
    name_en: 'Ahmed Mohammed',
    grade: 5,
    section: 'A'
  };
  
  it('renders student information', () => {
    render(<StudentCard student={mockStudent} />);
    
    expect(screen.getByText('Ahmed Mohammed')).toBeInTheDocument();
    expect(screen.getByText('Grade 5-A')).toBeInTheDocument();
  });
  
  it('displays Arabic name when language is Arabic', () => {
    render(
      <LanguageProvider initialLanguage="ar">
        <StudentCard student={mockStudent} />
      </LanguageProvider>
    );
    
    expect(screen.getByText('أحمد محمد')).toBeInTheDocument();
  });
});
```

**Testing User Interactions:**
```typescript
// components/attendance-scanner.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AttendanceScanner } from './attendance-scanner';

describe('AttendanceScanner', () => {
  it('scans QR code and displays success message', async () => {
    const onScan = jest.fn();
    render(<AttendanceScanner onScan={onScan} />);
    
    // Simulate QR code scan
    const scanButton = screen.getByRole('button', { name: /scan/i });
    fireEvent.click(scanButton);
    
    // Mock QR code detection
    fireEvent(window, new CustomEvent('qr-detected', {
      detail: { studentId: 123 }
    }));
    
    await waitFor(() => {
      expect(onScan).toHaveBeenCalledWith(123);
      expect(screen.getByText(/success/i)).toBeInTheDocument();
    });
  });
  
  it('displays error for invalid QR code', async () => {
    render(<AttendanceScanner />);
    
    fireEvent(window, new CustomEvent('qr-detected', {
      detail: { studentId: null }
    }));
    
    await waitFor(() => {
      expect(screen.getByText(/invalid qr code/i)).toBeInTheDocument();
    });
  });
});
```

**Testing Async Components:**
```typescript
// components/student-list.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { StudentList } from './student-list';
import { server } from '@/mocks/server';
import { rest } from 'msw';

describe('StudentList', () => {
  it('loads and displays students', async () => {
    render(<StudentList grade={5} />);
    
    // Loading state
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
    
    // Wait for data
    await waitFor(() => {
      expect(screen.getByText('Ahmed Mohammed')).toBeInTheDocument();
      expect(screen.getByText('Sara Ali')).toBeInTheDocument();
    });
  });
  
  it('displays error message on fetch failure', async () => {
    // Mock API error
    server.use(
      rest.get('/api/students', (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ error: 'Server error' }));
      })
    );
    
    render(<StudentList grade={5} />);
    
    await waitFor(() => {
      expect(screen.getByText(/error loading students/i)).toBeInTheDocument();
    });
  });
});
```

### Hook Testing

**Custom Hook Test:**
```typescript
// hooks/use-attendance.test.ts
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAttendance } from './use-attendance';

describe('useAttendance', () => {
  it('fetches attendance data', async () => {
    const { result } = renderHook(() => useAttendance({ date: '2026-05-05' }));
    
    expect(result.current.isLoading).toBe(true);
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toHaveLength(10);
    });
  });
  
  it('scans attendance successfully', async () => {
    const { result } = renderHook(() => useAttendance({ date: '2026-05-05' }));
    
    await act(async () => {
      await result.current.scanAttendance(123, 'present');
    });
    
    expect(result.current.data).toContainEqual(
      expect.objectContaining({ student_id: 123, status: 'present' })
    );
  });
});
```

### Utility Function Testing

**Pure Function Test:**
```typescript
// lib/utils/date.test.ts
import { formatDate, isSchoolDay, getAcademicYear } from './date';

describe('Date Utilities', () => {
  describe('formatDate', () => {
    it('formats date in Arabic locale', () => {
      const date = new Date('2026-05-05');
      expect(formatDate(date, 'ar')).toBe('٥ مايو ٢٠٢٦');
    });
    
    it('formats date in English locale', () => {
      const date = new Date('2026-05-05');
      expect(formatDate(date, 'en')).toBe('May 5, 2026');
    });
  });
  
  describe('isSchoolDay', () => {
    it('returns true for weekdays', () => {
      const monday = new Date('2026-05-04'); // Monday
      expect(isSchoolDay(monday)).toBe(true);
    });
    
    it('returns false for Friday', () => {
      const friday = new Date('2026-05-08'); // Friday
      expect(isSchoolDay(friday)).toBe(false);
    });
    
    it('returns false for Saturday', () => {
      const saturday = new Date('2026-05-09'); // Saturday
      expect(isSchoolDay(saturday)).toBe(false);
    });
  });
});
```

---

## Integration Testing

### API Route Testing

**Testing Protected Routes:**
```typescript
// app/api/attendance/scan/route.test.ts
import { POST } from './route';
import { createMockRequest } from '@/tests/utils/mock-request';
import { generateTestToken } from '@/tests/utils/auth';

describe('POST /api/attendance/scan', () => {
  it('scans attendance successfully', async () => {
    const token = generateTestToken({ role: 'teacher', school_id: 'school-1' });
    
    const req = createMockRequest({
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        student_id: 123,
        status: 'present',
        period: 1
      }
    });
    
    const response = await POST(req);
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.attendance).toMatchObject({
      student_id: 123,
      status: 'present',
      period: 1
    });
  });
  
  it('returns 401 for missing token', async () => {
    const req = createMockRequest({
      method: 'POST',
      body: { student_id: 123, status: 'present' }
    });
    
    const response = await POST(req);
    expect(response.status).toBe(401);
  });
  
  it('returns 403 for unauthorized student access', async () => {
    const token = generateTestToken({ role: 'teacher', school_id: 'school-1' });
    
    const req = createMockRequest({
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        student_id: 999, // Student from different school
        status: 'present'
      }
    });
    
    const response = await POST(req);
    expect(response.status).toBe(403);
  });
  
  it('validates input schema', async () => {
    const token = generateTestToken({ role: 'teacher' });
    
    const req = createMockRequest({
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        student_id: 'invalid', // Should be number
        status: 'invalid_status' // Invalid enum value
      }
    });
    
    const response = await POST(req);
    expect(response.status).toBe(400);
  });
});
```

### Database Integration Tests

**Testing Database Operations:**
```typescript
// lib/queries/students.test.ts
import { createTestClient } from '@/tests/utils/supabase';
import { getStudents, createStudent, updateStudent } from './students';

describe('Student Queries', () => {
  let supabase: ReturnType<typeof createTestClient>;
  
  beforeEach(() => {
    supabase = createTestClient();
  });
  
  afterEach(async () => {
    // Clean up test data
    await supabase.from('students').delete().eq('school_id', 'test-school');
  });
  
  it('fetches students by grade', async () => {
    // Seed test data
    await supabase.from('students').insert([
      { school_id: 'test-school', name: 'Student 1', grade: 5 },
      { school_id: 'test-school', name: 'Student 2', grade: 5 },
      { school_id: 'test-school', name: 'Student 3', grade: 6 }
    ]);
    
    const students = await getStudents(supabase, { grade: 5 });
    
    expect(students).toHaveLength(2);
    expect(students.every(s => s.grade === 5)).toBe(true);
  });
  
  it('creates student with validation', async () => {
    const studentData = {
      school_id: 'test-school',
      name_ar: 'أحمد محمد',
      name_en: 'Ahmed Mohammed',
      grade: 5,
      section: 'A'
    };
    
    const student = await createStudent(supabase, studentData);
    
    expect(student).toMatchObject(studentData);
    expect(student.id).toBeDefined();
  });
  
  it('enforces RLS policies', async () => {
    // Create client with different school context
    const otherSchoolClient = createTestClient({ school_id: 'other-school' });
    
    // Try to access students from different school
    const students = await getStudents(otherSchoolClient, {});
    
    // Should return empty (RLS blocks access)
    expect(students).toHaveLength(0);
  });
});
```

---

## End-to-End Testing

### User Flow Tests

**Complete Attendance Flow:**
```typescript
// tests/e2e/attendance-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Attendance Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login as teacher
    await page.goto('/login');
    await page.fill('[name="email"]', 'teacher@test.com');
    await page.fill('[name="password"]', 'password');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
  });
  
  test('complete attendance scanning workflow', async ({ page }) => {
    // Navigate to scanner
    await page.goto('/attendance/scanner');
    await expect(page.locator('h1')).toContainText('Scan Attendance');
    
    // Start scanning
    await page.click('button:has-text("Start Scanner")');
    await expect(page.locator('.camera-view')).toBeVisible();
    
    // Simulate QR code scan
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('qr-scanned', {
        detail: { studentId: 123 }
      }));
    });
    
    // Verify success
    await expect(page.locator('.success-toast')).toBeVisible();
    await expect(page.locator('.success-toast')).toContainText('Attendance recorded');
    
    // Verify student appears in scanned list
    await expect(page.locator('.scanned-students')).toContainText('Ahmed Mohammed');
    
    // Navigate to attendance report
    await page.click('a:has-text("View Report")');
    await page.waitForURL('/attendance/report');
    
    // Verify attendance appears in report
    await expect(page.locator('table')).toContainText('Ahmed Mohammed');
    await expect(page.locator('table')).toContainText('Present');
  });
  
  test('handles duplicate scan', async ({ page }) => {
    await page.goto('/attendance/scanner');
    await page.click('button:has-text("Start Scanner")');
    
    // Scan same student twice
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('qr-scanned', {
        detail: { studentId: 123 }
      }));
    });
    
    await page.waitForTimeout(1000);
    
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('qr-scanned', {
        detail: { studentId: 123 }
      }));
    });
    
    // Verify error message
    await expect(page.locator('.error-toast')).toBeVisible();
    await expect(page.locator('.error-toast')).toContainText('Already scanned');
  });
});
```

**Exit Request Flow:**
```typescript
// tests/e2e/exit-request-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Exit Request Flow', () => {
  test('creates and completes exit request', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'teacher@test.com');
    await page.fill('[name="password"]', 'password');
    await page.click('button[type="submit"]');
    
    // Navigate to exit requests
    await page.goto('/exits/create');
    
    // Search for student
    await page.fill('[name="student_search"]', 'Ahmed');
    await page.click('text=Ahmed Mohammed');
    
    // Select exit type
    await page.selectOption('[name="exit_type"]', 'bathroom');
    
    // Add reason
    await page.fill('[name="reason"]', 'Student requested bathroom break');
    
    // Submit request
    await page.click('button:has-text("Create Exit Request")');
    
    // Verify success
    await expect(page.locator('.success-toast')).toBeVisible();
    
    // Navigate to active exits
    await page.goto('/exits/active');
    
    // Verify exit appears in list
    await expect(page.locator('table')).toContainText('Ahmed Mohammed');
    await expect(page.locator('table')).toContainText('Bathroom');
    
    // Mark as returned
    await page.click('button:has-text("Mark Returned")');
    
    // Verify completion
    await expect(page.locator('.success-toast')).toContainText('Exit completed');
    await expect(page.locator('table')).not.toContainText('Ahmed Mohammed');
  });
});
```

### Visual Regression Testing

**Screenshot Comparison:**
```typescript
// tests/e2e/visual-regression.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Visual Regression', () => {
  test('dashboard layout matches baseline', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Wait for content to load
    await page.waitForSelector('.dashboard-stats');
    
    // Take screenshot
    await expect(page).toHaveScreenshot('dashboard.png', {
      fullPage: true,
      maxDiffPixels: 100
    });
  });
  
  test('attendance scanner UI matches baseline', async ({ page }) => {
    await page.goto('/attendance/scanner');
    await page.waitForSelector('.scanner-container');
    
    await expect(page).toHaveScreenshot('scanner.png');
  });
});
```

---

## Performance Testing

### Lighthouse CI

**Configuration:**
```javascript
// lighthouserc.js
module.exports = {
  ci: {
    collect: {
      url: [
        'http://localhost:3000/',
        'http://localhost:3000/dashboard',
        'http://localhost:3000/attendance/scanner'
      ],
      numberOfRuns: 3
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.9 }]
      }
    },
    upload: {
      target: 'temporary-public-storage'
    }
  }
};
```

### Load Testing

**Artillery Configuration:**
```yaml
# artillery.yml
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 10
      name: "Warm up"
    - duration: 120
      arrivalRate: 50
      name: "Sustained load"
    - duration: 60
      arrivalRate: 100
      name: "Peak load"
  
scenarios:
  - name: "Scan attendance"
    flow:
      - post:
          url: "/api/attendance/scan"
          headers:
            Authorization: "Bearer {{ token }}"
          json:
            student_id: "{{ $randomNumber(1, 1000) }}"
            status: "present"
            period: 1
```

---

## Test Data Management

### Fixtures

**Test Data Factory:**
```typescript
// tests/fixtures/students.ts
import { faker } from '@faker-js/faker';

export function createStudent(overrides = {}) {
  return {
    id: faker.number.int({ min: 1, max: 10000 }),
    school_id: 'test-school',
    student_number: faker.string.alphanumeric(10),
    name_ar: faker.person.fullName(),
    name_en: faker.person.fullName(),
    grade: faker.number.int({ min: 1, max: 12 }),
    section: faker.helpers.arrayElement(['A', 'B', 'C']),
    is_active: true,
    ...overrides
  };
}

export function createStudents(count: number, overrides = {}) {
  return Array.from({ length: count }, () => createStudent(overrides));
}
```

### Database Seeding

**Test Seed Script:**
```typescript
// tests/utils/seed.ts
import { createClient } from '@supabase/supabase-js';

export async function seedTestData() {
  const supabase = createClient(
    process.env.TEST_SUPABASE_URL!,
    process.env.TEST_SUPABASE_KEY!
  );
  
  // Create test school
  const { data: school } = await supabase
    .from('schools')
    .insert({ id: 'test-school', name: 'Test School' })
    .select()
    .single();
  
  // Create test users
  await supabase.from('users').insert([
    {
      id: 'teacher-1',
      school_id: school.id,
      email: 'teacher@test.com',
      role: 'teacher'
    },
    {
      id: 'principal-1',
      school_id: school.id,
      email: 'principal@test.com',
      role: 'principal'
    }
  ]);
  
  // Create test students
  const students = createStudents(50, { school_id: school.id });
  await supabase.from('students').insert(students);
}

export async function cleanupTestData() {
  const supabase = createClient(
    process.env.TEST_SUPABASE_URL!,
    process.env.TEST_SUPABASE_KEY!
  );
  
  await supabase.from('schools').delete().eq('id', 'test-school');
}
```

---

## Mocking

### MSW (Mock Service Worker)

**Setup:**
```typescript
// mocks/handlers.ts
import { rest } from 'msw';

export const handlers = [
  rest.get('/api/students', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json([
        { id: 1, name: 'Ahmed Mohammed', grade: 5 },
        { id: 2, name: 'Sara Ali', grade: 5 }
      ])
    );
  }),
  
  rest.post('/api/attendance/scan', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        success: true,
        attendance: {
          id: 'uuid',
          student_id: req.body.student_id,
          status: req.body.status
        }
      })
    );
  })
];

// mocks/server.ts
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);

// jest.setup.ts
import { server } from './mocks/server';

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

---

## CI/CD Integration

### GitHub Actions

**.github/workflows/test.yml:**
```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run linter
        run: npm run lint
      
      - name: Run type check
        run: npm run type-check
      
      - name: Run unit tests
        run: npm test -- --coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
      
      - name: Run E2E tests
        run: npm run test:e2e
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

---

## Best Practices

### Testing Principles

1. **Test Behavior, Not Implementation**
   - Focus on what the component does, not how
   - Avoid testing internal state
   - Test from user's perspective

2. **Write Maintainable Tests**
   - Use descriptive test names
   - Keep tests simple and focused
   - Avoid test interdependencies

3. **Fast Feedback**
   - Keep unit tests fast (< 1s each)
   - Run tests in parallel
   - Use watch mode during development

4. **Realistic Tests**
   - Use realistic test data
   - Test edge cases
   - Test error scenarios

5. **Coverage Goals**
   - Aim for 70%+ code coverage
   - 100% coverage for critical paths
   - Don't chase 100% blindly

---

## Running Tests

### Commands

```bash
# Unit tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage

# E2E tests
npm run test:e2e

# E2E in UI mode
npm run test:e2e:ui

# Specific test file
npm test -- student-card.test.tsx

# Update snapshots
npm test -- -u

# Performance tests
npm run test:performance
```

---

**Document Version**: 1.0  
**Last Updated**: 2026-05-05  
**Maintained By**: Scientific Innovation and Research Department, Muscat Directorate
