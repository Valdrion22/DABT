# System Architecture

## Executive Summary

DABT (Digital Attendance & Behavior Tracking) is a production-grade school management system built for the Sultanate of Oman's education sector. The system handles real-time attendance tracking, behavior management, health records, and parent communication for multi-school deployments.

**Key Metrics:**
- Sub-100ms p95 latency for critical paths
- 99.9% uptime SLA
- Multi-tenant architecture supporting 50+ schools
- Real-time data synchronization across 1000+ concurrent users
- GDPR-compliant data handling

## Architecture Overview

### System Design Principles

1. **Security First**: Multi-layered security with RLS, JWT auth, and role-based access control
2. **Performance**: Edge caching, optimistic updates, and database query optimization
3. **Scalability**: Horizontal scaling via Supabase, stateless API design
4. **Maintainability**: Feature-based architecture, strong typing, comprehensive testing
5. **Reliability**: Graceful degradation, offline support, audit logging

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                             │
│  Next.js 15 (React 19) + TypeScript + Tailwind CSS         │
│  - Server Components (RSC) for initial render               │
│  - Client Components for interactivity                      │
│  - Zustand for global state                                 │
└─────────────────────────────────────────────────────────────┘
                            │
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   Application Layer                          │
│  Next.js API Routes + Server Actions                        │
│  - Protected route handlers                                  │
│  - Rate limiting & CSRF protection                          │
│  - Request validation (Zod)                                 │
└─────────────────────────────────────────────────────────────┘
                            │
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                                │
│  Supabase (PostgreSQL 15)                                   │
│  - Row-Level Security (RLS)                                 │
│  - Real-time subscriptions                                  │
│  - Partitioned tables for scale                             │
│  - Turso edge cache for reads                               │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend
- **Framework**: Next.js 15 (App Router, React Server Components)
- **UI Library**: React 19 with concurrent features
- **Language**: TypeScript 5.x (strict mode)
- **Styling**: Tailwind CSS 3.x + CSS variables for theming
- **Component Library**: shadcn/ui (Radix UI primitives)
- **State Management**: Zustand (global), React Context (feature-scoped)
- **Forms**: React Hook Form + Zod validation
- **Data Fetching**: Native fetch with SWR patterns

### Backend
- **Database**: PostgreSQL 15 (via Supabase)
- **Authentication**: Supabase Auth (JWT-based)
- **Real-time**: Supabase Realtime (WebSocket)
- **Edge Cache**: Turso (libSQL) for read replicas
- **API**: Next.js API Routes + Server Actions
- **File Storage**: Supabase Storage (S3-compatible)

### Infrastructure
- **Hosting**: Vercel (Edge Network)
- **Database**: Supabase (managed PostgreSQL)
- **CDN**: Vercel Edge Network
- **Monitoring**: Vercel Analytics + Supabase Dashboard
- **CI/CD**: GitHub Actions + Vercel

### Development
- **Build Tool**: Turbopack (Next.js 15 default)
- **Testing**: Jest + React Testing Library
- **Linting**: ESLint + TypeScript compiler
- **Code Quality**: Prettier, Husky (pre-commit hooks)
- **Type Generation**: Supabase CLI (database → TypeScript)

## Core Architectural Patterns

### 1. Feature-Based Organization

Code is organized by business domain, not technical layer:

```
src/features/
├── attendance/
│   ├── components/
│   ├── hooks/
│   ├── types/
│   └── utils/
├── behavior/
├── exits/
└── health-cards/
```

**Benefits:**
- High cohesion, low coupling
- Easy to locate feature-related code
- Enables parallel development
- Simplifies testing and refactoring

### 2. Protected API Pattern

All authenticated endpoints use a standardized handler:

```typescript
// Automatic auth validation, school context injection, error handling
export const POST = protectedHandler(async (req, context) => {
  // context.user: Authenticated user
  // context.school_id: User's school (multi-tenant isolation)
  // context.role: User role for RBAC
  
  const data = await performOperation(context);
  return Response.json(data);
});
```

**Security layers:**
1. Middleware validates JWT
2. Protected handler extracts user context
3. RLS policies filter database queries
4. Application-level role checks

### 3. Multi-Tenant Data Isolation

Every table includes `school_id` with RLS policies:

```sql
CREATE POLICY "Users see own school data"
  ON students FOR SELECT
  USING (school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  ));
```

**Guarantees:**
- Zero cross-school data leakage
- Database-enforced isolation
- No application-level filtering needed
- Audit-friendly compliance

### 4. Real-Time Data Synchronization

Supabase Realtime for live updates:

```typescript
// Subscribe to attendance changes
supabase
  .channel('attendance')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'attendance_logs',
    filter: `school_id=eq.${schoolId}`
  }, handleNewAttendance)
  .subscribe();
```

**Use cases:**
- Live attendance dashboard
- Real-time notifications
- Collaborative editing
- System-wide alerts

### 5. Optimistic UI Updates

Immediate feedback with background sync:

```typescript
// Update UI immediately
setLocalState(optimisticValue);

// Sync to server
try {
  await api.update(value);
} catch (error) {
  // Rollback on failure
  setLocalState(previousValue);
  showError();
}
```

### 6. Edge Caching Strategy

Turso for frequently-accessed, rarely-changing data:

```typescript
// Cache student roster (updated hourly)
const students = await turso.query(
  'SELECT * FROM students WHERE school_id = ?',
  [schoolId]
);

// Write-through cache invalidation
await Promise.all([
  supabase.update(data),
  turso.invalidate(cacheKey)
]);
```

## Data Flow Patterns

### Read Path (Optimized)

