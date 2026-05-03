# Multi-Role System

Users can have multiple roles (e.g., teacher + student_affairs) and switch between them dynamically.

---

## Overview

Some users need access to multiple roles:
- Teacher who also handles student affairs
- Principal who sometimes acts as teacher
- Admin with multiple responsibilities

Instead of creating separate accounts, users can switch roles on-demand.

---

## Database Schema

### New Columns

**users table:**
- `roles` (user_role[]) - Array of all assigned roles
- `active_role` (user_role) - Currently selected role

### Migration

Run: `migrations/add_multi_role_support.sql`

**What it does:**
1. Adds `roles` and `active_role` columns
2. Migrates existing `role` → `roles` array
3. Adds constraint: `active_role` must be in `roles`
4. Creates `switch_user_role()` function
5. Updates RLS policies

---

## API

### Switch Role Endpoint

**POST** `/api/auth/switch-role`

**Body:**
```json
{
  "newRole": "student_affairs"
}
```

**Response:**
```json
{
  "success": true,
  "activeRole": "student_affairs",
  "roles": ["teacher", "student_affairs"]
}
```

**Errors:**
- 401 - Unauthorized
- 403 - Role not available for user
- 500 - Server error

---

## Frontend Components

### RoleSwitcher

**Location:** `src/components/layout/role-switcher.tsx`

**Props:**
```typescript
interface RoleSwitcherProps {
  activeRole: string;
  availableRoles: string[];
  onRoleSwitch: (newRole: string) => Promise<boolean>;
  className?: string;
}
```

**Features:**
- Dropdown with all available roles
- Shows current active role
- Loading state during switch
- Auto-reload after successful switch
- Only visible if user has 2+ roles

**Usage:**
```tsx
<RoleSwitcher
  activeRole={user.activeRole}
  availableRoles={user.roles}
  onRoleSwitch={switchRole}
/>
```

### Integration

**Mobile Nav:** `src/components/layout/mobile-nav.tsx`
- Shows above user profile card
- Only visible if user has multiple roles

**Desktop:** Add to topbar or user menu (TODO)

---

## Auth Flow

### parseUser Updates

**Location:** `src/lib/auth/parser.ts`

**Changes:**
1. Queries `roles` and `active_role` from DB
2. Falls back to single `role` if not set
3. Returns `AuthUser` with:
   - `role` - Active role (backward compatible)
   - `roles` - All available roles
   - `activeRole` - Currently selected role

### useSupabaseAuth Hook

**Location:** `src/hooks/use-supabase-auth.ts`

**New method:**
```typescript
const { switchRole } = useSupabaseAuth();

// Switch role
const success = await switchRole('student_affairs');
if (success) {
  // Page reloads automatically
}
```

---

## Usage

### 1. Assign Multiple Roles

**SQL:**
```sql
UPDATE users
SET 
  roles = ARRAY['teacher', 'student_affairs']::user_role[],
  active_role = 'teacher'
WHERE email = 'user@school.om';
```

**Or use function:**
```sql
-- This only switches, doesn't add roles
SELECT switch_user_role(
  'user-uuid',
  'student_affairs'
);
```

### 2. User Switches Role

1. User opens mobile nav
2. Sees role switcher dropdown
3. Clicks desired role
4. API validates role is in `roles` array
5. Updates `active_role` in DB
6. Page reloads with new role

### 3. Navigation Updates

Navigation menu automatically updates based on `active_role`:
- Teacher role → Teacher nav items
- Student Affairs role → Student Affairs nav items

---

## Security

### RLS Policies

Policies use `active_role` instead of `role`:

**Before:**
```sql
WHERE users.role = 'teacher'
```

**After:**
```sql
WHERE users.active_role = 'teacher'
```

### Constraints

- `active_role` MUST be in `roles` array (DB constraint)
- Users can't switch to roles they don't have
- `switch_user_role()` validates before updating

### Role Escalation Prevention

Users can't modify their own `roles` array via UPDATE:

```sql
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    roles = (SELECT roles FROM users WHERE id = auth.uid())
  );
```

Only admins can assign new roles (separate admin function needed).

---

## Testing

### Create Test User

Run: `migrations/add_multi_role_test_user.sql`

**Steps:**
1. Update email in migration
2. Run migration
3. Login as that user
4. See role switcher in mobile nav
5. Switch between roles

### Manual Test

```sql
-- 1. Give user multiple roles
UPDATE users
SET 
  roles = ARRAY['teacher', 'student_affairs']::user_role[],
  active_role = 'teacher'
WHERE email = 'test@school.om';

-- 2. Verify
SELECT email, roles, active_role FROM users WHERE email = 'test@school.om';

-- 3. Switch role via function
SELECT switch_user_role(
  (SELECT id FROM users WHERE email = 'test@school.om'),
  'student_affairs'
);

-- 4. Verify switch
SELECT email, roles, active_role FROM users WHERE email = 'test@school.om';
```

---

## Backward Compatibility

### Single Role Users

Users with only one role:
- `roles = ['teacher']`
- `active_role = 'teacher'`
- Role switcher hidden (only 1 role)
- Everything works as before

### Legacy Code

Code using `user.role` still works:
```typescript
// Old code - still works
if (user.role === 'teacher') { ... }

// New code - more explicit
if (user.activeRole === 'teacher') { ... }
```

---

## Future Enhancements

### Desktop Integration

Add role switcher to:
- Topbar user menu
- Settings page
- Profile dropdown

### Role Permissions

Fine-grained permissions per role:
```typescript
{
  teacher: ['view_students', 'take_attendance'],
  student_affairs: ['print_qr', 'view_students']
}
```

### Role History

Track role switches:
```sql
CREATE TABLE role_switch_log (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  from_role user_role,
  to_role user_role,
  switched_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Admin UI

Admin panel to:
- Assign multiple roles to users
- View users with multiple roles
- Audit role switches

---

## Troubleshooting

### Role Switcher Not Showing

**Check:**
1. User has `roles` array with 2+ items
2. `RoleSwitcher` component imported
3. `switchRole` function available from hook

**Debug:**
```typescript
console.log('User roles:', user?.roles);
console.log('Active role:', user?.activeRole);
console.log('Switch function:', typeof switchRole);
```

### Switch Fails

**Check:**
1. New role is in `roles` array
2. API endpoint accessible
3. User authenticated
4. DB constraint not violated

**Debug:**
```sql
-- Check user roles
SELECT id, email, roles, active_role 
FROM users 
WHERE id = 'user-uuid';

-- Try manual switch
SELECT switch_user_role('user-uuid', 'new-role');
```

### Navigation Not Updating

**Cause:** Page needs reload after role switch

**Solution:** Already implemented - page reloads automatically

---

## Status

**Implemented:**
- ✅ Database schema
- ✅ Migration
- ✅ API endpoint
- ✅ Auth parser updates
- ✅ RoleSwitcher component
- ✅ Mobile nav integration
- ✅ Test migration

**TODO:**
- ⏳ Desktop integration
- ⏳ Admin UI for role assignment
- ⏳ Role switch audit log
- ⏳ Update all RLS policies to use `active_role`

---

**Last Updated:** 2026-05-03
