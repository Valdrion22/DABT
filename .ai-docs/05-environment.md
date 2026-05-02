# Environment Setup

## Required Environment Variables

```env
# Supabase (required for production)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key  # Server-only

# Development
NEXT_PUBLIC_DEV_MODE=true  # Enables role switcher and debug features

# Optional Caching (Turso for edge cache, improves latency)
TURSO_URL=libsql://your-db.turso.io
TURSO_TOKEN=your-token

# Cron Jobs
CRON_SECRET=your-random-secret  # Protect cron endpoints
```

See `.env.example` for complete reference.

## Environment Files

- `.env.local` - Local development (not committed)
- `.env.example` - Template with all variables
- Production env vars set in Vercel project settings

## Validation

Environment variables validated at startup via `src/lib/env.ts`. App will fail fast if critical vars missing.

## HTTPS for Local Development

**Important:** HTTPS required for camera and QR scanner functionality.

```bash
npm run dev:https
```

This starts dev server with self-signed certificate. Browser will show security warning - accept it to proceed.

## Development Mode Features

When `NEXT_PUBLIC_DEV_MODE=true`:
- Role switcher in UI
- Debug panels
- Verbose logging
- Mock data options

Set to `false` in production.
