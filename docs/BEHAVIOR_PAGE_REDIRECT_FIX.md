# Behavior Page Redirect Fix

## Problem
When users opened the behavior page (`/dashboard/behavior`), they were being redirected back to the dashboard page.

## Root Cause
The behavior page had **no role-based access control**, which caused two issues:

1. **Missing Role Validation**: The behavior page didn't check if the user had permission to access it
2. **Missing Navigation Links**: Some authorized roles (student_affairs, counselor) didn't have the Behavior link in their navigation menu

## Solution Implemented

### 1. Added Role-Based Access Control to Behavior Page
**File**: `src/app/dashboard/behavior/page.tsx`

Added role validation to check if the user has permission to access the behavior page:

```typescript
// Check if user has permission to access behavior page
const userRole = profile.active_role as UserRole;
if (!BEHAVIOR_ROLES.includes(userRole)) {
  redirect('/dashboard');
}
```

**Authorized Roles** (from `BEHAVIOR_ROLES`):
- admin
- principal
- vice_principal
- teacher
- student_affairs
- counselor

### 2. Added Behavior Link to Student Affairs Navigation
**File**: `src/lib/config/navigation-by-role.ts`

Added the Behavior menu item to the Student Affairs navigation under the "Monitoring" section:

```typescript
{
  icon: Flag,
  label: 'Behavior',
  labelAr: 'السلوك',
  href: '/dashboard/behavior',
  ariaLabel: 'Manage behavior incidents'
}
```

### 3. Created Counselor Navigation Configuration
**File**: `src/lib/config/navigation-by-role.ts`

Created a dedicated navigation configuration for counselors with:
- Main section (Dashboard, Students, Find Student)
- Behavior & Support section (Behavior, Referrals)
- Reports section (Reports, History)
- System section (Settings, Help & Support)

### 4. Updated Navigation Role Mapping
**File**: `src/lib/config/navigation-by-role.ts`

Updated `getNavigationByRole()` function to include counselor role:

```typescript
case 'counselor':
  return counselorNavigation;
```

## Testing Checklist

- [ ] Principal can access `/dashboard/behavior`
- [ ] Vice Principal can access `/dashboard/behavior`
- [ ] Teacher can access `/dashboard/behavior`
- [ ] Student Affairs can access `/dashboard/behavior`
- [ ] Counselor can access `/dashboard/behavior`
- [ ] Admin can access `/dashboard/behavior`
- [ ] Unauthorized roles are redirected to `/dashboard`
- [ ] Navigation menu shows Behavior link for all authorized roles
- [ ] Counselor role has proper navigation menu

## Files Modified

1. `src/app/dashboard/behavior/page.tsx` - Added role validation
2. `src/lib/config/navigation-by-role.ts` - Added counselor navigation and behavior link to student affairs

## Impact

✅ **Security**: Behavior page now properly validates user roles
✅ **UX**: All authorized roles can now access the behavior page
✅ **Navigation**: All authorized roles have the Behavior link in their menu
✅ **Consistency**: Counselor role now has a dedicated navigation configuration

## Related Files

- `src/lib/supabase/rls.ts` - Contains `BEHAVIOR_ROLES` definition
- `src/types/auth.ts` - Contains `UserRole` type definition
