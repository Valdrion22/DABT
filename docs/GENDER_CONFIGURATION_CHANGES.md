# Gender Configuration Changes for Imam Muhanna School

## Overview
This document describes the changes made to configure Imam Muhanna School as a male (boys only) school and add gender support to the system.

## Problem
The system was showing students from Imam Muhanna School as "Female / أنثى" when they should be male students, as Imam Muhanna is a boys-only school.

## Solution
Added comprehensive gender support to the database schema and application:

### 1. Database Schema Changes

#### Migration: `20260510000004_add_gender_fields.sql`
- Created `gender` enum type with values: `male`, `female`, `mixed`
- Added `gender` column to `schools` table (default: `mixed`)
- Added `gender` column to `students` table (nullable)
- Added index for efficient gender-based filtering

#### Migration: `20260510000005_configure_muhanna_school.sql`
- Inserted/updated Imam Muhanna School record with:
  - Code: `IMAM-MUHANNA`
  - Arabic Name: `مدرسة الإمام محنا`
  - English Name: `Imam Muhanna School`
  - Gender: `male` (boys only)
  - Timezone: `Asia/Muscat`

#### Migration: `20260510000006_update_muhanna_students_gender.sql`
- Updated all existing students in Imam Muhanna School to have `gender = 'male'`
- Fixed any students that were incorrectly marked as female

#### Migration: `20260510000007_add_gender_to_student_queries.sql`
- Updated materialized view `mv_students_with_details` to include gender field
- Updated RPC function `search_students_fast` to return gender information
- Added index on gender for efficient filtering
- Refreshed materialized view to populate gender data

### 2. API Changes

#### File: `src/app/api/students/fast/route.ts`
- Updated student data transformation to include `gender` field
- Gender information now available in all student search results

### 3. Database Types
The TypeScript types will need to be regenerated after applying these migrations:

```bash
npx supabase gen types typescript --project-id lbudxgidollrmxjkvehu --schema public > src/types/database.types.ts
```

## Gender Enum Values

| Value | Description | Use Case |
|-------|-------------|----------|
| `male` | Boys only | Single-gender boys schools like Imam Muhanna |
| `female` | Girls only | Single-gender girls schools |
| `mixed` | Co-educational | Schools with both male and female students |

## School Configuration

### Imam Muhanna School
- **School ID**: `00000000-0000-0000-0000-000000000002`
- **Code**: `IMAM-MUHANNA`
- **Gender**: `male` (boys only)
- **All students**: Automatically set to `gender = 'male'`

### DABT Demo School
- **School ID**: `00000000-0000-0000-0000-000000000001`
- **Code**: `DABT-DEMO`
- **Gender**: `mixed` (default)

## How to Apply Changes

### Option 1: Using Supabase CLI (Recommended)
```bash
# Link to your project if not already linked
supabase link --project-ref lbudxgidollrmxjkvehu

# Push migrations to the database
supabase db push

# Generate updated TypeScript types
npx supabase gen types typescript --project-id lbudxgidollrmxjkvehu --schema public > src/types/database.types.ts
```

### Option 2: Using Supabase Dashboard
1. Go to Supabase Dashboard → SQL Editor
2. Run each migration file in order:
   - `20260510000004_add_gender_fields.sql`
   - `20260510000005_configure_muhanna_school.sql`
   - `20260510000006_update_muhanna_students_gender.sql`
   - `20260510000007_add_gender_to_student_queries.sql`
3. Generate types using the command above

### Option 3: Using MCP (if configured)
The migrations can be applied using the Supabase MCP server if it's properly configured.

## Verification

After applying the migrations, verify the changes:

```sql
-- Check school gender configuration
SELECT code, name_ar, name_en, gender 
FROM public.schools 
WHERE code = 'IMAM-MUHANNA';

-- Check student gender distribution
SELECT 
  s.name_ar as school_name,
  st.gender,
  COUNT(*) as student_count
FROM public.students st
JOIN public.schools s ON st.school_id = s.id
WHERE s.code = 'IMAM-MUHANNA'
GROUP BY s.name_ar, st.gender;

-- Should show all students as 'male'
```

## Future Enhancements

### UI Display
Consider adding gender display in student cards:
- Show gender icon (♂/♀) next to student name
- Add gender filter in student search
- Display school gender designation in school settings

### Validation
Add validation rules:
- Prevent adding female students to male-only schools
- Prevent adding male students to female-only schools
- Allow both genders in mixed schools

### Reports
- Gender-based attendance reports
- Gender distribution analytics
- School type filtering in admin dashboards

## Notes

- The gender field on students is nullable to support legacy data
- New students should have gender set based on their school's gender designation
- Mixed schools can have students of any gender
- The system now correctly identifies Imam Muhanna as a boys-only school

## Related Files

- Database Schema: `src/db/schema/001_initial_schema.sql`
- Migrations: `supabase/migrations/2026051000000[4-7]_*.sql`
- API Route: `src/app/api/students/fast/route.ts`
- Types: `src/types/database.types.ts` (needs regeneration)

## Support

If you encounter any issues:
1. Check that all migrations ran successfully
2. Verify the materialized view was refreshed
3. Regenerate TypeScript types
4. Clear application cache if gender still shows incorrectly
