# 📷 Scanner Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser (HTTPS)                       │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Scanner Client Component                              │ │
│  │  src/app/dashboard/scanner/scanner-client.tsx          │ │
│  │                                                         │ │
│  │  • Camera viewport                                     │ │
│  │  • QR code detection                                   │ │
│  │  • Student tracking                                    │ │
│  │  • UI/UX logic                                         │ │
│  └────────────────────────────────────────────────────────┘ │
│                           ↓                                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Client API Layer                                      │ │
│  │  src/lib/api/client/scanner.ts                         │ │
│  │                                                         │ │
│  │  • saveAttendanceAPI()                                 │ │
│  │  • Type-safe requests                                  │ │
│  │  • Error handling                                      │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                           ↓ HTTPS POST
┌─────────────────────────────────────────────────────────────┐
│                    Next.js Server (Node.js)                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  API Route Handler                                     │ │
│  │  src/app/api/scanner/attendance/route.ts               │ │
│  │                                                         │ │
│  │  • POST /api/scanner/attendance                        │ │
│  │  • Request validation                                  │ │
│  │  • Response formatting                                 │ │
│  └────────────────────────────────────────────────────────┘ │
│                           ↓                                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Server Functions                                      │ │
│  │  src/lib/api/attendance-session.ts                     │ │
│  │                                                         │ │
│  │  • saveAttendance()                                    │ │
│  │  • createOrGetSession()                                │ │
│  │  • Database operations                                 │ │
│  └────────────────────────────────────────────────────────┘ │
│                           ↓                                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Supabase Client                                       │ │
│  │  src/lib/supabase/server.ts                            │ │
│  │                                                         │ │
│  │  • createClient()                                      │ │
│  │  • Cookie management                                   │ │
│  │  • Authentication                                      │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                           ↓ PostgreSQL
┌─────────────────────────────────────────────────────────────┐
│                      Supabase Database                       │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Tables                                                │ │
│  │                                                         │ │
│  │  • class_sessions                                      │ │
│  │  • attendance                                          │ │
│  │  • students                                            │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Scan QR Code
```
User scans QR → Camera detects → Extract student ID → Add to set
```

### 2. Complete Attendance
```
Click Complete → Prepare data → Call API → Save to DB → Show result
```

### 3. Request Flow
```typescript
// 1. Component calls client API
const result = await saveAttendanceAPI({
  sessionId: 'uuid',
  studentIds: ['id1', 'id2'],
  classData: { grade: '10', section: 'A', subject: 'Math', period: 1 }
});

// 2. Client API makes HTTPS request
fetch('/api/scanner/attendance', {
  method: 'POST',
  body: JSON.stringify(request)
});

// 3. API route validates and processes
export async function POST(request: NextRequest) {
  const body = await request.json();
  const result = await saveAttendance(...);
  return NextResponse.json(result);
}

// 4. Server function interacts with database
export async function saveAttendance(...) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('attendance')
    .insert(records);
  return { success: true, ... };
}
```

## Component Breakdown

### Scanner Client Component
**Responsibilities:**
- Render camera viewport
- Detect QR codes
- Track scanned students
- Handle user interactions
- Display loading/error states

**Does NOT:**
- Access database directly
- Use server-only APIs
- Handle authentication directly

### Client API Layer
**Responsibilities:**
- Provide type-safe API functions
- Handle HTTP requests
- Format request/response data
- Basic error handling

**Does NOT:**
- Contain business logic
- Access database
- Use server-only APIs

### API Route Handler
**Responsibilities:**
- Validate incoming requests
- Call server functions
- Format responses
- Handle errors

**Does NOT:**
- Contain complex business logic
- Directly access database
- Handle UI concerns

### Server Functions
**Responsibilities:**
- Business logic
- Database operations
- Data validation
- Transaction management

**Does NOT:**
- Handle HTTP directly
- Contain UI logic
- Use client-only APIs

## Security Layers

```
┌─────────────────────────────────────────┐
│  Browser (Client)                       │
│  • HTTPS encryption                     │
│  • No sensitive data in code            │
│  • Type-safe API calls                  │
└─────────────────────────────────────────┘
                 ↓ TLS/SSL
┌─────────────────────────────────────────┐
│  API Route (Server)                     │
│  • Request validation                   │
│  • Authentication check                 │
│  • Input sanitization                   │
└─────────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────┐
│  Server Functions                       │
│  • Business logic validation            │
│  • Authorization checks                 │
│  • Data integrity                       │
└─────────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────┐
│  Database (Supabase)                    │
│  • Row Level Security (RLS)             │
│  • SQL injection prevention             │
│  • Encrypted at rest                    │
└─────────────────────────────────────────┘
```

## Error Handling

