-- ============================================
-- FIX CRITICAL SECURITY & PERFORMANCE ISSUES
-- ============================================
-- Generated: 2026-04-28
-- Fixes: RLS disabled tables, broken trigger, GraphQL exposure, extension schema

-- ============================================
-- 1. FIX BROKEN TRIGGER (destination_custom)
-- ============================================
-- Find and drop trigger referencing non-existent column
DO $$
DECLARE
    trigger_rec RECORD;
BEGIN
    FOR trigger_rec IN 
        SELECT tgname, tgrelid::regclass AS table_name
        FROM pg_trigger 
        WHERE NOT tgisinternal 
        AND pg_get_triggerdef(oid) LIKE '%destination_custom%'
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS %I ON %s', trigger_rec.tgname, trigger_rec.table_name);
        RAISE NOTICE 'Dropped broken trigger: % on %', trigger_rec.tgname, trigger_rec.table_name;
    END LOOP;
END $$;

-- ============================================
-- 2. MOVE pg_partman TABLES TO partman SCHEMA
-- ============================================
-- Create partman schema if not exists
CREATE SCHEMA IF NOT EXISTS partman;

-- Move part_config tables if they exist in public
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'part_config') THEN
        ALTER TABLE public.part_config SET SCHEMA partman;
        RAISE NOTICE 'Moved part_config to partman schema';
    END IF;
    
    IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'part_config_sub') THEN
        ALTER TABLE public.part_config_sub SET SCHEMA partman;
        RAISE NOTICE 'Moved part_config_sub to partman schema';
    END IF;
END $$;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA partman TO postgres, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA partman TO postgres, service_role;

-- ============================================
-- 3. DISABLE pg_graphql FOR anon ROLE
-- ============================================
-- Revoke SELECT from anon on all public tables (GraphQL exposure)
DO $$
DECLARE
    table_rec RECORD;
BEGIN
    FOR table_rec IN 
        SELECT schemaname, tablename 
        FROM pg_tables 
        WHERE schemaname = 'public'
    LOOP
        EXECUTE format('REVOKE SELECT ON %I.%I FROM anon', table_rec.schemaname, table_rec.tablename);
    END LOOP;
    RAISE NOTICE 'Revoked anon SELECT on all public tables';
END $$;

-- Only grant SELECT on tables that need public read access
-- Add specific tables here if needed:
-- GRANT SELECT ON public.some_public_table TO anon;

-- ============================================
-- 4. MOVE EXTENSIONS TO extensions SCHEMA
-- ============================================
-- Create extensions schema
CREATE SCHEMA IF NOT EXISTS extensions;

-- Move extensions (requires superuser - may need manual execution in Supabase dashboard)
-- Note: This may fail if extensions are already in correct schema
DO $$
BEGIN
    -- vector extension
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
        BEGIN
            ALTER EXTENSION vector SET SCHEMA extensions;
            RAISE NOTICE 'Moved vector extension to extensions schema';
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Could not move vector extension: %', SQLERRM;
        END;
    END IF;
    
    -- pg_net extension
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_net') THEN
        BEGIN
            ALTER EXTENSION pg_net SET SCHEMA extensions;
            RAISE NOTICE 'Moved pg_net extension to extensions schema';
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Could not move pg_net extension: %', SQLERRM;
        END;
    END IF;
    
    -- unaccent extension
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'unaccent') THEN
        BEGIN
            ALTER EXTENSION unaccent SET SCHEMA extensions;
            RAISE NOTICE 'Moved unaccent extension to extensions schema';
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Could not move unaccent extension: %', SQLERRM;
        END;
    END IF;
END $$;

-- ============================================
-- 5. VERIFY RLS ENABLED ON ALL PUBLIC TABLES
-- ============================================
-- Enable RLS on any public tables that don't have it
DO $$
DECLARE
    table_rec RECORD;
BEGIN
    FOR table_rec IN 
        SELECT schemaname, tablename 
        FROM pg_tables 
        WHERE schemaname = 'public'
        AND tablename NOT IN ('part_config', 'part_config_sub') -- Already moved
        AND NOT EXISTS (
            SELECT 1 FROM pg_class c
            JOIN pg_namespace n ON n.oid = c.relnamespace
            WHERE n.nspname = schemaname
            AND c.relname = tablename
            AND c.relrowsecurity = true
        )
    LOOP
        EXECUTE format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY', table_rec.schemaname, table_rec.tablename);
        RAISE NOTICE 'Enabled RLS on %I.%I', table_rec.schemaname, table_rec.tablename;
    END LOOP;
END $$;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these to verify fixes:

-- Check RLS status
-- SELECT schemaname, tablename, rowsecurity 
-- FROM pg_tables 
-- WHERE schemaname = 'public' 
-- ORDER BY tablename;

-- Check for broken triggers
-- SELECT tgname, tgrelid::regclass, pg_get_triggerdef(oid) 
-- FROM pg_trigger 
-- WHERE NOT tgisinternal;

-- Check extension schemas
-- SELECT extname, nspname 
-- FROM pg_extension e 
-- JOIN pg_namespace n ON e.extnamespace = n.oid;

-- Check anon permissions
-- SELECT grantee, table_schema, table_name, privilege_type
-- FROM information_schema.role_table_grants
-- WHERE grantee = 'anon' AND table_schema = 'public';
