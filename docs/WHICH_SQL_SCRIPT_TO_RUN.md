# Which SQL Script Should I Run?

## Step 1: Run Pre-Migration Check

1. Open Supabase Dashboard → SQL Editor
2. Copy contents of `scripts/sql/00-PRE-MIGRATION-CHECK.sql`
3. Paste and run
4. Read the output

## Step 2: Choose Based on Output

### If Output Says: "STATUS: READY FOR RLS FIX"
✅ Your database uses UUID for school_id

**Run this script:**
```
scripts/sql/07-rls-policies-FIXED-V2.sql
```

**Also update TypeScript:**
- Keep `schoolId: string` (already done)
- Types are correct

---

### If Output Says: "STATUS: MIGRATION NEEDED"
⚠️ Your database uses INTEGER for school_id

**Option A: Run INTEGER Version (Quick Fix)**
```
scripts/sql/07-rls-policies-FIXED-V2-INTEGER.sql
```

**Then update TypeScript back to INTEGER:**
```typescript
// In src/lib/types/user.ts
schoolId: number | null  // Change back from string to number

// In src/hooks/use-supabase-auth.ts
schoolId: number  // Change back from string to number

// In all API service files
// Change all school_id parameters from string to number
```

**Option B: Migrate Database to UUID (Recommended but Complex)**

This requires:
1. Backup your database
2. Create migration script to convert INTEGER → UUID
3. Update all foreign keys
4. Migrate existing data
5. Test thoroughly

⚠️ **This is a breaking change and requires careful planning**

---

## Quick Decision Tree

```
Do you have existing data in production?
│
├─ NO (New/Empty Database)
│  └─ Use UUID version (07-rls-policies-FIXED-V2.sql)
│     └─ Keep TypeScript as string
│
└─ YES (Has Data)
   │
   └─ What type is school_id currently?
      │
      ├─ INTEGER
      │  └─ Use INTEGER version (07-rls-policies-FIXED-V2-INTEGER.sql)
      │     └─ Change TypeScript back to number
      │
      └─ UUID
         └─ Use UUID version (07-rls-policies-FIXED-V2.sql)
            └─ Keep TypeScript as string
```

## Recommendation

### For New Projects
- ✅ Use UUID (better for distributed systems)
- ✅ Run `07-rls-policies-FIXED-V2.sql`
- ✅ Keep TypeScript types as `string`

### For Existing Projects with Data
- ✅ Use INTEGER (avoid migration complexity)
- ✅ Run `07-rls-policies-FIXED-V2-INTEGER.sql`
- ✅ Change TypeScript types back to `number`

## After Running SQL Script

### Clear Next.js Cache (PowerShell)
```powershell
Remove-Item -Recurse -Force .next
```

### Restart Dev Server
```powershell
npm run dev
```

### Test Application
1. Login as different roles
2. Check dashboard loads
3. Verify no errors in console
4. Test all tabs (Live View, Teachers, Students)

## Troubleshooting

### If you get "operator does not exist: uuid = integer"
- You ran the UUID version but database has INTEGER
- Solution: Run the INTEGER version instead

### If you get "invalid input syntax for type uuid"
- You ran the INTEGER version but database has UUID
- Solution: Run the UUID version instead

### If you get enum errors
- Both scripts fix enum issues
- Make sure you're using the latest version

## Files to Check After Running Script

### If Using UUID Version
- ✅ `src/lib/types/user.ts` - `schoolId: string | null`
- ✅ `src/hooks/use-supabase-auth.ts` - `schoolId: string`
- ✅ All API services - parameters as `string`

### If Using INTEGER Version
- ⚠️ `src/lib/types/user.ts` - Change to `schoolId: number | null`
- ⚠️ `src/hooks/use-supabase-auth.ts` - Change to `schoolId: number`
- ⚠️ All API services - Change parameters to `number`

## Need Help?

1. Run the pre-migration check first
2. Read the output carefully
3. Choose the appropriate script
4. Follow the post-installation steps
5. Test thoroughly before deploying
