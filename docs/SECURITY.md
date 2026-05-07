# Security Documentation

## Overview

This document outlines the security measures implemented in Dabt Edu to protect against common web vulnerabilities and attacks.

## Security Features

### 1. Authentication & Authorization

- **Supabase Auth**: Industry-standard authentication with JWT tokens
- **Row Level Security (RLS)**: Database-level access control
- **Session Management**: Secure cookie-based sessions with rotation
- **Role-Based Access Control (RBAC)**: Granular permissions per user role

### 2. Protection Against Common Attacks

#### Cross-Site Scripting (XSS)
- Content Security Policy (CSP) headers
- X-XSS-Protection headers
- Input sanitization and output encoding
- React's built-in XSS protection

#### Cross-Site Request Forgery (CSRF)
- CSRF tokens for state-changing operations
- SameSite cookie attribute
- Origin validation
- Double-submit cookie pattern

#### SQL Injection
- Parameterized queries via Supabase
- Row Level Security policies
- Input validation

#### Clickjacking
- X-Frame-Options: DENY
- CSP frame-ancestors directive

#### Man-in-the-Middle (MITM)
- HTTPS enforcement (HSTS)
- Secure cookie flags
- Certificate pinning (production)

### 3. Rate Limiting

Protects against brute force and DDoS attacks:

- **Auth endpoints**: 5 requests per 15 minutes
- **API endpoints**: 60 requests per minute
- **Public endpoints**: 100 requests per minute

### 4. Security Headers

All responses include:

```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(self), microphone=(), geolocation=(), payment=()
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload (production)
Content-Security-Policy: [see CSP section]
```

### 5. Cookie Security

All cookies use:
- `HttpOnly`: Prevents JavaScript access
- `Secure`: HTTPS only (production)
- `SameSite=Lax`: CSRF protection while allowing OAuth
- `Path=/`: Scoped to application
- `MaxAge=7days`: Automatic expiration

### 6. Content Security Policy (CSP)

```
default-src 'self';
script-src 'self' 'unsafe-inline' 'unsafe-eval';
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob: https:;
font-src 'self' data:;
connect-src 'self' https://*.supabase.co wss://*.supabase.co;
frame-ancestors 'none';
base-uri 'self';
form-action 'self';
```

### 7. CORS Configuration

- **Development**: Allows localhost and local network IPs
- **Production**: Restricted to application domain only
- Credentials allowed for authenticated requests
- Preflight requests handled properly

### 8. Error Handling

- No sensitive information in error messages
- Generic error pages for production
- Detailed logging for debugging (server-side only)
- Graceful degradation on security failures

### 9. Audit Logging

All security-relevant events are logged:
- Authentication attempts (success/failure)
- Authorization failures
- Data modifications
- Security policy violations

## Configuration

### Environment Variables

Required security-related environment variables:

```bash
# CORS Configuration
ALLOWED_DEV_ORIGINS=http://localhost:3000,http://192.168.1.109:3000
NEXT_PUBLIC_APP_URL=https://dabtedu.vercel.app

# Cron Job Protection
CRON_SECRET=your-random-secret-here

# Supabase (with RLS enabled)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Security Configuration

See `src/lib/security/config.ts` for centralized security settings.

## Best Practices

### For Developers

1. **Never commit secrets**: Use `.env.local` for sensitive data
2. **Validate all inputs**: Server-side validation is mandatory
3. **Use parameterized queries**: Never concatenate SQL
4. **Sanitize outputs**: Escape user-generated content
5. **Check permissions**: Verify authorization on every request
6. **Log security events**: Use audit logging for sensitive operations
7. **Keep dependencies updated**: Regular security patches
8. **Review code changes**: Security-focused code reviews

### For Administrators

1. **Enable HTTPS**: Always use TLS in production
2. **Rotate secrets**: Regular key rotation schedule
3. **Monitor logs**: Watch for suspicious activity
4. **Backup data**: Regular encrypted backups
5. **Update regularly**: Apply security patches promptly
6. **Limit access**: Principle of least privilege
7. **Use strong passwords**: Enforce password policies
8. **Enable 2FA**: Multi-factor authentication for admins

## Security Checklist

- [x] HTTPS enforced (HSTS)
- [x] Secure cookie settings
- [x] CSRF protection
- [x] XSS protection (CSP)
- [x] SQL injection prevention
- [x] Clickjacking protection
- [x] Rate limiting
- [x] Input validation
- [x] Output encoding
- [x] Error handling
- [x] Audit logging
- [x] Session management
- [x] CORS configuration
- [x] Security headers
- [x] Authentication
- [x] Authorization (RBAC)
- [x] Row Level Security

## Vulnerability Reporting

If you discover a security vulnerability, please:

1. **DO NOT** open a public issue
2. Email: dabtcloud@gmail.com
3. Include:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

We will respond within 48 hours and work with you to resolve the issue.

## Security Updates

### Version 1.0.0 (May 2026)
- Initial security implementation
- CSRF protection
- Rate limiting
- Enhanced CSP
- Secure cookie configuration
- Audit logging

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [Next.js Security](https://nextjs.org/docs/app/building-your-application/configuring/security)
- [Supabase Security](https://supabase.com/docs/guides/auth/row-level-security)
- [MDN Web Security](https://developer.mozilla.org/en-US/docs/Web/Security)

## License

This security documentation is part of Dabt Edu and follows the same license.
