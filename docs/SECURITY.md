# Security Documentation

## Overview

DABT implements defense-in-depth security with multiple layers of protection. This document covers security architecture, threat model, and best practices.

**Security Posture:**
- Multi-layered security (network, application, database)
- Zero-trust architecture
- Principle of least privilege
- Comprehensive audit logging
- GDPR compliance

---

## Threat Model

### Assets

**Critical:**
- Student personal information (PII)
- Health records (PHI)
- Authentication credentials
- Audit logs

**Important:**
- Attendance records
- Behavior incidents
- Guardian consent data
- Teacher schedules

### Threat Actors

1. **External Attackers**
   - Motivation: Data theft, system disruption
   - Capabilities: Network attacks, SQL injection, XSS
   - Mitigation: WAF, input validation, rate limiting

2. **Malicious Insiders**
   - Motivation: Data exfiltration, unauthorized access
   - Capabilities: Legitimate credentials, system knowledge
   - Mitigation: RBAC, audit logging, least privilege

3. **Compromised Accounts**
   - Motivation: Varies (attacker-controlled)
   - Capabilities: User-level access
   - Mitigation: MFA, session management, anomaly detection

### Attack Vectors

1. **Authentication Bypass**
   - Risk: High
   - Mitigation: JWT validation, secure token storage, MFA

2. **SQL Injection**
   - Risk: High
   - Mitigation: Parameterized queries, RLS, input validation

3. **Cross-Site Scripting (XSS)**
   - Risk: Medium
   - Mitigation: Content Security Policy, input sanitization, React auto-escaping

4. **Cross-Site Request Forgery (CSRF)**
   - Risk: Medium
   - Mitigation: CSRF tokens, SameSite cookies, origin validation

5. **Data Exfiltration**
   - Risk: High
   - Mitigation: RLS, audit logging, rate limiting, DLP

6. **Privilege Escalation**
   - Risk: High
   - Mitigation: RBAC, function security, RLS policies

---

## Security Architecture

### Defense Layers

```
┌─────────────────────────────────────────────────────────┐
│ Layer 1: Network Security                               │
│ - HTTPS/TLS 1.3                                         │
│ - WAF (Vercel)                                          │
│ - DDoS protection                                       │
│ - Rate limiting                                         │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ Layer 2: Application Security                           │
│ - JWT authentication                                    │
│ - CSRF protection                                       │
│ - Input validation (Zod)                                │
│ - XSS prevention                                        │
│ - Security headers                                      │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ Layer 3: Authorization                                  │
│ - Role-Based Access Control (RBAC)                      │
│ - Multi-tenant isolation                                │
│ - Function-level permissions                            │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ Layer 4: Database Security                              │
│ - Row-Level Security (RLS)                              │
│ - Encrypted at rest                                     │
│ - Encrypted in transit                                  │
│ - Audit logging                                         │
│ - Backup encryption                                     │
└─────────────────────────────────────────────────────────┘
```

---

## Authentication

### JWT Token Security

**Token Structure:**
```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "role": "teacher",
  "school_id": "school-uuid",
  "iat": 1714924800,
  "exp": 1714928400
}
```

**Security Measures:**
- **Algorithm**: HS256 (HMAC with SHA-256)
- **Secret**: 256-bit random key, rotated quarterly
- **Expiry**: 1 hour (short-lived)
- **Refresh**: Refresh token (7 days, httpOnly cookie)
- **Storage**: Memory only (never localStorage)

**Token Validation:**
```typescript
// middleware.ts
export async function middleware(req: NextRequest) {
  const token = req.cookies.get('auth-token')?.value;
  
  if (!token) {
    return NextResponse.redirect('/login');
  }
  
  try {
    const payload = await verifyJWT(token);
    
    // Validate claims
    if (!payload.sub || !payload.school_id) {
      throw new Error('Invalid token claims');
    }
    
    // Check expiry
    if (Date.now() >= payload.exp * 1000) {
      throw new Error('Token expired');
    }
    
    // Attach user context
    req.headers.set('x-user-id', payload.sub);
    req.headers.set('x-school-id', payload.school_id);
    
    return NextResponse.next();
  } catch (error) {
    return NextResponse.redirect('/login');
  }
}
```

