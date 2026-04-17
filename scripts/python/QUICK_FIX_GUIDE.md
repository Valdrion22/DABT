# Quick TypeScript Fix Guide

## Common Errors & Solutions

### Error: "Property 'X' does not exist on type 'never'"

**Cause:** TypeScript can't infer the type from Supabase queries

**Fix:**
```typescript
// ❌ Before
const { data } = await supabase.from('users').select('*');
data.map(u => u.id) // Error!

// ✅ After
const { data } = await supabase.from('users').select('*');
(data as any[] || []).map((u: any) => u.id)
```

### Error: "Expected 2 arguments, but got 1"

**Cause:** The `t()` function signature changed

**Fix:**
```typescript
// ❌ Before
t('common.loading')

// ✅ After - Option 1: Use key twice
t('common.loading', 'common.loading')

// ✅ After - Option 2: Direct translation
t('تحميل', 'Loading')
```

### Error: "Property 'style' does not exist on type 'Props'"

**Cause:** Component interface missing props

**Fix:**
```typescript
// ❌ Before
interface MyProps {
  className?: string;
}

// ✅ After
interface MyProps {
  className?: string;
  style?: React.CSSProperties;
}
```

### Error: "Argument of type 'X' is not assignable to parameter of type 'never'" (Supabase)

**Cause:** Supabase type inference failing for update/insert operations

**Fix:**
```typescript
// ❌ Before - Update
const supabase = createClient();
await supabase.from('table').update({ field: value })

// ✅ After - Update
const supabase = createClient();
await (supabase as any).from('table').update({ field: value })

// ❌ Before - Insert
await supabase.from('table').insert({ data })

// ✅ After - Insert
await supabase.from('table').insert({ data } as any)
```

## Auto-Fix Command

```bash
# Fix everything
python scripts/python/fix_typescript_issues.py --fix

# Fix one file
python scripts/python/fix_typescript_issues.py --fix --file src/path/to/file.tsx
```

## Manual Fix Checklist

- [ ] Add type annotations to Supabase queries
- [ ] Add `as any` to array operations on Supabase data
- [ ] Update `t()` calls to include both arguments
- [ ] Add missing props to component interfaces
- [ ] Add `as any` to Supabase insert operations

## Prevention Tips

1. **Use proper types from the start**
   ```typescript
   interface User {
     id: number;
     name: string;
   }
   const { data } = await supabase.from('users').select('*');
   const users = data as User[];
   ```

2. **Define complete component interfaces**
   ```typescript
   interface Props {
     // List ALL props the component uses
     className?: string;
     style?: React.CSSProperties;
     onClick?: () => void;
   }
   ```

3. **Use translation helper consistently**
   ```typescript
   // Always provide both languages
   const message = t('رسالة', 'Message');
   ```

## Need Help?

- Check `scripts/python/README_TYPESCRIPT_FIXER.md` for detailed docs
- See `docs/TYPESCRIPT_FIXES_APPLIED.md` for examples
- Run the auto-fixer script for automated fixes
