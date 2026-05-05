# DABT Documentation Index

## Overview

Complete technical documentation for the Digital Attendance & Behavior Tracking (DABT) system.

**Project**: School management system for Sultanate of Oman  
**Developed By**: Scientific Innovation and Research Department, Muscat Directorate  
**Purpose**: Technological Innovation Competition Entry  
**Version**: 2.0  
**Last Updated**: 2026-05-05

---

## Documentation Structure

### 📘 Core Documentation

#### [System Architecture](./SYSTEM_ARCHITECTURE.md)
Comprehensive overview of system design, technology stack, and architectural patterns.

**Topics Covered:**
- High-level architecture overview
- Technology stack (Next.js 15, React 19, Supabase, Turso)
- Core architectural patterns (feature-based organization, protected API, multi-tenancy)
- Data flow patterns (read/write paths)
- Security architecture (defense in depth)
- Performance optimization strategies
- Scalability considerations
- Monitoring and observability
- Disaster recovery planning

**Audience**: Architects, senior developers, technical leadership

---

#### [Database Schema](./DATABASE_SCHEMA.md)
Complete database schema documentation with tables, views, functions, and security policies.

**Topics Covered:**
- Schema design principles
- Core tables (users, students, attendance, behavior, exits, health cards)
- Views (teachers, students_teacher_view, consent_compliance_report)
- Functions (authentication, access control, business logic)
- Triggers (audit logging, notifications, timestamp maintenance)
- Indexes strategy (composite, partial, covering)
- Row-Level Security (RLS) policies
- Performance considerations
- Backup and recovery procedures
- Migration strategy

**Audience**: Database administrators, backend developers

---

#### [API Reference](./API_REFERENCE.md)
RESTful API documentation with endpoints, request/response formats, and examples.

**Topics Covered:**
- Authentication (JWT, QR code login)
- Attendance API (scan, report, update)
- Exit Requests API (create, return, active exits)
- Behavior API (log incidents, student history)
- Health Cards API (create, active cards)
- Students API (search, profile)
- Guardian Consent API (request, grant)
- Analytics API (dashboard stats)
- Real-time subscriptions (WebSocket channels)
- Rate limiting
- Webhooks
- SDK examples (JavaScript, Python)

**Audience**: Frontend developers, API consumers, integration partners

---

#### [Deployment Guide](./DEPLOYMENT_GUIDE.md)
Production deployment procedures for Vercel and Supabase.

**Topics Covered:**
- Prerequisites (accounts, tools)
- Environment setup
- Database setup (Supabase configuration, partitioning, RLS)
- Turso edge cache setup
- Vercel deployment (configuration, build settings, domain setup)
- Post-deployment configuration (auth, storage, cron jobs)
- Monitoring and observability (Vercel Analytics, Sentry, database monitoring)
- Performance optimization (Next.js config, database queries, caching)
- Security hardening (credential rotation, audit logging, WAF, SSL/TLS)
- Backup and disaster recovery
- Scaling considerations (horizontal, vertical, partitioning)
- Rollback procedures
- Health checks
- Troubleshooting
- Maintenance schedule

**Audience**: DevOps engineers, system administrators, deployment teams

---

#### [Security Documentation](./SECURITY.md)
Comprehensive security architecture, threat model, and best practices.

**Topics Covered:**
- Threat model (assets, threat actors, attack vectors)
- Security architecture (defense layers)
- Authentication (JWT, QR code, session management)
- Authorization (RBAC, multi-tenant isolation)
- Input validation (Zod schemas, SQL injection prevention)
- XSS prevention (CSP, output encoding)
- CSRF protection (token-based, SameSite cookies)
- Rate limiting (implementation, tiers)
- Data protection (encryption at rest/in transit, PII handling)
- Audit logging (what to log, retention)
- Incident response (detection, response procedures)
- Compliance (GDPR, data processing agreements)
- Security checklist (pre-deployment, post-deployment, ongoing)

**Audience**: Security engineers, compliance officers, auditors

---

### 📗 Development Guides

#### [Development Guide](./DEVELOPMENT_GUIDE.md)
Complete guide for local development, coding standards, and workflows.

**Topics Covered:**
- Local development setup
- Project structure and file organization
- Coding standards (TypeScript, React, API routes)
- State management (Zustand, React Context)
- Data fetching patterns
- Testing practices
- Database development
- Debugging techniques
- Git workflow
- Common development tasks

**Audience**: Developers, contributors

---

#### [Testing Guide](./TESTING_GUIDE.md)
Comprehensive testing strategy and best practices.

**Topics Covered:**
- Testing stack (Jest, Playwright, React Testing Library)
- Unit testing (components, hooks, utilities)
- Integration testing (API routes, database operations)
- End-to-end testing (user flows, visual regression)
- Performance testing (Lighthouse, load testing)
- Test data management
- Mocking strategies (MSW)
- CI/CD integration
- Testing best practices

**Audience**: QA engineers, developers

---

