# Security Fix Visual Guide

## Before vs After

### 🔴 BEFORE (Insecure)

```
┌─────────────────────────────────────────────────────────────┐
│                    Supabase Database                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Function: current_profile_id()                             │
│  ├─ Security: DEFINER (runs as superuser) ⚠️                │
│  ├─ Callable by: anon ❌                                     │
│  └─ Callable by: authenticated ❌                            │
│                                                              │
│  Function: current_school_id()                              │
│  ├─ Security: DEFINER (runs as superuser) ⚠️                │
│  ├─ Callable by: anon ❌                                     │
│  └─ Callable by: authenticated ❌                            │
│                                                              │
│  Function: profile_in_school()                              │
│  ├─ Security: DEFINER (runs as superuser) ⚠️                │
│  ├─ Callable by: anon ❌                                     │
│  └─ Callable by: authenticated ❌                            │
│                                                              │
│  Password Protection: DISABLED ❌                            │
│                                                              │
└─────────────────────────────────────────────────────────────┘

Risk Level: HIGH 🔴
- Anonymous users can call privileged functions
- Functions run with superuser permissions
- Weak passwords accepted
```

### ✅ AFTER (Secure)

```
┌─────────────────────────────────────────────────────────────┐
│                    Supabase Database                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Function: current_profile_id()                             │
│  ├─ Security: INVOKER (runs as caller) ✅                    │
│  ├─ Callable by: anon ✅ (safe - returns NULL)               │
│  └─ Callable by: authenticated ✅                            │
│                                                              │
│  Function: current_school_id()                              │
│  ├─ Security: INVOKER (runs as caller) ✅                    │
│  ├─ Callable by: anon ✅ (safe - returns NULL)               │
│  └─ Callable by: authenticated ✅                            │
│                                                              │
│  Function: profile_in_school()                              │
│  ├─ Security: DEFINER (needed for internal calls) ⚠️        │
│  ├─ Callable by: anon ❌ BLOCKED ✅                          │
│  └─ Callable by: authenticated ✅                            │
│                                                              │
│  Password Protection: ENABLED ✅                             │
│  └─ Checks against HaveIBeenPwned database                  │
│                                                              │
└─────────────────────────────────────────────────────────────┘

Risk Level: LOW 🟢
- Anonymous users blocked from privileged functions
- Functions run with caller's permissions (safer)
- Weak passwords rejected
```

## Function Call Flow

### SECURITY DEFINER (Before)

```
┌──────────┐
│ Anon     │
│ User     │
└────┬─────┘
     │ Call current_profile_id()
     ▼
┌─────────────────────────────────┐
│ Function runs as SUPERUSER      │ ⚠️ DANGEROUS
│ Has access to ALL data          │
│ Bypasses RLS policies           │
└─────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────┐
│ Returns profile_id              │
└─────────────────────────────────┘
```

### SECURITY INVOKER (After)

```
┌──────────┐
│ Anon     │
│ User     │
└────┬─────┘
     │ Call current_profile_id()
     ▼
┌─────────────────────────────────┐
│ Function runs as ANON           │ ✅ SAFE
│ Has limited permissions         │
│ RLS policies apply              │
└─────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────┐
│ Returns NULL (no auth.uid())    │
└─────────────────────────────────┘
```

## Permission Matrix

### Before Fix

| Function              | Anon | Authenticated | Security Type |
|-----------------------|------|---------------|---------------|
| current_profile_id()  | ✅   | ✅            | DEFINER ⚠️    |
| current_school_id()   | ✅   | ✅            | DEFINER ⚠️    |
| profile_in_school()   | ✅   | ✅            | DEFINER ⚠️    |

**Risk**: All functions run with superuser privileges

### After Fix

| Function              | Anon | Authenticated | Security Type |
|-----------------------|------|---------------|---------------|
| current_profile_id()  | ✅*  | ✅            | INVOKER ✅    |
| current_school_id()   | ✅*  | ✅            | INVOKER ✅    |
| profile_in_school()   | ❌   | ✅            | DEFINER ⚠️    |

**\*Safe**: Returns NULL for anon users (no auth.uid())

**Risk**: Minimal - only authenticated users can call privileged functions

## Password Protection Flow

### Before (Disabled)

```
User Signs Up
     │
     ▼
┌─────────────────────────────────┐
│ Password: "password123"         │
└─────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────┐
│ ✅ Accepted                      │ ⚠️ WEAK PASSWORD
└─────────────────────────────────┘
     │
     ▼
Account Created
```

### After (Enabled)

```
User Signs Up
     │
     ▼
┌─────────────────────────────────┐
│ Password: "password123"         │
└─────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────┐
│ Check HaveIBeenPwned            │
│ Hash: 7c4a8d09ca3762af...       │
└─────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────┐
│ ❌ REJECTED                      │ ✅ SECURE
│ "Password found in breach"      │
└─────────────────────────────────┘
     │
     ▼
User must choose different password
```

## Attack Surface Reduction

### Before

```
Public API Endpoints:
├─ /rest/v1/rpc/current_profile_id    ⚠️ Anon can call
├─ /rest/v1/rpc/current_school_id     ⚠️ Anon can call
└─ /rest/v1/rpc/profile_in_school     ⚠️ Anon can call

Attack Surface: 3 endpoints × DEFINER = HIGH RISK
```

### After

```
Public API Endpoints:
├─ /rest/v1/rpc/current_profile_id    ✅ Safe (INVOKER)
├─ /rest/v1/rpc/current_school_id     ✅ Safe (INVOKER)
└─ /rest/v1/rpc/profile_in_school     ✅ Blocked for anon

Attack Surface: 0 privileged endpoints = LOW RISK
```

## Security Principles Applied

### 1. Principle of Least Privilege

```
Before: Functions run as SUPERUSER
After:  Functions run as CALLER (or blocked)
```

### 2. Defense in Depth

```
Layer 1: SECURITY INVOKER (safer execution)
Layer 2: Permission revocation (block anon)
Layer 3: RLS policies (data access control)
Layer 4: Password protection (prevent weak passwords)
```

### 3. Fail Secure

```
Before: If function has bug → superuser access leaked
After:  If function has bug → only caller's access leaked
```

## Migration Path

```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Run SQL Migration                                   │
│ ├─ Recreate current_profile_id() as SECURITY INVOKER        │
│ ├─ Recreate current_school_id() as SECURITY INVOKER         │
│ └─ Revoke anon access to profile_in_school()                │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Enable Password Protection                          │
│ └─ Toggle in Supabase Dashboard                             │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Verify                                              │
│ ├─ Run database linter                                      │
│ ├─ Test application                                         │
│ └─ Check logs                                               │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
                    ✅ SECURE!
```

## Key Takeaways

1. **SECURITY INVOKER is safer** - Functions run with caller's permissions
2. **Block unnecessary access** - Anon users don't need privileged functions
3. **Password protection is free** - No performance cost, high security value
4. **No breaking changes** - Existing functionality preserved
5. **Defense in depth** - Multiple security layers

## Quick Reference

| Metric                    | Before | After |
|---------------------------|--------|-------|
| Linter Warnings           | 7      | 0     |
| DEFINER Functions         | 3      | 1     |
| Anon-Callable DEFINER     | 3      | 0     |
| Password Protection       | ❌     | ✅    |
| Risk Level                | HIGH   | LOW   |

---

**Ready to apply the fix?** See `SECURITY_FIX_CHECKLIST.md`