### QR Code Authentication

**Security Considerations:**
- **Token Lifetime**: 5 minutes
- **Single-Use**: Token invalidated after use
- **Rate Limiting**: 5 tokens per user per hour
- **Entropy**: 256-bit random token
- **Transmission**: HTTPS only

**Implementation:**
```typescript
// Generate token
export async function generateLoginToken(userId: string) {
  // Rate limit check
  const recentTokens = await countRecentTokens(userId);
  if (recentTokens >= 5) {
    throw new Error('Rate limit exceeded');
  }
  
  // Generate cryptographically secure token
  const token = crypto.randomBytes(32).toString('base64url');
  
  // Store with expiry
  await db.insert({
    user_id: userId,
    token: await hashToken(token),
    expires_at: new Date(Date.now() + 5 * 60 * 1000)
  });
  
  return token;
}

// Validate token
export async function validateLoginToken(token: string) {
  const hashedToken = await hashToken(token);
  
  const record = await db.findOne({
    token: hashedToken,
    used_at: null,
    expires_at: { $gt: new Date() }
  });
  
  if (!record) {
    throw new Error('Invalid or expired token');
  }
  
  // Mark as used (single-use)
  await db.update(record.id, { used_at: new Date() });
  
  return record.user_id;
}
```

### Session Management

**Session Security:**
- **Cookie Flags**: httpOnly, secure, SameSite=Strict
- **Session Timeout**: 8 hours of inactivity
- **Concurrent Sessions**: Max 3 per user
- **Logout**: Server-side session invalidation

```typescript
// Set secure cookie
export function setAuthCookie(token: string, res: Response) {
  res.headers.set('Set-Cookie', serialize('auth-token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 8, // 8 hours
    path: '/'
  }));
}
```

---

## Authorization

### Role-Based Access Control (RBAC)

**Role Hierarchy:**
```
admin (full access)
  ├── principal (school-wide)
  │   └── vice_principal (school-wide)
  │       ├── teacher (class-scoped)
  │       ├── attendance_officer (attendance-scoped)
  │       ├── health_officer (health-scoped)
  │       └── student_affairs (behavior-scoped)
  ├── student (self-service)
  └── parent (family-scoped)
```

**Permission Matrix:**

| Resource | Admin | Principal | Teacher | Attendance Officer | Student | Parent |
|----------|-------|-----------|---------|-------------------|---------|--------|
| View all students | ✓ | ✓ | Class only | ✓ | Self | Children |
| Scan attendance | ✓ | ✓ | ✓ | ✓ | ✗ | ✗ |
| Modify attendance | ✓ | ✓ | ✗ | ✓ | ✗ | ✗ |
| Create exit request | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ |
| Log behavior | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ |
| View health cards | ✓ | ✓ | Class only | ✗ | Self | Children |
| Manage health cards | ✓ | ✓ | ✗ | ✓ | ✗ | ✗ |
| View reports | ✓ | ✓ | Limited | ✓ | ✗ | ✗ |

**Implementation:**
```typescript
// lib/auth/permissions.ts
export function canAccessStudent(
  user: User,
  studentId: number
): boolean {
  // Admin/principal: all students in school
  if (['admin', 'principal', 'vice_principal'].includes(user.role)) {
    return true;
  }
  
  // Teacher: students in assigned classes
  if (user.role === 'teacher') {
    return isStudentInTeacherClass(user.id, studentId);
  }
  
  // Attendance officer: all students in school
  if (user.role === 'attendance_officer') {
    return true;
  }
  
  // Student: self only
  if (user.role === 'student') {
    return user.student_id === studentId;
  }
  
  // Parent: own children
  if (user.role === 'parent') {
    return isParentOfStudent(user.id, studentId);
  }
  
  return false;
}
```

### Multi-Tenant Isolation