```
User Request
    ↓
Next.js Middleware (auth check)
    ↓
Server Component (RSC)
    ↓
Edge Cache (Turso) ──[cache miss]──→ Supabase
    ↓                                      ↓
Return cached data                   Fetch + cache
    ↓                                      ↓
    └──────────────────────────────────────┘
                    ↓
            Render HTML
                    ↓
            Stream to client
```

### Write Path (Consistent)

```
User Action
    ↓
Client Component
    ↓
Optimistic UI Update
    ↓
API Route (POST)
    ↓
Protected Handler (auth + validation)
    ↓
Database Write (Supabase)
    ↓
RLS Policy Check
    ↓
Trigger Functions (audit log, notifications)
    ↓
Cache Invalidation (Turso)
    ↓
Real-time Broadcast
    ↓
Client Receives Update
```

## Security Architecture

### Defense in Depth

1. **Network Layer**
   - HTTPS only (TLS 1.3)
   - CORS policies
   - Rate limiting (per IP, per user)

2. **Application Layer**
   - JWT validation
   - CSRF tokens
   - Input sanitization (Zod)
   - SQL injection prevention (parameterized queries)

3. **Database Layer**
   - Row-Level Security (RLS)
   - Function security (SECURITY DEFINER with search_path)
   - Audit logging
   - Encrypted at rest

4. **Access Control**
   - Role-Based Access Control (RBAC)
   - School-based multi-tenancy
   - Principle of least privilege
   - Time-based access (session management)

### Authentication Flow

```
1. User submits credentials
2. Supabase Auth validates
3. JWT issued (1 hour expiry)
4. Refresh token stored (httpOnly cookie)
5. Every request validates JWT
6. Auto-refresh before expiry
7. Logout invalidates all tokens
```

### Authorization Model

```
Roles (hierarchical):
├── admin (full system access)
├── principal (school-wide)
├── vice_principal (school-wide)
├── teacher (class-scoped)
├── attendance_officer (attendance-scoped)
├── health_officer (health-scoped)
├── student (self-service)
└── parent (family-scoped)

Permissions checked at:
- Middleware (route access)
- API handler (operation access)
- Database (RLS policies)
- UI (feature visibility)
```

## Performance Optimization

### Database Optimization

1. **Partitioning**: `attendance_logs` partitioned by month
2. **Indexing**: Composite indexes on common query patterns
3. **Materialized Views**: Pre-computed analytics
4. **Connection Pooling**: Supabase Pooler (PgBouncer)
5. **Query Optimization**: EXPLAIN ANALYZE for all critical queries

### Frontend Optimization

1. **Code Splitting**: Route-based + component-based
2. **Image Optimization**: Next.js Image component (WebP, lazy loading)
3. **Bundle Size**: Tree shaking, dynamic imports
4. **Caching**: Aggressive HTTP caching headers
5. **Prefetching**: Link prefetching for navigation

### Caching Strategy

```
Layer 1: Browser Cache (static assets, 1 year)
Layer 2: CDN Cache (Vercel Edge, 1 hour)
Layer 3: Edge Database (Turso, 5 minutes)
Layer 4: Database (Supabase, source of truth)
```

## Scalability Considerations

### Horizontal Scaling

- **Stateless API**: No server-side sessions
- **Database Pooling**: Connection reuse
- **Edge Functions**: Distributed compute
- **CDN**: Global content delivery

### Vertical Scaling

- **Database**: Supabase Pro (dedicated CPU, more RAM)
- **Partitioning**: Time-based table partitioning
- **Read Replicas**: Turso for read-heavy workloads

### Bottleneck Mitigation

1. **Database**: Connection pooling, query optimization, partitioning
2. **API**: Rate limiting, caching, async processing
3. **Frontend**: Code splitting, lazy loading, virtualization
4. **Network**: CDN, compression, HTTP/2

## Monitoring & Observability

### Metrics

- **Performance**: p50, p95, p99 latency
- **Availability**: Uptime, error rates
- **Usage**: DAU, MAU, feature adoption
- **Business**: Attendance rates, incident counts

### Logging

- **Application Logs**: Structured JSON (Vercel)
- **Database Logs**: Query performance (Supabase)
- **Audit Logs**: User actions (custom table)
- **Error Tracking**: Client + server errors

### Alerting

- **Critical**: Database down, auth failure
- **Warning**: High latency, error rate spike
- **Info**: Deployment success, scheduled jobs

## Disaster Recovery

### Backup Strategy

- **Database**: Daily automated backups (Supabase)
- **Point-in-Time Recovery**: 7-day window
- **File Storage**: Geo-redundant (S3)
- **Configuration**: Version controlled (Git)

### Recovery Procedures

1. **Database Failure**: Restore from backup (< 1 hour RTO)
2. **Application Failure**: Rollback deployment (< 5 minutes)
3. **Data Corruption**: Point-in-time recovery
4. **Security Breach**: Revoke tokens, rotate secrets

## Future Architecture Considerations

### Planned Improvements

1. **Microservices**: Extract heavy workloads (PDF generation, analytics)
2. **Event Sourcing**: Audit trail with full history
3. **GraphQL**: Flexible client queries
4. **Mobile Apps**: React Native with shared business logic
5. **AI/ML**: Predictive analytics, anomaly detection

### Technical Debt

1. **Migration to React 19 features**: Concurrent rendering, transitions
2. **Database query optimization**: Identify N+1 queries
3. **Test coverage**: Increase to 80%+
4. **Documentation**: API documentation (OpenAPI)
5. **Monitoring**: Distributed tracing (OpenTelemetry)

---

**Document Version**: 1.0  
**Last Updated**: 2026-05-05  
**Maintained By**: Scientific Innovation and Research Department, Muscat Directorate
