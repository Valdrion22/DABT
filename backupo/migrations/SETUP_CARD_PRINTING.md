# Quick Setup: Student Card Printing

**Time:** ~5 minutes  
**Requires:** Supabase access, Node.js

---

## Step 1: Run Migration (2 min)

### Option A: Supabase Dashboard (Recommended)
1. Go to Supabase Dashboard → SQL Editor
2. Copy contents of `migrations/add_student_card_system.sql`
3. Paste and click "Run"
4. Wait for success message

### Option B: Command Line
```bash
# Using psql
psql -h db.YOUR_PROJECT.supabase.co -U postgres -d postgres -f migrations/add_student_card_system.sql

# Or using Supabase CLI
supabase db push
```

### Verify Migration
```sql
-- Check students table has new columns
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'students' 
AND column_name IN ('card_token', 'card_issued_at', 'card_printed_at', 'card_printed_by');

-- Should return 4 rows

-- Check card_print_log table exists
SELECT COUNT(*) FROM card_print_log;

-- Should return 0 (empty table)

-- Check existing students have tokens
SELECT id, full_name_en, card_token 
FROM students 
LIMIT 5;

-- All should have card_token values like: CARD-abc123def456-123
```

---

## Step 2: Regenerate Types (1 min)

```bash
# Get your project ID from Supabase dashboard URL
# Format: https://app.supabase.com/project/YOUR_PROJECT_ID

npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/lib/supabase/types.ts
```

**Expected output:**
- File `src/lib/supabase/types.ts` updated
- New types for `card_print_log` table
- New fields on `students` type

---

## Step 3: Build & Test (2 min)

```bash
# Check for TypeScript errors
npm run typecheck

# Should show no errors

# Build the app
npm run build

# Should complete successfully

# Start dev server
npm run dev
```

---

## Step 4: Test in Browser (5 min)

### Login as Student Affairs
```
Email: maryam.balushi@school.om
Password: teacher123
```

### Test Print Student
1. Navigate to Student Affairs dashboard
2. Click "Print Student QR"
3. Search for a student
4. Select 1-2 students
5. Click "Preview & Print"
6. **Verify:**
   - QR code in left 15% sidebar
   - Student name large and bold
   - "Made by DABT" under name
   - Class and ID displayed
   - School name at top
7. Click "Print"
8. Browser print dialog should open

### Test Print Class
1. Go back to Student Affairs
2. Click "Print All QR Codes"
3. Click on any class card
4. **Verify:**
   - All students in class shown
   - Cards have same layout
5. Click "Print"

### Test Arabic
1. Switch language to Arabic (top right)
2. Print a card
3. **Verify:**
   - RTL layout
   - Arabic text displays
   - QR code still in correct position

---

## Step 5: Verify Database Logs

```sql
-- Check print logs were created
SELECT 
  cpl.id,
  s.full_name_en,
  cpl.print_type,
  cpl.language,
  cpl.printed_at
FROM card_print_log cpl
JOIN students s ON s.id = cpl.student_id
ORDER BY cpl.printed_at DESC
LIMIT 10;

-- Check students were updated
SELECT 
  id,
  full_name_en,
  card_printed_at,
  card_printed_by
FROM students
WHERE card_printed_at IS NOT NULL
ORDER BY card_printed_at DESC
LIMIT 5;
```

---

## Troubleshooting

### Migration Fails
**Error:** `column "card_token" already exists`  
**Fix:** Migration already ran, skip to Step 2

**Error:** `permission denied`  
**Fix:** Use service role key or run as postgres user

### Types Not Updating
**Error:** TypeScript errors after regeneration  
**Fix:** 
```bash
# Clear cache
rm -rf .next
npm run build
```

### Cards Not Showing
**Error:** "No card token"  
**Fix:** Tokens should auto-generate. If not:
```sql
-- Manually trigger token generation
UPDATE students 
SET updated_at = NOW() 
WHERE card_token IS NULL;
```

### Print Not Logging
**Error:** No entries in card_print_log  
**Fix:** Check browser console for API errors. Verify user has student_affairs role.

### QR Code Not Scanning
**Error:** Scanner doesn't recognize QR  
**Fix:** QR encodes `card_token` field. Update scanner to accept `CARD-*` format tokens.

---

## Success Criteria

✅ Migration ran without errors  
✅ Types regenerated successfully  
✅ Build completes with no errors  
✅ Student Affairs can access print pages  
✅ Cards display with correct layout  
✅ QR code in left 15% area  
✅ "Made by DABT" under student name  
✅ Print logs saved to database  
✅ Arabic cards work correctly  

---

## Next Steps

After successful setup:

1. **Update Scanner:** Modify scanner to accept `CARD-*` tokens
2. **Train Staff:** Show Student Affairs how to print cards
3. **Print All Cards:** Use "Print All" to generate cards for entire school
4. **Monitor Logs:** Check `card_print_log` table for audit trail

---

## Support

**Issues?** Check `CARD_PRINTING_IMPLEMENTATION.md` for detailed documentation.

**Questions?** Review the testing checklist in implementation doc.

---

**Setup Time:** ~5 minutes  
**Status:** Ready for production use
