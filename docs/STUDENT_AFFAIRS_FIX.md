# Student Affairs Fix Guide

## Issues Found

1. **API Response Format Mismatch** ✅ FIXED
   - API returned `students` but client expected `data`
   - Fixed in `src/app/api/student-affairs/students/route.ts`

2. **Log Print API Params Mismatch** ✅ FIXED
   - API expected complex params but client sent simple `student_ids`
   - Simplified in `src/app/api/student-affairs/cards/log-print/route.ts`

3. **Missing Database Columns** ⚠️ NEEDS MIGRATION
   - Students table missing: `card_token`, `card_issued_at`, `card_printed_at`, `card_printed_by`
   - Migration file exists: `migrations/add_student_card_system_simple.sql`

## How to Fix

### Step 1: Run Migration

Go to Supabase SQL Editor and run:

```sql
-- Add card fields to students table
ALTER TABLE students
ADD COLUMN IF NOT EXISTS card_token TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS card_issued_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS card_printed_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS card_printed_by UUID REFERENCES users(id);

-- Create index on card_token
CREATE INDEX IF NOT EXISTS idx_students_card_token ON students(card_token) WHERE card_token IS NOT NULL;

-- Backfill existing students with simple tokens
UPDATE students
SET 
  card_token = 'STUDENT:' || id::TEXT,
  card_issued_at = NOW()
WHERE card_token IS NULL;
```

### Step 2: Test

1. Login as student affairs user: `maryam.balushi@school.om` / `teacher123`
2. Go to `/dashboard/student-affairs`
3. Click "Print All QR Codes" or "Print Student QR"
4. Should see students list
5. Select students and click Print
6. Print window should open with QR cards

## What Was Fixed

### API Response Format
**Before:**
```typescript
return NextResponse.json({
  students: students || [],
  total: count || 0,
});
```

**After:**
```typescript
return NextResponse.json({
  data: students || [],  // Changed to 'data'
  total: count || 0,
});
```

### Log Print API
**Before:**
```typescript
const { studentIds, printType, language, metadata } = body;
// Complex validation + card_print_log table insert
```

**After:**
```typescript
const { student_ids } = body;
// Simple update to students table only
```

## Test User

**Email:** `maryam.balushi@school.om`  
**Password:** `teacher123`  
**Role:** `student_affairs`

## Features Working After Fix

✅ Student Affairs Dashboard  
✅ Print All QR Codes  
✅ Print Student QR (search + select)  
✅ Student Profile View  
⚠️ Notifications (disabled until migration `add_student_affairs_notifications.sql` runs)

## Next Steps

1. Run migration above
2. Test print functionality
3. Enable notifications by running `migrations/add_student_affairs_notifications.sql`