#### [Performance Optimization](./PERFORMANCE_OPTIMIZATION.md)
Performance optimization strategies across all layers.

**Topics Covered:**
- Frontend optimization (code splitting, images, bundle size, React performance)
- Backend optimization (API responses, caching, compression)
- Database optimization (indexing, partitioning, query optimization)
- Infrastructure optimization (CDN, edge functions, load balancing)
- Monitoring and profiling
- Performance checklist

**Audience**: Performance engineers, senior developers

---

### 📘 Feature Documentation

#### [Guardian Consent System](./GUARDIAN_CONSENT_SYSTEM.md)
Digital consent forms with GDPR compliance.

**Topics Covered:**
- Consent types (photo/video, field trips, medical treatment, data sharing)
- Workflow (request, grant, revoke)
- Digital signatures
- Audit trail
- Compliance reporting

---

#### [Consent Quick Start](./CONSENT_QUICK_START.md)
Quick reference guide for implementing consent features.

**Topics Covered:**
- Basic setup
- Creating consent requests
- Granting consent
- Checking consent status
- Common patterns

---

### 📙 Additional Guides

#### [Type System Update](./TYPE_SYSTEM_UPDATE.md)
TypeScript type system improvements and migration guide.

**Topics Covered:**
- Type generation from database
- Strict mode configuration
- Common type patterns
- Migration from loose types

---

#### [SEO Guide](./SEO_GUIDE.md)
Search engine optimization implementation.

**Topics Covered:**
- Meta tags and Open Graph
- Structured data
- Sitemap generation
- Performance optimization for SEO
- Accessibility for SEO

---

#### [I18n Migration Guide](./I18N_MIGRATION_GUIDE.md)
Internationalization implementation guide.

**Topics Covered:**
- Arabic/English support
- RTL layout handling
- Translation management
- Language switching

---

### 📕 AI Documentation

Located in `.ai-docs/` directory for AI assistant context:

1. **[01-overview.md](../.ai-docs/01-overview.md)** - Project overview, features, tech stack
2. **[02-architecture.md](../.ai-docs/02-architecture.md)** - Architecture decisions, patterns
3. **[03-directory-structure.md](../.ai-docs/03-directory-structure.md)** - File organization
4. **[04-commands.md](../.ai-docs/04-commands.md)** - npm scripts, testing, building
5. **[05-environment.md](../.ai-docs/05-environment.md)** - Environment variables, setup
6. **[06-patterns.md](../.ai-docs/06-patterns.md)** - Code patterns, conventions
7. **[07-adding-features.md](../.ai-docs/07-adding-features.md)** - Feature development guide
8. **[08-testing.md](../.ai-docs/08-testing.md)** - Testing strategy
9. **[09-deployment.md](../.ai-docs/09-deployment.md)** - Deployment checklist
10. **[10-troubleshooting.md](../.ai-docs/10-troubleshooting.md)** - Common issues
11. **[11-external-docs.md](../.ai-docs/11-external-docs.md)** - External references

---

## Quick Start Guides

### For Developers

**New to the project?**
1. Read [System Architecture](./SYSTEM_ARCHITECTURE.md) for overview
2. Review [Database Schema](./DATABASE_SCHEMA.md) for data model
3. Check [API Reference](./API_REFERENCE.md) for endpoints
4. Follow `.ai-docs/07-adding-features.md` for development workflow

**Setting up locally?**
1. Clone repository
2. Copy `.env.example` to `.env.local`
3. Run `npm install`
4. Run `npx supabase db push`
5. Run `npm run dev`

### For DevOps

**Deploying to production?**
1. Read [Deployment Guide](./DEPLOYMENT_GUIDE.md) completely
2. Set up Supabase project
3. Configure Turso edge cache
4. Deploy to Vercel
5. Follow post-deployment checklist

### For Security Teams

**Conducting security review?**
1. Read [Security Documentation](./SECURITY.md)
2. Review threat model
3. Verify security controls
4. Check compliance requirements
5. Run security checklist

---

## Key Concepts

### Multi-Tenancy

Every table includes `school_id` for data isolation. Row-Level Security (RLS) policies enforce school-based access control at the database level.

**Example:**
```sql
CREATE POLICY "Users see own school data"
  ON students FOR SELECT
  USING (school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid()
  ));
```

### Role-Based Access Control (RBAC)

Hierarchical role system with permissions enforced at multiple layers:
- Database (RLS policies)
- API (protected handlers)
- UI (feature visibility)

**Roles**: admin, principal, vice_principal, teacher, attendance_officer, health_officer, student_affairs, student, parent

### Protected API Pattern

Standardized authentication and authorization for all API endpoints:

```typescript
export const POST = protectedHandler(async (req, context) => {
  // context.user: Authenticated user
  // context.school_id: User's school
  // context.role: User role
  
  // Business logic here
});
```

### Real-Time Synchronization

Supabase Realtime for live updates:
- Attendance dashboard
- Exit requests
- Behavior incidents
- System notifications

### Edge Caching