### Client Side
```typescript
try {
  const result = await saveAttendanceAPI({ ... });
  if (result.success) {
    alert('✅ Success!');
  } else {
    alert(`❌ Error: ${result.message}`);
  }
} catch (error) {
  console.error('Network error:', error);
  alert('❌ Failed to save. Please try again.');
}
```

### Server Side
```typescript
export async function POST(request: NextRequest) {
  try {
    // Validate input
    if (!studentIds || !Array.isArray(studentIds)) {
      return NextResponse.json(
        { success: false, message: 'Invalid data' },
        { status: 400 }
      );
    }
    
    // Process request
    const result = await saveAttendance(...);
    return NextResponse.json(result);
    
  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal error' },
      { status: 500 }
    );
  }
}
```

## Type Safety

### Request/Response Types
```typescript
// Request
interface SaveAttendanceRequest {
  sessionId?: string | null;
  studentIds: string[];
  classData?: {
    grade: string;
    section: string;
    subject: string;
    period: number;
  };
}

// Response
interface SaveAttendanceResponse {
  success: boolean;
  sessionId: string;
  message: string;
}
```

### Benefits
- ✅ Compile-time error checking
- ✅ IDE autocomplete
- ✅ Refactoring safety
- ✅ Documentation

## Performance Optimizations

### Client Side
- Debounced QR detection
- Optimistic UI updates
- Loading states
- Error recovery

### Server Side
- Connection pooling
- Query optimization
- Caching strategies
- Batch operations

### Network
- HTTPS/2 support
- Compression
- Keep-alive connections
- Efficient payloads

## Testing Strategy

### Unit Tests
```typescript
// Test client API
test('saveAttendanceAPI formats request correctly', () => {
  const request = { studentIds: ['123'] };
  expect(formatRequest(request)).toMatchSnapshot();
});

// Test API route
test('POST validates input', async () => {
  const response = await POST(invalidRequest);
  expect(response.status).toBe(400);
});

// Test server function
test('saveAttendance creates records', async () => {
  const result = await saveAttendance('session', ['123']);
  expect(result.success).toBe(true);
});
```

### Integration Tests
```typescript
test('Complete attendance flow', async () => {
  // 1. Scan QR codes
  const studentIds = await scanQRCodes();
  
  // 2. Save attendance
  const result = await saveAttendanceAPI({ studentIds });
  
  // 3. Verify in database
  const records = await getAttendanceRecords();
  expect(records.length).toBe(studentIds.length);
});
```

### E2E Tests
```typescript
test('User can complete attendance', async () => {
  // 1. Navigate to scanner
  await page.goto('/dashboard/scanner');
  
  // 2. Allow camera
  await page.click('[data-testid="allow-camera"]');
  
  // 3. Scan QR codes
  await scanQRCode('student-123');
  
  // 4. Complete
  await page.click('[data-testid="complete"]');
  
  // 5. Verify success
  await expect(page.locator('.success-message')).toBeVisible();
});
```

## Deployment

### Development
```bash
# HTTP (fast, no camera)
npm run dev

# HTTPS (camera works)
npm run dev:https
```

### Production
```bash
# Build
npm run build

# Start
npm start
```

### Environment Variables
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx

# App
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

## Monitoring

### Metrics to Track
- API response times
- Error rates
- Success rates
- User engagement
- Camera initialization time

### Logging
```typescript
// Client side
console.log('QR detected:', studentId);
console.error('Camera error:', error);

// Server side
console.log('Attendance saved:', { sessionId, count });
console.error('Database error:', error);
```

## Future Enhancements

### Planned Features
1. **Offline Mode** - IndexedDB caching
2. **Real-time Updates** - WebSocket sync
3. **Analytics Dashboard** - Usage metrics
4. **Batch Operations** - Multiple classes
5. **Export Reports** - PDF/Excel

### Easy to Add
```typescript
// New scanner mode
export async function saveBehaviorAPI(request: SaveBehaviorRequest) {
  return fetch('/api/scanner/behavior', {
    method: 'POST',
    body: JSON.stringify(request),
  }).then(r => r.json());
}
```

## Best Practices

### Do's ✅
- Use type-safe APIs
- Handle errors gracefully
- Provide user feedback
- Log important events
- Test thoroughly

### Don'ts ❌
- Import server code in client
- Expose sensitive data
- Skip error handling
- Ignore loading states
- Hardcode values

## Resources

### Documentation
- [Next.js App Router](https://nextjs.org/docs/app)
- [Supabase Client](https://supabase.com/docs/reference/javascript)
- [TypeScript](https://www.typescriptlang.org/docs/)

### Tools
- [mkcert](https://github.com/FiloSottile/mkcert) - Local HTTPS
- [Postman](https://www.postman.com/) - API testing
- [React DevTools](https://react.dev/learn/react-developer-tools) - Debugging

---

**This architecture is production-ready, scalable, and maintainable. Build with confidence! 🚀**
