# Troubleshooting

## Build Errors

### TypeScript Errors

```bash
npm run typecheck          # Check for type errors
npm run typecheck:watch    # Watch mode for fixing
```

**Common fixes:**
- Add missing type definitions
- Fix import paths
- Update `tsconfig.json` if needed

### Dependency Issues

```bash
rm -rf node_modules package-lock.json
npm install
```

### Cache Issues

```bash
npm run clean              # Clean build artifacts
npm run clean:temp         # Clean temp files
```

## Authentication Issues

### User Can't Login

1. Check Supabase connection
2. Verify user exists in `auth.users`
3. Check user metadata has `school_id` and `role`
4. Verify RLS policies allow access

### Session Expires Immediately

1. Check JWT token validity
2. Verify `NEXT_PUBLIC_SUPABASE_ANON_KEY` correct
3. Check middleware auth logic
4. Clear browser cookies and retry

### Role Not Working

1. Check user metadata in Supabase dashboard
2. Verify role in `users` table matches
3. Check RLS policies for role
4. Verify `protectedHandler` role check

## Database Issues

### Query Returns Empty

1. Check RLS policies active
2. Verify `school_id` filter applied
3. Check user has correct `school_id` in metadata
4. Test query in Supabase SQL editor with RLS disabled

### Slow Queries

1. Check for missing indexes
2. Review RLS policy complexity
3. Use `EXPLAIN ANALYZE` to debug
4. Consider materialized views for complex queries

### Connection Errors

1. Verify Supabase credentials
2. Check network connectivity
3. Verify service key for server-side queries
4. Check Supabase project status

## QR Scanner Issues

### Camera Not Working

1. Verify HTTPS enabled: `npm run dev:https`
2. Check browser permissions for camera
3. Test in different browser
4. Verify camera hardware working

### QR Code Not Scanning

1. Check QR code format: `STUDENT:{person_id}`
2. Verify good lighting
3. Check camera focus
4. Test with different QR code

## Realtime Issues

### Updates Not Appearing

1. Check Supabase Realtime enabled on table
2. Verify RLS policies allow SELECT
3. Check subscription in browser console
4. Verify table has `REPLICA IDENTITY FULL`

```sql
ALTER TABLE table_name REPLICA IDENTITY FULL;
```

## Performance Issues

### Slow Page Load

1. Check for N+1 queries
2. Review component rendering
3. Check bundle size: `npm run build:analyze`
4. Verify caching working

### High Memory Usage

1. Check for memory leaks in components
2. Review Zustand store usage
3. Check for large data fetches
4. Monitor browser DevTools

## Development Issues

### Hot Reload Not Working

1. Restart dev server
2. Clear `.next` cache
3. Check file watcher limits (Linux)
4. Verify file saved correctly

### Environment Variables Not Loading

1. Restart dev server after changing `.env.local`
2. Verify variable name starts with `NEXT_PUBLIC_` for client-side
3. Check `src/lib/env.ts` validation
4. Verify no typos in variable names

## Common Error Messages

### "User not authenticated"

- Check JWT token in cookies
- Verify middleware running
- Check Supabase session valid

### "School ID not found"

- Check user metadata has `school_id`
- Verify user record in `users` table
- Check RLS policies

### "Permission denied"

- Check user role
- Verify RLS policies for role
- Check `protectedHandler` role requirements

### "Invalid QR code format"

- Verify format: `STUDENT:{person_id}`
- Check person_id is valid number
- Test with known good QR code

## Getting Help

1. Check `docs/` directory for feature-specific docs
2. Review similar features in `src/features/`
3. Check recent commit messages for related changes
4. Review Supabase logs for database errors
5. Check browser console for client-side errors
