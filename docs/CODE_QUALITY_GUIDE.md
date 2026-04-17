# Code Quality Guide

## Quick Reference for Bug Fixes and Best Practices

---

## 🎯 Overview

This guide provides quick reference for the code quality improvements implemented in response to the bug scan report. Use this as a daily reference when writing code.

---

## 📝 Logging Best Practices

### ✅ DO: Use the Logger Utility

```typescript
import { logger } from '@/lib/utils/logger';

// Good - Structured logging with context
logger.info('User action completed', { 
  userId: user.id, 
  action: 'profile_update' 
});

// Good - Error logging with error object
logger.error('Failed to save data', error, { 
  userId: user.id 
});

// Good - Specialized logging
logger.middleware('Request processed', { path, duration });
logger.api('API call', { endpoint, status });
logger.auth('Login attempt', { email });
logger.database('Query executed', { table, rows });
```

### ❌ DON'T: Use console.log

```typescript
// Bad - No structure, always logs
console.log('User logged in');

// Bad - Hard to filter in production
console.log('Error:', error);

// Bad - No context
console.log(data);
```

### Log Levels

- **debug**: Development debugging (not shown in production)
- **info**: General information (not shown in production)
- **warn**: Warning messages (shown in all environments)
- **error**: Error messages (shown in all environments)

---

## 🛡️ Error Handling Best Practices

### ✅ DO: Use Error Handler Utilities

```typescript
import { 
  handleAsync, 
  ValidationError, 
  NotFoundError,
  AuthenticationError,
  formatErrorResponse 
} from '@/lib/utils/error-handler';

// Good - Safe async handling
async function fetchUser(id: string) {
  const [user, error] = await handleAsync(
    supabase.from('users').select('*').eq('id', id).single(),
    'Failed to fetch user'
  );

  if (error) {
    throw new NotFoundError('User');
  }

  return user;
}

// Good - Throw specific errors
function validateEmail(email: string) {
  if (!email) {
    throw new ValidationError('Email is required', 'email');
  }
  
  if (!email.includes('@')) {
    throw new ValidationError('Invalid email format', 'email');
  }
}

// Good - API route error handling
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await processData(body);
    return NextResponse.json(result);
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    return NextResponse.json(errorResponse, { 
      status: errorResponse.statusCode 
    });
  }
}
```

### ❌ DON'T: Ignore Errors or Use Generic Handling

```typescript
// Bad - Swallowing errors
try {
  await riskyOperation();
} catch (error) {
  // Silent failure
}

// Bad - Generic error messages
throw new Error('Something went wrong');

// Bad - No error handling
async function fetchData() {
  const data = await fetch('/api/data'); // Can throw!
  return data.json(); // Can throw!
}

// Bad - Exposing internal errors to users
catch (error) {
  return { error: error.stack }; // Security risk!
}
```

### Available Error Classes

```typescript
// Validation errors (400)
throw new ValidationError('Invalid input', 'fieldName');

// Authentication errors (401)
throw new AuthenticationError('Login required');

// Authorization errors (403)
throw new AuthorizationError('Insufficient permissions');

// Not found errors (404)
throw new NotFoundError('Resource');

// Database errors (500)
throw new DatabaseError('Query failed', originalError);

// Generic app errors
throw new AppError('Custom message', 'ERROR_CODE', 500);
```

---

## 🔒 Security Best Practices

### ✅ DO: Validate and Sanitize Input

```typescript
// Good - Validate before use
function createUser(data: unknown) {
  if (!data || typeof data !== 'object') {
    throw new ValidationError('Invalid data');
  }

  const { email, name } = data as { email?: string; name?: string };
  
  if (!email || !email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
    throw new ValidationError('Invalid email', 'email');
  }

  if (!name || name.length < 2) {
    throw new ValidationError('Name too short', 'name');
  }

  return { email, name };
}

// Good - Use parameterized queries (Supabase does this automatically)
const { data } = await supabase
  .from('users')
  .select('*')
  .eq('email', userEmail); // Safe - parameterized

// Good - Check permissions
async function deleteUser(userId: string, currentUser: User) {
  if (currentUser.role !== 'admin') {
    throw new AuthorizationError('Only admins can delete users');
  }
  
  // Proceed with deletion
}
```

### ❌ DON'T: Trust User Input

```typescript
// Bad - No validation
function createUser(data: any) {
  return supabase.from('users').insert(data); // Dangerous!
}

// Bad - SQL injection risk (if using raw SQL)
const query = `SELECT * FROM users WHERE email = '${email}'`; // Never do this!

// Bad - No permission check
async function deleteUser(userId: string) {
  await supabase.from('users').delete().eq('id', userId); // Anyone can delete!
}

// Bad - Exposing sensitive data
return { user, password: user.password }; // Never expose passwords!
```

---

## 📊 Type Safety Best Practices

### ✅ DO: Use Explicit Types

