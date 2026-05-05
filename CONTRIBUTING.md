# Contributing to DABT

Thank you for your interest in contributing to DABT! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing Requirements](#testing-requirements)
- [Documentation](#documentation)
- [Community](#community)

---

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors, regardless of background or identity.

### Expected Behavior

- Be respectful and considerate
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Accept responsibility for mistakes
- Prioritize the project's best interests

### Unacceptable Behavior

- Harassment or discrimination
- Trolling or insulting comments
- Publishing private information
- Unprofessional conduct

### Enforcement

Violations can be reported to the project maintainers. All complaints will be reviewed and investigated promptly and fairly.

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git
- Supabase account (for database access)
- Basic knowledge of Next.js, React, and TypeScript

### Setup Development Environment

1. **Fork the Repository**
   ```bash
   # Fork on GitHub, then clone your fork
   git clone https://github.com/YOUR_USERNAME/dabt.git
   cd dabt
   ```

2. **Add Upstream Remote**
   ```bash
   git remote add upstream https://github.com/bitreonx/Dabt.git
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```

4. **Configure Environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your credentials
   ```

5. **Setup Database**
   ```bash
   npx supabase link --project-ref your-project-ref
   npx supabase db push
   ```

6. **Start Development Server**
   ```bash
   npm run dev
   ```

---

## Development Workflow

### 1. Create a Branch

```bash
# Update your fork
git checkout main
git pull upstream main

# Create feature branch
git checkout -b feature/your-feature-name
```

**Branch Naming Convention:**
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation changes
- `refactor/` - Code refactoring
- `test/` - Test additions/changes
- `chore/` - Maintenance tasks

### 2. Make Changes

- Write clean, readable code
- Follow coding standards (see below)
- Add tests for new functionality
- Update documentation as needed

### 3. Test Your Changes

```bash
# Run linter
npm run lint

# Run type check
npm run type-check

# Run tests
npm test

# Run E2E tests
npm run test:e2e
```

### 4. Commit Your Changes

```bash
git add .
git commit -m "feat: add new feature"
```

See [Commit Guidelines](#commit-guidelines) for commit message format.

### 5. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 6. Create Pull Request

- Go to GitHub and create a pull request
- Fill out the PR template completely
- Link related issues
- Request review from maintainers

---

## Coding Standards

### TypeScript

**Strict Mode:**
- Enable strict mode in `tsconfig.json`
- No `any` types (use `unknown` if needed)
- Explicit return types for functions
- Proper null/undefined handling

**Example:**
```typescript
// ✅ GOOD
interface Student {
  id: number;
  name: string;
  grade: number;
}

function getStudent(id: number): Promise<Student | null> {
  // Implementation
}

// ❌ BAD
function getStudent(id) {
  // No types
}
```

### React Components

**Functional Components:**
```typescript
// ✅ GOOD: Typed props, clear structure
interface StudentCardProps {
  student: Student;
  onSelect?: (id: number) => void;
}

export function StudentCard({ student, onSelect }: StudentCardProps) {
  const handleClick = () => {
    onSelect?.(student.id);
  };
  
  return (
    <div onClick={handleClick}>
      <h3>{student.name}</h3>
    </div>
  );
}

// ❌ BAD: No types, unclear structure
export function StudentCard(props) {
  return <div>{props.student.name}</div>;
}
```

**Server vs Client Components:**
```typescript
// Server Component (default)
export default async function Page() {
  const data = await fetchData();
  return <div>{data}</div>;
}

// Client Component (explicit)
'use client';

import { useState } from 'react';

export function InteractiveComponent() {
  const [state, setState] = useState(false);
  return <button onClick={() => setState(!state)}>Toggle</button>;
}
```

### File Naming

- **Components**: `kebab-case.tsx` (e.g., `student-card.tsx`)
- **Hooks**: `use-feature-name.ts` (e.g., `use-attendance.ts`)
- **Types**: `feature.types.ts` (e.g., `attendance.types.ts`)
- **Utils**: `kebab-case.ts` (e.g., `date-utils.ts`)

### Code Organization

```
src/features/feature-name/
├── components/
│   ├── feature-card.tsx
│   └── feature-list.tsx
├── hooks/
│   └── use-feature.ts
├── types/
│   └── index.ts
└── utils/
    └── helpers.ts
```

### Comments

```typescript
// ✅ GOOD: Explain WHY, not WHAT
// Use cached data to reduce database load during peak hours
const cachedData = await getFromCache(key);

// ❌ BAD: Obvious comment
// Get data from cache
const cachedData = await getFromCache(key);
```

---

## Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code formatting (no logic change)
- `refactor`: Code refactoring
- `test`: Test additions/changes
- `chore`: Maintenance tasks
- `perf`: Performance improvements

**Examples:**
```bash
feat(attendance): add QR code scanner
fix(auth): resolve token expiration issue
docs(api): update endpoint documentation
refactor(database): optimize student queries
test(components): add StudentCard tests
chore(deps): update dependencies
```

### Commit Best Practices

- **Atomic commits**: One logical change per commit
- **Clear messages**: Describe what and why
- **Present tense**: "add feature" not "added feature"
- **Imperative mood**: "fix bug" not "fixes bug"
- **Reference issues**: "fixes #123" or "relates to #456"

---

## Pull Request Process

### Before Submitting

- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Tests added/updated
- [ ] Tests pass locally
- [ ] Documentation updated
- [ ] No merge conflicts
- [ ] Commit messages follow guidelines

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix (non-breaking change)
- [ ] New feature (non-breaking change)
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] E2E tests added/updated
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No new warnings
- [ ] Tests pass locally
- [ ] Commit messages follow guidelines

## Related Issues
Fixes #123
Relates to #456
```

### Review Process

1. **Automated Checks**: CI/CD runs tests and linters
2. **Code Review**: Maintainers review code
3. **Feedback**: Address review comments
4. **Approval**: At least one maintainer approval required
5. **Merge**: Maintainer merges PR

### After Merge

- Delete your feature branch
- Update your fork
- Close related issues

---

## Testing Requirements

### Unit Tests

Required for:
- New components
- New hooks
- New utility functions
- Bug fixes

**Example:**
```typescript
// components/student-card.test.tsx
import { render, screen } from '@testing-library/react';
import { StudentCard } from './student-card';

describe('StudentCard', () => {
  it('renders student name', () => {
    const student = { id: 1, name: 'Ahmed' };
    render(<StudentCard student={student} />);
    expect(screen.getByText('Ahmed')).toBeInTheDocument();
  });
});
```

### Integration Tests

Required for:
- New API endpoints
- Database operations
- Complex workflows

### E2E Tests

Required for:
- New user flows
- Critical paths
- UI changes

### Coverage Requirements

- **Minimum**: 70% overall coverage
- **Critical paths**: 100% coverage
- **New code**: 80% coverage

---

## Documentation

### Code Documentation

**JSDoc for Public APIs:**
```typescript
/**
 * Scans student attendance using QR code
 * @param studentId - The student's unique identifier
 * @param status - Attendance status (present, late, absent)
 * @returns Promise resolving to attendance record
 * @throws {ValidationError} If student ID is invalid
 */
export async function scanAttendance(
  studentId: number,
  status: AttendanceStatus
): Promise<AttendanceRecord> {
  // Implementation
}
```

### README Updates

Update README.md when:
- Adding new features
- Changing setup process
- Modifying dependencies
- Updating requirements

### API Documentation

Update `docs/API_REFERENCE.md` when:
- Adding new endpoints
- Changing request/response formats
- Modifying authentication
- Adding new parameters

### Architecture Documentation

Update `docs/SYSTEM_ARCHITECTURE.md` when:
- Making architectural changes
- Adding new patterns
- Changing technology stack
- Modifying data flow

---

## Community

### Communication Channels

- **GitHub Issues**: Bug reports, feature requests
- **GitHub Discussions**: Questions, ideas, general discussion
- **Pull Requests**: Code contributions

### Getting Help

- Check existing documentation
- Search closed issues
- Ask in GitHub Discussions
- Contact maintainers

### Recognition

Contributors are recognized in:
- README.md contributors section
- Release notes
- Project documentation

---

## Development Tips

### Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run lint            # Run linter
npm run lint:fix        # Fix linting issues
npm run type-check      # TypeScript check

# Testing
npm test                # Run unit tests
npm run test:watch      # Watch mode
npm run test:coverage   # Coverage report
npm run test:e2e        # E2E tests

# Database
npx supabase db push    # Push migrations
npx supabase db reset   # Reset database
npx supabase gen types  # Generate types
```

### Debugging

**VS Code Launch Configuration:**
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev"
    }
  ]
}
```

### Common Issues

**Port Already in Use:**
```bash
npx kill-port 3000
```

**Module Not Found:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**TypeScript Errors:**
```bash
npx supabase gen types typescript --local > src/types/database.types.ts
rm -rf .next
npm run dev
```

---

## License

By contributing to DABT, you agree that your contributions will be licensed under the project's license.

---

## Questions?

If you have questions about contributing, please:
1. Check the documentation
2. Search existing issues
3. Ask in GitHub Discussions
4. Contact maintainers

Thank you for contributing to DABT! 🎉

---

**Document Version**: 1.0  
**Last Updated**: 2026-05-05  
**Maintained By**: Scientific Innovation and Research Department, Muscat Directorate
