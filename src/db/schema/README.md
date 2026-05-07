# DABT Supabase Schema

This folder is the source of truth for the new clean Supabase project.

Apply files in order:

1. `001_initial_schema.sql`
2. `002_rls_policies.sql`
3. `003_functions.sql`
4. `004_seed_dev_data.sql`

After applying the schema to the new Supabase project, generate TypeScript types into `src/types/database.types.ts`. Do not hand-edit the generated file.

```powershell
npx supabase gen types typescript --project-id YOUR_PROJECT_REF --schema public > src/types/database.types.ts
```

Required environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

The service role key is server-only and must never be referenced from client components.
