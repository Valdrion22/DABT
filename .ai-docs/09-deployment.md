# Production Deployment

## Pre-deployment Checklist

```bash
npm run typecheck          # No type errors
npm run lint              # No linting errors
npm test                  # All tests passing
npm run build             # Build succeeds
npm run vercel:check      # Vercel deployment check
```

All commands must pass before deploying.

## Environment for Production

### Required Changes

- Set `NEXT_PUBLIC_DEV_MODE=false`
- All critical env vars must be provided (validated in `src/lib/env.ts`)
- Supabase credentials must be valid and complete
- Database migrations should be run before deployment

### Environment Variables in Vercel

Set in Vercel project settings:

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_KEY
CRON_SECRET
TURSO_URL (optional)
TURSO_TOKEN (optional)
```

## Key Files for Deployment

- `next.config.js` - Next.js configuration
- `.env.local` (not committed) - Local development only
- `vercel.json` - Vercel-specific config (if exists)

## Database Migrations

Run migrations before deploying new code:

1. Test migrations locally first
2. Backup production database
3. Run migrations on production
4. Verify data integrity
5. Deploy new code

## Deployment Process

### Via Vercel (Recommended)

1. Push to `main` branch
2. Vercel auto-deploys
3. Monitor build logs
4. Verify deployment in preview
5. Promote to production if successful

### Manual Deployment

```bash
npm run build
npm run start
```

## Post-Deployment Verification

- [ ] Login works
- [ ] Dashboard loads
- [ ] QR scanner functional
- [ ] API endpoints responding
- [ ] Database queries working
- [ ] Realtime updates working
- [ ] Multi-language switching works
- [ ] Role-based access enforced

## Rollback Plan

If deployment fails:

1. Revert to previous commit
2. Redeploy via Vercel
3. Verify rollback successful
4. Investigate issue in staging

## Monitoring

- Check Vercel logs for errors
- Monitor Supabase dashboard for query performance
- Watch for authentication failures
- Track API response times

## Common Deployment Issues

### Build Fails

- Check TypeScript errors: `npm run typecheck`
- Check for missing dependencies
- Verify environment variables set

### Runtime Errors

- Check Supabase connection
- Verify RLS policies active
- Check API route authentication
- Verify environment variables loaded

### Performance Issues

- Check database indexes
- Review RLS policy complexity
- Monitor API response times
- Check for N+1 queries