Turso for frequently-accessed, rarely-changing data:
- Student roster
- Teacher schedules
- School configuration
- Reduces database load, improves latency

---

## Technology Stack Summary

### Frontend
- **Framework**: Next.js 15 (App Router, RSC)
- **UI**: React 19, TypeScript 5, Tailwind CSS
- **Components**: shadcn/ui (Radix UI)
- **State**: Zustand, React Context
- **Forms**: React Hook Form, Zod

### Backend
- **Database**: PostgreSQL 15 (Supabase)
- **Auth**: Supabase Auth (JWT)
- **Real-time**: Supabase Realtime
- **Cache**: Turso (libSQL)
- **API**: Next.js API Routes

### Infrastructure
- **Hosting**: Vercel (Edge Network)
- **Database**: Supabase (managed PostgreSQL)
- **CDN**: Vercel Edge
- **Monitoring**: Vercel Analytics, Sentry

---

## Performance Metrics

### Target SLAs

- **Availability**: 99.9% uptime
- **Latency**: p95 < 100ms for critical paths
- **Throughput**: 1000+ concurrent users
- **Database**: p95 query time < 50ms

### Optimization Strategies

1. **Database**: Partitioning, indexing, connection pooling
2. **Application**: Code splitting, lazy loading, caching
3. **Network**: CDN, compression, HTTP/2
4. **Edge**: Turso for read-heavy workloads

---

## Security Highlights

### Defense in Depth

1. **Network**: HTTPS, WAF, DDoS protection, rate limiting
2. **Application**: JWT auth, CSRF protection, input validation
3. **Authorization**: RBAC, multi-tenant isolation
4. **Database**: RLS, encryption, audit logging

### Compliance

- **GDPR**: Data subject rights, consent management, audit trail
- **Data Protection**: Encryption at rest/in transit, PII handling
- **Audit**: Comprehensive logging, retention policies

---

## Common Tasks

### Adding a New Feature

1. Create feature directory in `src/features/`
2. Define types in `types/`
3. Create components in `components/`
4. Add API routes in `app/api/`
5. Update database schema (migration)
6. Add tests
7. Update documentation

### Database Migration

1. Create migration file: `supabase/migrations/YYYYMMDD_description.sql`
2. Test in local environment
3. Generate rollback script
4. Apply to staging
5. Verify data integrity
6. Apply to production
7. Monitor performance

### Deploying to Production

1. Review [Deployment Guide](./DEPLOYMENT_GUIDE.md)
2. Run pre-deployment checklist
3. Deploy to staging
4. Run smoke tests
5. Deploy to production
6. Run post-deployment checklist
7. Monitor for issues

---

## Troubleshooting

### Common Issues

**Database Connection Errors**
- Check environment variables
- Verify Supabase project is active
- Check connection pool usage

**Authentication Failures**
- Verify JWT secret
- Check token expiry
- Review RLS policies

**Performance Issues**
- Check slow query log
- Verify indexes exist
- Monitor connection pool
- Check cache hit rate

**Deployment Failures**
- Review build logs
- Check environment variables
- Verify database migrations
- Test locally first

---

## Contributing

### Code Standards

- **TypeScript**: Strict mode, no `any` types
- **Formatting**: Prettier (auto-format on save)
- **Linting**: ESLint (fix before commit)
- **Testing**: Jest + React Testing Library
- **Commits**: Conventional Commits format

### Pull Request Process

1. Create feature branch
2. Implement changes
3. Add tests
4. Update documentation
5. Run linters and tests
6. Submit PR with description
7. Address review comments
8. Merge after approval

---

## Support

### Internal Support

**Development Team**: dev@your-domain.com  
**DevOps Team**: devops@your-domain.com  
**Security Team**: security@your-domain.com

### External Resources

- **Next.js**: https://nextjs.org/docs
- **Supabase**: https://supabase.com/docs
- **Turso**: https://docs.turso.tech
- **Vercel**: https://vercel.com/docs

---

## Changelog

### v2.0 (2026-05-05)
- Security hardening migration
- Attendance audit logging
- Enhanced health card permissions
- Improved real-time subscriptions
- Comprehensive documentation

### v1.0 (2026-01-01)
- Initial release
- Core attendance system
- Behavior tracking
- Exit management
- Health cards
- Guardian consent

---

## License

Proprietary and confidential.

**Copyright © 2026 Scientific Innovation and Research Department, Muscat Directorate, Sultanate of Oman**

---

## Document Maintenance

**Version**: 1.0  
**Last Updated**: 2026-05-05  
**Next Review**: 2026-08-05  
**Maintained By**: Scientific Innovation and Research Department, Muscat Directorate

**Update Schedule:**
- Major releases: Complete documentation review
- Minor releases: Affected sections only
- Security updates: Immediate documentation update
- Quarterly: General review and updates

---

## Feedback

Found an issue with the documentation? Have suggestions for improvement?

**Submit feedback**: docs@your-domain.com  
**Documentation issues**: Create issue in repository with `documentation` label

We appreciate your feedback to keep our documentation accurate and helpful!