**School-Level Isolation:**
Every query automatically filtered by `school_id`:

```sql
-- RLS policy example
CREATE POLICY "Users see own school data"
  ON students FOR SELECT
  USING (school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  ));
```

**Enforcement Points:**
1. **Database**: RLS policies (primary defense)
2. **API**: Protected handler validates school context
3. **UI**: Client-side filtering (defense in depth)

**Cross-School Access Prevention:**
```typescript
// lib/api/protected-handler.ts
export function protectedHandler(
  handler: (req: Request, context: Context) => Promise<Response>
) {
  return async (req: Request) => {
    // Extract user from JWT
    const user = await getUserFromToken(req);
    
    // Validate school context
    const requestedSchoolId = req.headers.get('x-school-id');
    if (requestedSchoolId && requestedSchoolId !== user.school_id) {
      return Response.json(
        { error: 'Unauthorized: Cross-school access denied' },
        { status: 403 }
      );
    }
    
    // Inject school context
    const context = {
      user,
      school_id: user.school_id,
      role: user.role
    };
    
    return handler(req, context);
  };
}
```

---

## Input Validation

### Validation Strategy

**Layers:**
1. **Client-side**: React Hook Form (UX)
2. **API**: Zod schemas (security)
3. **Database**: Check constraints (integrity)

**Example:**
```typescript
// lib/validation/attendance.ts
import { z } from 'zod';

export const scanAttendanceSchema = z.object({
  student_id: z.number().int().positive(),
  period: z.number().int().min(1).max(8).optional(),
  status: z.enum(['present', 'late', 'absent', 'excused']),
  location: z.string().max(100).optional(),
  notes: z.string().max(500).optional()
});

// API route
export const POST = protectedHandler(async (req, context) => {
  const body = await req.json();
  
  // Validate input
  const validated = scanAttendanceSchema.parse(body);
  
  // Additional business logic validation
  if (!await canAccessStudent(context.user, validated.student_id)) {
    return Response.json(
      { error: 'Unauthorized' },
      { status: 403 }
    );
  }
  
  // Process request
  const result = await scanAttendance(validated, context);
  return Response.json(result);
});
```

### SQL Injection Prevention

**Parameterized Queries:**
```typescript
// ✅ SAFE: Parameterized query
const { data } = await supabase
  .from('students')
  .select('*')
  .eq('id', studentId);

// ❌ UNSAFE: String concatenation
const query = `SELECT * FROM students WHERE id = ${studentId}`;
```

**Supabase Client:**
- All queries parameterized by default
- No raw SQL in application code
- Database functions use `SECURITY DEFINER` with `search_path`

---

## XSS Prevention

### Content Security Policy

```typescript
// next.config.js
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data: https:;
  font-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  upgrade-insecure-requests;
`;

module.exports = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader.replace(/\n/g, '')
          }
        ]
      }
    ];
  }
};
```

### Output Encoding

**React Auto-Escaping:**
```tsx
// ✅ SAFE: React auto-escapes
<div>{userInput}</div>

// ❌ UNSAFE: dangerouslySetInnerHTML
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// ✅ SAFE: Sanitize if HTML needed
import DOMPurify from 'dompurify';
<div dangerouslySetInnerHTML={{ 
  __html: DOMPurify.sanitize(userInput) 
}} />
```

---

## CSRF Protection

### Token-Based Protection

```typescript
// lib/csrf.ts
import { randomBytes } from 'crypto';

export function generateCSRFToken(): string {
  return randomBytes(32).toString('base64url');
}

export function validateCSRFToken(
  token: string,
  sessionToken: string
): boolean {
  return token === sessionToken;
}

