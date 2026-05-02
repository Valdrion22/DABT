# Testing Strategy

## Test Structure

- **Unit tests:** `src/lib/**/__tests__/*.test.ts`
- **Component tests:** `src/components/**/*.test.tsx`
- **Integration tests:** API route tests

## Running Tests

```bash
npm test                    # Run all tests
npm test -- attendance      # Run tests matching filename
npm test -- --watch         # Watch mode
npm test -- --coverage      # With coverage report
npm run test:coverage       # Generate coverage HTML
```

## Test Setup

- Jest configured in `jest.config.js`
- Test environment: jsdom (for React components)
- Setup file: `jest.setup.ts`
- Path alias: `@/` resolves to `src/`

## Writing Unit Tests

```typescript
// src/lib/utils/__tests__/helpers.test.ts
import { formatStudentName } from '../helpers';

describe('formatStudentName', () => {
  it('formats Arabic name correctly', () => {
    const result = formatStudentName('أحمد محمد', 'ar');
    expect(result).toBe('أحمد محمد');
  });
  
  it('formats English name correctly', () => {
    const result = formatStudentName('Ahmed Mohammed', 'en');
    expect(result).toBe('Ahmed Mohammed');
  });
});
```

## Writing Component Tests

```typescript
// src/components/student-card.test.tsx
import { render, screen } from '@testing-library/react';
import { StudentCard } from './student-card';

describe('StudentCard', () => {
  it('renders student name', () => {
    render(<StudentCard name="Ahmed" grade={10} />);
    expect(screen.getByText('Ahmed')).toBeInTheDocument();
  });
  
  it('displays grade correctly', () => {
    render(<StudentCard name="Ahmed" grade={10} />);
    expect(screen.getByText('Grade 10')).toBeInTheDocument();
  });
});
```

## Writing API Tests

```typescript
// src/app/api/attendance/__tests__/route.test.ts
import { POST } from '../route';
import { createMocks } from 'node-mocks-http';

describe('POST /api/attendance', () => {
  it('creates attendance record', async () => {
    const { req } = createMocks({
      method: 'POST',
      body: { student_id: '123', status: 'present' },
    });
    
    const response = await POST(req);
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
  });
});
```

## Mocking Supabase

```typescript
// jest.setup.ts or test file
jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(() => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => ({ data: mockData, error: null })),
        })),
      })),
    })),
  })),
}));
```

## Test Coverage Goals

- **Critical paths:** 80%+ coverage
- **Utilities:** 90%+ coverage
- **Components:** 70%+ coverage
- **API routes:** 80%+ coverage

## Best Practices

- Test behavior, not implementation
- Use descriptive test names
- Keep tests isolated (no shared state)
- Mock external dependencies
- Test edge cases and error conditions
- Use `data-testid` for complex selectors
