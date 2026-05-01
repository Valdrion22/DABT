# DABT v2 - Production Deployment Checklist

**Use this checklist to track deployment progress**  
**Check off items as you complete them**

---

## Pre-Deployment

### Security ✅ CRITICAL

- [ ] Run `migrations/999_production_security_hardening.sql` on production database
- [ ] Verify RLS policies are active: `SELECT * FROM pg_policies;`
- [ ] Test health card data visibility by role
- [ ] Test user role escalation prevention
- [ ] Verify audit logging triggers work
- [ ] Generate CRON_SECRET: `openssl rand -hex 32`
- [ ] Add CRON_SECRET to Vercel environment variables
- [ ] Test cron endpoint protection
- [ ] Run `npm audit` and fix critical vulnerabilities
- [ ] Review and approve security migration

### Database

- [ ] Backup production database
- [ ] Test migration on staging environment
- [ ] Verify all indexes are created
- [ ] Check database connection pool limits
- [ ] Configure Supabase RLS policies
- [ ] Test Turso cache connection (if using)
- [ ] Verify database performance metrics

### Environment Variables

- [ ] `NEXT_PUBLIC_SUPABASE_URL` set
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` set
- [ ] `SUPABASE_SERVICE_KEY` set (keep secret!)
- [ ] `CRON_SECRET` set (keep secret!)
- [ ] `NEXT_PUBLIC_DEV_MODE=false` in production
- [ ] `NEXT_PUBLIC_USE_MOCK_DATA=false` in production
- [ ] Verify all secrets are in Vercel (not in code)

### Code Quality

- [ ] Run `npm run typecheck` - no errors
- [ ] Run `npm run lint` - no errors
- [ ] Run `npm test` - all tests pass
- [ ] Run `npm run build` - successful build
- [ ] Check bundle size: `npm run build:analyze`
- [ ] Review and fix any console warnings
- [ ] Remove all `console.log` debug statements (or use proper logging)

### Documentation

- [ ] Read `ECOSYSTEM_AUDIT_COMPLETE.md`
- [ ] Read `PRODUCTION_IMPLEMENTATION_GUIDE.md`
- [ ] Read `PRODUCTION_READINESS_SUMMARY.md`
- [ ] Update README.md with production info
- [ ] Document any custom configurations
- [ ] Create runbook for common issues

---

## Deployment

### Build & Deploy

- [ ] Create production branch: `git checkout -b production`
- [ ] Final commit: `git commit -m "chore: production deployment"`
- [ ] Push to GitHub: `git push origin production`
- [ ] Deploy to Vercel: `vercel --prod`
- [ ] Wait for deployment to complete
- [ ] Note deployment URL
- [ ] Verify deployment status in Vercel dashboard

### Post-Deployment Verification

- [ ] Visit production URL
- [ ] Test login page loads
- [ ] Login as teacher - verify dashboard
- [ ] Login as principal - verify dashboard
- [ ] Login as student affairs - verify dashboard
- [ ] Login as absence officer - verify dashboard
- [ ] Test attendance scanner
- [ ] Test exit creation
- [ ] Test behavior logging
- [ ] Test QR code printing
- [ ] Test student search
- [ ] Verify Arabic/English switching works
- [ ] Test on mobile device
- [ ] Test on tablet
- [ ] Check browser console for errors

### API Testing

- [ ] Test rate limiting: `curl` 150 requests to same endpoint
- [ ] Verify 429 response after limit
- [ ] Test CSRF protection on POST endpoints
- [ ] Test cron endpoint without secret (should fail)
- [ ] Test cron endpoint with secret (should succeed)
- [ ] Verify API response times <200ms
- [ ] Check API error responses are translated

### Database Verification

- [ ] Check RLS policies are enforced
- [ ] Verify audit logs are being created
- [ ] Test cross-school data isolation
- [ ] Check database connection count
- [ ] Verify realtime subscriptions work
- [ ] Test data sync between Supabase and Turso (if using)

---

## Monitoring Setup

### Error Tracking

- [ ] Configure Sentry (or similar)
- [ ] Add Sentry DSN to environment variables
- [ ] Test error reporting
- [ ] Set up error alerts
- [ ] Configure error grouping
- [ ] Set up Slack/email notifications

### Performance Monitoring

- [ ] Configure Vercel Analytics
- [ ] Set up custom metrics
- [ ] Configure performance alerts
- [ ] Set up uptime monitoring (UptimeRobot, Pingdom)
- [ ] Configure database monitoring
- [ ] Set up API response time tracking

### Logging

- [ ] Configure structured logging
- [ ] Set up log aggregation (Logtail, Datadog)
- [ ] Configure log retention policy
- [ ] Set up log alerts for critical errors
- [ ] Test log search functionality

### Alerts

- [ ] High error rate alert (>5%)
- [ ] Slow API response alert (>1s)
- [ ] Database connection alert
- [ ] Rate limit abuse alert
- [ ] Uptime alert (<99%)
- [ ] Disk space alert
- [ ] Memory usage alert

---

## Security Verification

### Access Control

- [ ] Test teacher cannot see sensitive health data
- [ ] Test teacher cannot change own role
- [ ] Test teacher cannot access other schools
- [ ] Test VP cannot modify schedules
- [ ] Test VP cannot make final decisions
- [ ] Test student affairs can manage health cards
- [ ] Test absence officer can correct attendance
- [ ] Test principal has full access

### API Security

- [ ] Test SQL injection prevention
- [ ] Test XSS prevention
- [ ] Test CSRF protection
- [ ] Test rate limiting
- [ ] Test authentication bypass attempts
- [ ] Test authorization bypass attempts
- [ ] Review security headers
- [ ] Test HTTPS enforcement

### Data Protection

- [ ] Verify sensitive data is encrypted at rest
- [ ] Verify sensitive data is encrypted in transit
- [ ] Test data export controls
- [ ] Verify audit logs cannot be tampered
- [ ] Test data deletion (soft delete)
- [ ] Verify backups are encrypted

---

## Performance Testing

### Load Testing

- [ ] Test with 10 concurrent users
- [ ] Test with 50 concurrent users
- [ ] Test with 100 concurrent users
- [ ] Test scanner with 50 scans/minute
- [ ] Test database under load
- [ ] Identify and fix bottlenecks
- [ ] Document performance limits

### Page Speed

- [ ] Run Lighthouse audit (target: >90)
- [ ] Test dashboard load time (<2s)
- [ ] Test scanner load time (<1s)
- [ ] Test search response time (<500ms)
- [ ] Optimize images
- [ ] Enable CDN caching
- [ ] Test from different geographic locations

---

## User Acceptance Testing

### Teacher Workflow

- [ ] Login as teacher
- [ ] View schedule
- [ ] Scan attendance (5 students)
- [ ] Create exit request
- [ ] Mark student return
- [ ] Log behavior observation
- [ ] View student profile
- [ ] Generate class report

### Principal Workflow

- [ ] Login as principal
- [ ] View executive dashboard
- [ ] Check live movement
- [ ] Review overdue exits
- [ ] Review pending referrals
- [ ] Create health card
- [ ] View student timeline
- [ ] Generate school report

### Student Affairs Workflow

- [ ] Login as student affairs
- [ ] Search for student
- [ ] Print student QR code
- [ ] Print class QR codes
- [ ] Create health card
- [ ] View active exits
- [ ] Confirm referral arrival
- [ ] View late returns

### Absence Officer Workflow

- [ ] Login as absence officer
- [ ] View daily absences
- [ ] Correct attendance record
- [ ] Review first-period absences
- [ ] Apply late-to-absent rule
- [ ] View audit log
- [ ] Generate absence report

---

## Communication

### Internal Team

- [ ] Notify development team of deployment
- [ ] Share deployment URL
- [ ] Share monitoring dashboard URLs
- [ ] Document any known issues
- [ ] Schedule post-deployment review meeting

### Users

- [ ] Notify school administrators
- [ ] Send user guide/documentation
- [ ] Schedule training sessions
- [ ] Set up support channel
- [ ] Prepare FAQ document
- [ ] Create video tutorials (optional)

### Stakeholders

- [ ] Send deployment notification
- [ ] Share success metrics
- [ ] Schedule demo session
- [ ] Gather feedback
- [ ] Plan next iteration

---

## Post-Deployment (First 24 Hours)

### Monitoring

- [ ] Monitor error rates every hour
- [ ] Check performance metrics
- [ ] Review user feedback
- [ ] Check database performance
- [ ] Monitor API response times
- [ ] Check rate limiting effectiveness

### Issues

- [ ] Document any issues found
- [ ] Prioritize critical issues
- [ ] Fix critical issues immediately
- [ ] Plan fixes for non-critical issues
- [ ] Communicate issues to users

### Metrics

- [ ] Track daily active users
- [ ] Track attendance scans
- [ ] Track exit requests
- [ ] Track behavior incidents
- [ ] Track error rate
- [ ] Track page load times

---

## Post-Deployment (First Week)

### Stability

- [ ] Monitor uptime (target: >99.9%)
- [ ] Monitor error rate (target: <1%)
- [ ] Monitor performance (target: <2s load)
- [ ] Review user feedback
- [ ] Fix any critical bugs
- [ ] Optimize slow queries

### Completion

- [ ] Complete referral arrival scanner
- [ ] Complete error message translations
- [ ] Complete principal health card UI
- [ ] Run performance optimization
- [ ] Update documentation

### Review

- [ ] Conduct post-deployment review
- [ ] Document lessons learned
- [ ] Update deployment checklist
- [ ] Plan next sprint
- [ ] Celebrate success! 🎉

---

## Rollback Plan (If Needed)

### Immediate Rollback

- [ ] Revert Vercel deployment: `vercel rollback`
- [ ] Notify users of rollback
- [ ] Document reason for rollback
- [ ] Fix issues in staging
- [ ] Test thoroughly
- [ ] Redeploy when ready

### Database Rollback

- [ ] Restore database backup
- [ ] Run rollback migration (if provided)
- [ ] Verify data integrity
- [ ] Test application with restored data
- [ ] Document data loss (if any)

---

## Sign-Off

### Technical Lead

- [ ] Code review complete
- [ ] Security review complete
- [ ] Performance review complete
- [ ] Documentation review complete
- **Signed:** _________________ **Date:** _________

### Product Owner

- [ ] Features verified
- [ ] User acceptance complete
- [ ] Business requirements met
- [ ] Ready for production
- **Signed:** _________________ **Date:** _________

### Security Officer

- [ ] Security audit complete
- [ ] Vulnerabilities addressed
- [ ] Compliance verified
- [ ] Approved for deployment
- **Signed:** _________________ **Date:** _________

---

## Deployment Complete! 🚀

**Deployment Date:** _________________  
**Deployment Time:** _________________  
**Deployed By:** _________________  
**Deployment URL:** _________________  
**Version:** _________________  

**Notes:**
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

---

**Next Review:** [Schedule 1 week post-deployment]  
**Next Sprint Planning:** [Schedule 2 weeks post-deployment]