```typescript
// Good - Explicit return type
async function fetchUser(id: string): Promise<User | null> {
  const [user, error] = await handleAsync(
    supabase.from('users').select('*').eq('id', id).single()
  );
  
  return error ? null : user;
}

// Good - Type guards
function isUser(data: unknown): data is User {
  return (
    typeof data === 'object' &&
    data !== null &&
    'id' in data &&
    'email' in data
  );
}

// Good - Proper typing for props
interface UserCardProps {
  user: User;
  onEdit?: (user: User) => void;
  className?: string;
}

export function UserCard({ user, onEdit, className }: UserCardProps) {
  // Implementation
}
```

### ❌ DON'T: Use 'any' or Skip Types

```typescript
// Bad - Using 'any'
function processData(data: any) { // Loses all type safety
  return data.something.nested; // Can crash at runtime
}

// Bad - No return type
async function fetchUser(id: string) { // What does this return?
  return await supabase.from('users').select('*').eq('id', id);
}

// Bad - Implicit any
function handleClick(event) { // event is 'any'
  console.log(event.target.value);
}
```

---

## 🎨 Code Style Best Practices

### ✅ DO: Follow Consistent Patterns

```typescript
// Good - Consistent naming
const userId = '123';
const userName = 'John';
const userEmail = 'john@example.com';

// Good - Consistent imports
import { User } from '@/types/user';
import { logger } from '@/lib/utils/logger';
import { Button } from '@/components/ui/button';

// Good - Consistent error handling
async function operation1() {
  const [result, error] = await handleAsync(asyncOp());
  if (error) throw new AppError('Operation 1 failed', 'OP1_ERROR');
  return result;
}

async function operation2() {
  const [result, error] = await handleAsync(asyncOp());
  if (error) throw new AppError('Operation 2 failed', 'OP2_ERROR');
  return result;
}
```

### ❌ DON'T: Mix Patterns

```typescript
// Bad - Inconsistent naming
const user_id = '123';
const UserName = 'John';
const useremail = 'john@example.com';

// Bad - Inconsistent error handling
async function operation1() {
  try {
    return await asyncOp();
  } catch (error) {
    console.error(error);
    return null;
  }
}

async function operation2() {
  const result = await asyncOp(); // No error handling!
  return result;
}
```

---

## 🧪 Testing Best Practices

### ✅ DO: Write Testable Code

```typescript
// Good - Pure function, easy to test
export function calculateTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// Good - Dependency injection
export function createUserService(db: Database) {
  return {
    async getUser(id: string) {
      return db.users.findById(id);
    }
  };
}

// Good - Error cases are testable
export function divideNumbers(a: number, b: number): number {
  if (b === 0) {
    throw new ValidationError('Cannot divide by zero', 'divisor');
  }
  return a / b;
}
```

### ❌ DON'T: Write Untestable Code

```typescript
// Bad - Hard to test (global state)
let currentUser: User | null = null;

export function getCurrentUser() {
  return currentUser;
}

// Bad - Hard to test (hidden dependencies)
export async function getUser(id: string) {
  const db = new Database(); // Can't mock this!
  return db.users.findById(id);
}

// Bad - Side effects make testing hard
export function processUser(user: User) {
  console.log('Processing user'); // Side effect
  sendEmail(user.email); // Side effect
  updateDatabase(user); // Side effect
  return user;
}
```

---

## 📋 Checklist for New Code

Before committing code, verify:

- [ ] No `console.log` (use `logger` instead)
- [ ] Proper error handling (use `handleAsync` or try-catch)
- [ ] Explicit types (no `any`, add return types)
- [ ] Input validation (check user input)
- [ ] Permission checks (verify authorization)
- [ ] No sensitive data exposure (passwords, tokens, etc.)
- [ ] Consistent naming and formatting
- [ ] Comments for complex logic
- [ ] Tests for new functionality (if applicable)

---

## 🔧 Quick Fixes

### Replace console.log

```bash
# Find all console.log usage
grep -r "console.log" src/

# Replace with logger (manual review recommended)
```

### Add Error Handling

```typescript
// Before
const data = await fetchData();

// After
const [data, error] = await handleAsync(fetchData());
if (error) {
  logger.error('Failed to fetch data', error);
  throw new AppError('Data fetch failed', 'FETCH_ERROR');
}
```

### Add Type Safety

```typescript
// Before
function process(data) {
  return data.value;
}

// After
function process(data: { value: string }): string {
  return data.value;
}
```

---

## 📚 Additional Resources

- **Logger**: `src/lib/utils/logger.ts`
- **Error Handler**: `src/lib/utils/error-handler.ts`
- **Bug Fixes**: `BUG_FIXES_APPLIED.md`
- **Fix Plan**: `BUG_FIX_PLAN.md`
- **TypeScript Docs**: https://www.typescriptlang.org/docs/

---

## 🤝 Getting Help

- Review existing code for patterns
- Check documentation in utility files
- Ask team for code review
- Refer to this guide regularly

---

**Remember**: Good code is readable, maintainable, and safe. Take time to do it right!