// middleware.ts
export async function middleware(req: NextRequest) {
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    const csrfToken = req.headers.get('x-csrf-token');
    const sessionToken = req.cookies.get('csrf-token')?.value;
    
    if (!csrfToken || !validateCSRFToken(csrfToken, sessionToken)) {
      return Response.json(
        { error: 'Invalid CSRF token' },
        { status: 403 }
      );
    }
  }
  
  return NextResponse.next();
}
```

### SameSite Cookies

```typescript
// Set SameSite=Strict for all cookies
res.headers.set('Set-Cookie', serialize('auth-token', token, {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  path: '/'
}));
```

---

## Rate Limiting

### Implementation

```typescript
// lib/rate-limit.ts
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_URL!,
  token: process.env.UPSTASH_REDIS_TOKEN!
});

export async function rateLimit(
  identifier: string,
  limit: number = 100,
  window: number = 60
): Promise<{ success: boolean; remaining: number }> {
  const key = `rate-limit:${identifier}`;
  
  const count = await redis.incr(key);
  
  if (count === 1) {
    await redis.expire(key, window);
  }
  
  const remaining = Math.max(0, limit - count);
  
  return {
    success: count <= limit,
    remaining
  };
}

// API route
export const POST = protectedHandler(async (req, context) => {
  const { success, remaining } = await rateLimit(
    context.user.id,
    100, // 100 requests
    60   // per minute
  );
  
  if (!success) {
    return Response.json(
      { error: 'Rate limit exceeded' },
      { 
        status: 429,
        headers: {
          'X-RateLimit-Remaining': remaining.toString(),
          'Retry-After': '60'
        }
      }
    );
  }
  
  // Process request
});
```

### Rate Limit Tiers

| Endpoint | Limit | Window |
|----------|-------|--------|
| Authentication | 5 | 15 min |
| QR token generation | 5 | 1 hour |
| Attendance scan | 100 | 1 min |
| API (general) | 100 | 1 min |
| Reports/exports | 10 | 1 min |
| File uploads | 20 | 1 hour |

---

## Data Protection

### Encryption

**At Rest:**
- Database: AES-256 (Supabase default)
- Backups: AES-256 (Supabase default)
- File storage: AES-256 (Supabase Storage)

**In Transit:**
- TLS 1.3 for all connections
- Certificate pinning for mobile apps
- HSTS headers

**Application-Level:**
```typescript
// Encrypt sensitive fields
import { createCipheriv, createDecipheriv } from 'crypto';

export function encryptField(plaintext: string): string {
  const key = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex');
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  
  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final()
  ]);
  
  const authTag = cipher.getAuthTag();
  
  return Buffer.concat([iv, authTag, encrypted]).toString('base64');
}
```

### PII Handling

**Minimization:**
- Collect only necessary data
- Pseudonymize where possible
- Aggregate for analytics

**Access Control:**
- PII access logged
- Role-based restrictions
- Time-limited access

**Retention:**
- Student data: 7 years after graduation
- Audit logs: Permanent
- Backups: 30 days

---

## Audit Logging

### What to Log

**Security Events:**
- Authentication attempts (success/failure)
- Authorization failures
- Privilege escalation attempts
- Data access (PII/PHI)
- Configuration changes
- User management actions

**Implementation:**
```typescript
// lib/audit/logger.ts
export async function logAuditEvent(event: AuditEvent) {
  await db.insert('audit_logs', {
    event_type: event.type,
    user_id: event.userId,
    school_id: event.schoolId,
    resource_type: event.resourceType,
    resource_id: event.resourceId,
    action: event.action,
    ip_address: event.ipAddress,
    user_agent: event.userAgent,
    metadata: event.metadata,
    timestamp: new Date()
  });
}

