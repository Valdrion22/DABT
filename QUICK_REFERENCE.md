# DABT v2 - Quick Reference Card

**Keep this handy during deployment and operations**

---

## 🚀 Quick Deploy

```bash
# 1. Security migration
psql -d your_db -f migrations/999_production_security_hardening.sql

# 2. Set secrets
export CRON_SECRET=$(openssl rand -hex 32)
vercel env add CRON_SECRET production

# 3. Deploy
npm run build && vercel --prod
```

---

## 🔐 Security Checklist

- ✅ RLS policies active
- ✅ Rate limiting enabled
- ✅ CSRF protection enabled
- ✅ Cron endpoints protected
- ✅ Audit logging active
- ✅ Sensitive data hidden

---

## 👥 Role Permissions Quick Reference

| Role | Can Do | Cannot Do |
|------|--------|-----------|
| **Principal** | Everything | - |
| **Vice Principal** | View most, update exits/referrals | Modify schedules, final decisions, manage health cards |
| **Teacher** | Attendance, exits, behavior (own) | See sensitive data, access other schools |
| **Student Affairs** | Manage health cards, print QR, confirm arrivals | Modify schedules, final decisions |
| **Absence Officer** | Correct attendance, view audit logs | Create health cards, modify schedules |

---

## 📊 Key Metrics

| Metric | Target | Alert If |
|--------|--------|----------|
| Page Load | <2s | >3s |
| API Response | <200ms | >500ms |
| Error Rate | <1% | >5% |
| Uptime | >99.9% | <99% |

---

## 🔧 Common Commands

```bash
# Check database
psql -d your_db -c "SELECT * FROM pg_policies WHERE tablename = 'health_cards';"

# Test rate limiting
for i in {1..150}; do curl -X POST https://your-app.com/api/test; done

# Test cron endpoint
curl https://your-app.com/api/cron/check-overdue-exits \
  -H "Authorization: Bearer $CRON_SECRET"

# View logs
vercel logs --prod

# Rollback
vercel rollback
```

---

## 🐛 Troubleshooting

### Users can't login
```bash
# Check auth service
curl https://your-project.supabase.co/auth/v1/health

# Check RLS
psql -d your_db -c "SELECT * FROM users WHERE id = 'user-uuid';"
```

### Slow performance
```bash
# Check database connections
psql -d your_db -c "SELECT count(*) FROM pg_stat_activity;"

# Check slow queries
psql -d your_db -c "SELECT query, mean_exec_time FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 10;"
```

### Rate limit issues
```bash
# Check rate limit records
psql -d your_db -c "SELECT * FROM rate_limit_tracking WHERE is_blocked = true ORDER BY created_at DESC LIMIT 10;"

# Clear rate limits (emergency)
psql -d your_db -c "DELETE FROM rate_limit_tracking WHERE created_at < now() - interval '1 hour';"
```

---

## 📞 Emergency Contacts

- **Technical Issues:** tech-support@dabt.om
- **Security Issues:** security@dabt.om  
- **Database Issues:** dba@dabt.om
- **On-Call:** [Phone Number]

---

## 📚 Documentation Links

- Full Audit: `ECOSYSTEM_AUDIT_COMPLETE.md`
- Implementation Guide: `PRODUCTION_IMPLEMENTATION_GUIDE.md`
- Deployment Checklist: `DEPLOYMENT_CHECKLIST.md`
- API Docs: `docs/API.md`
- Database Schema: `docs/DATABASE.md`

---

## 🔥 Emergency Rollback

```bash
# 1. Rollback deployment
vercel rollback

# 2. Notify users
# Post message on dashboard

# 3. Restore database (if needed)
pg_restore -d your_db backup.dump

# 4. Investigate
vercel logs --prod | grep ERROR
```

---

## ✅ Daily Checklist

- [ ] Check error rate (<1%)
- [ ] Check performance (<2s)
- [ ] Review user feedback
- [ ] Check database health
- [ ] Review security alerts

---

## 📈 Success Indicators

✅ All roles working  
✅ No security incidents  
✅ Performance targets met  
✅ Users satisfied  
✅ Zero data leaks  

---

**Version:** 2.0.0  
**Last Updated:** 2026-04-30  
**Status:** Production Ready 🟢