// Usage
await logAuditEvent({
  type: 'data_access',
  userId: user.id,
  schoolId: user.school_id,
  resourceType: 'student',
  resourceId: studentId,
  action: 'view_health_card',
  ipAddress: req.ip,
  userAgent: req.headers.get('user-agent'),
  metadata: { reason: 'emergency' }
});
```

### Log Retention

- **Security logs**: 1 year
- **Audit logs**: Permanent
- **Application logs**: 30 days
- **Access logs**: 90 days

---

## Incident Response

### Detection

**Monitoring:**
- Failed authentication attempts (>5 in 15 min)
- Unusual data access patterns
- Privilege escalation attempts
- SQL injection attempts
- XSS attempts

**Alerting:**
```typescript
// lib/security/alerts.ts
export async function detectAnomalies(userId: string) {
  const recentFailures = await countFailedLogins(userId, 15);
  
  if (recentFailures >= 5) {
    await sendAlert({
      severity: 'high',
      type: 'brute_force_attempt',
      userId,
      message: `${recentFailures} failed login attempts in 15 minutes`
    });
    
    // Lock account
    await lockAccount(userId, 30); // 30 minutes
  }
}
```

### Response Procedures

**1. Identify**
- Review audit logs
- Determine scope
- Assess impact

**2. Contain**
- Revoke compromised credentials
- Block malicious IPs
- Isolate affected systems

**3. Eradicate**
- Remove malicious code
- Patch vulnerabilities
- Reset credentials

**4. Recover**
- Restore from backups
- Verify integrity
- Resume operations

**5. Lessons Learned**
- Document incident
- Update procedures
- Implement preventive measures

---

## Compliance

### GDPR

**Data Subject Rights:**
- Right to access
- Right to rectification
- Right to erasure
- Right to data portability
- Right to object

**Implementation:**
```typescript
// API: Export user data (GDPR Article 20)
export const GET = protectedHandler(async (req, context) => {
  const studentId = req.params.studentId;
  
  // Verify authorization
  if (!canAccessStudent(context.user, studentId)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }
  
  // Collect all data
  const data = {
    student: await getStudent(studentId),
    attendance: await getAttendance(studentId),
    behavior: await getBehavior(studentId),
    health: await getHealthCards(studentId),
    exits: await getExits(studentId)
  };
  
  // Log access
  await logAuditEvent({
    type: 'data_export',
    userId: context.user.id,
    resourceType: 'student',
    resourceId: studentId,
    action: 'export_data'
  });
  
  return Response.json(data);
});

// API: Delete user data (GDPR Article 17)
export const DELETE = protectedHandler(async (req, context) => {
  const studentId = req.params.studentId;
  
  // Verify authorization (admin only)
  if (context.user.role !== 'admin') {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }
  
  // Soft delete (retain for legal requirements)
  await softDeleteStudent(studentId);
  
  // Log deletion
  await logAuditEvent({
    type: 'data_deletion',
    userId: context.user.id,
    resourceType: 'student',
    resourceId: studentId,
    action: 'delete_data'
  });
  
  return Response.json({ success: true });
});
```

### Data Processing Agreement

**Required for:**
- Supabase (data processor)
- Turso (data processor)
- Vercel (hosting provider)

**Key Terms:**
- Purpose limitation
- Data minimization
- Security measures
- Sub-processor list
- Data breach notification

---

## Security Checklist

### Pre-Deployment

- [ ] All environment variables secured
- [ ] Credentials rotated
- [ ] RLS policies enabled on all tables
- [ ] Security headers configured
- [ ] Rate limiting enabled
- [ ] CSRF protection enabled
- [ ] Input validation on all endpoints
- [ ] Audit logging enabled
- [ ] Backup strategy tested
- [ ] Incident response plan documented

### Post-Deployment

- [ ] Security scan completed
- [ ] Penetration test passed
- [ ] Monitoring configured
- [ ] Alerts set up
- [ ] Team trained on security procedures
- [ ] Compliance requirements met

### Ongoing

- [ ] Weekly security log review
- [ ] Monthly credential rotation
- [ ] Quarterly security audit
- [ ] Annual penetration test
- [ ] Continuous dependency updates

---

## Security Contacts

**Security Team**: security@your-domain.com  
**Incident Response**: +968 XXXX XXXX (24/7)  
**Vulnerability Disclosure**: security@your-domain.com

**Response Time:**
- Critical: 1 hour
- High: 4 hours
- Medium: 24 hours
- Low: 7 days

---

**Document Version**: 1.0  
**Last Updated**: 2026-05-05  
**Next Review**: 2026-08-05  
**Maintained By**: Scientific Innovation and Research Department, Muscat Directorate
