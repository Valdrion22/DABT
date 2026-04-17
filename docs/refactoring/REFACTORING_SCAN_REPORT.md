# 🔍 DABT v2 Refactoring Scan Report

**Generated:** 2026-04-16 13:41:06
**Files Scanned:** 345
**Issues Found:** 75

---

## 📊 Production Readiness Score

### ❌ Score: **0/100**

❌ **NOT READY - Critical issues must be fixed**

## 📈 Issue Statistics

- 🔴 **CRITICAL:** 42
- 🟠 **HIGH:** 32
- 🟡 **MEDIUM:** 1
- 🟢 **LOW:** 0

### Issues by Category

- **client_queries:** 1
- **hardcoded:** 29
- **mock_data:** 2
- **env_issues:** 1
- **missing_rls:** 42

### Top 10 Files with Most Issues

- `src\lib\data-provider\index.ts` — 21 issues
- `scripts\setup-supabase-users.js` — 16 issues
- `scripts\create-auth-users.js` — 11 issues
- `src\lib\services\settings.service.ts` — 4 issues
- `src\lib\queries\attendance.ts` — 3 issues
- `src\lib\queries\behavior.ts` — 3 issues
- `src\lib\actions\attendance.ts` — 2 issues
- `src\lib\actions\exits.ts` — 2 issues
- `src\lib\auth\supabase-auth.ts` — 2 issues
- `src\lib\queries\exits.ts` — 2 issues

## 🔴 CRITICAL Issues (Must Fix)

### src\lib\actions\attendance.ts:69

**Problem:** Query on table "scan_events" missing school_id filter
**Fix:** Add .eq("school_id", schoolId) after .from("scan_events")
```typescript
.from('scan_events')
```

### src\lib\actions\attendance.ts:145

**Problem:** Query on table "scan_events" missing school_id filter
**Fix:** Add .eq("school_id", schoolId) after .from("scan_events")
```typescript
.from('scan_events')
```

### src\lib\actions\behavior.ts:186

**Problem:** Query on table "behavior_incidents" missing school_id filter
**Fix:** Add .eq("school_id", schoolId) after .from("behavior_incidents")
```typescript
.from('behavior_incidents')
```

### src\lib\actions\exits.ts:57

**Problem:** Query on table "exit_requests" missing school_id filter
**Fix:** Add .eq("school_id", schoolId) after .from("exit_requests")
```typescript
.from('exit_requests')
```

### src\lib\actions\exits.ts:126

**Problem:** Query on table "exit_requests" missing school_id filter
**Fix:** Add .eq("school_id", schoolId) after .from("exit_requests")
```typescript
.from('exit_requests')
```

### src\lib\actions\students.ts:131

**Problem:** Query on table "students" missing school_id filter
**Fix:** Add .eq("school_id", schoolId) after .from("students")
```typescript
.from('students')
```

### src\lib\data-provider\index.ts:39

**Problem:** Missing RLS filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
const { data, error } = await supabase.from('students').select('*').eq('id', id).single();
```

### src\lib\data-provider\index.ts:47

**Problem:** Missing RLS filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
const { data, error } = await supabase.from('students').select('*').eq('person_id', personId).single();
```

### src\lib\data-provider\index.ts:66

**Problem:** Missing RLS filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
const { data, error } = await supabase.from('teachers').select('*').eq('id', id).single();
```

### src\lib\data-provider\index.ts:74

**Problem:** Missing RLS filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
let query = supabase.from('scan_events').select('*').eq('person_id', personId).order('timestamp', { ascending: false });
```

### src\lib\data-provider\index.ts:83

**Problem:** Missing RLS filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
const { data: result, error } = await supabase.from('scan_events').insert(data as any).select().single();
```

### src\lib\data-provider\index.ts:90

**Problem:** Missing RLS filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
const { data, error } = await supabase.from('scan_events').insert(events as any).select();
```

### src\lib\data-provider\index.ts:97

**Problem:** Missing RLS filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
let query = supabase.from('exit_requests').select('*').eq('school_id', schoolId).order('request_time', { ascending: false });
```

### src\lib\data-provider\index.ts:106

**Problem:** Missing RLS filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
const { data: result, error } = await supabase.from('exit_requests').insert(data as any).select().single();
```

### src\lib\data-provider\index.ts:113

**Problem:** Missing RLS filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
const { data, error } = await supabase.from('exit_requests').update(updates as any).eq('id', id).select().single();
```

### src\lib\data-provider\index.ts:137

**Problem:** Missing RLS filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
const { data: result, error } = await supabase.from('behavior_incidents').insert(data as any).select().single();
```

### src\lib\data-provider\index.ts:156

**Problem:** Missing RLS filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
const { data, error } = await supabase.from('schools').select('*').eq('id', id).single();
```

### src\lib\data-provider\index.ts:39

**Problem:** No school_id filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
const { data, error } = await supabase.from('students').select('*').eq('id', id).single();
```

### src\lib\data-provider\index.ts:47

**Problem:** No school_id filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
const { data, error } = await supabase.from('students').select('*').eq('person_id', personId).single();
```

### src\lib\data-provider\index.ts:66

**Problem:** No school_id filter
**Fix:** Add .eq("school_id", await getUserSchoolId())
```typescript
const { data, error } = await supabase.from('teachers').select('*').eq('id', id).single();
```

## 🟠 HIGH Priority Issues

- `src\components\principal\tabs\system-tab.tsx:1` — Client component performing Supabase queries
- `src\app\dashboard\behavior\wizard\page.tsx:50` — Hardcoded school_id = 1
- `scripts\create-auth-users.js:58` — Hardcoded school_id = 1
- `scripts\create-auth-users.js:67` — Hardcoded school_id = 1
- `scripts\create-auth-users.js:76` — Hardcoded school_id = 1
- `scripts\create-auth-users.js:85` — Hardcoded school_id = 1
- `scripts\create-auth-users.js:94` — Hardcoded school_id = 1
- `scripts\create-auth-users.js:103` — Hardcoded school_id = 1
- `scripts\create-auth-users.js:112` — Hardcoded school_id = 1
- `scripts\create-auth-users.js:121` — Hardcoded school_id = 1
- `scripts\create-auth-users.js:130` — Hardcoded school_id = 1
- `scripts\create-auth-users.js:139` — Hardcoded school_id = 1
- `scripts\create-auth-users.js:224` — Mock feature flag
- `scripts\setup-supabase-users.js:37` — Hardcoded school_id = 1
- `scripts\setup-supabase-users.js:52` — Hardcoded school_id = 1
- ... and 17 more


## 🎯 Recommended Action Plan

### Phase 1: Fix Critical Issues (MUST DO)
1. Add RLS filters to all queries
2. Remove hardcoded school_id values
3. Verify all queries use `getUserSchoolId()`

### Phase 2: Fix High Priority Issues
1. Remove all mock data references
2. Move client-side queries to server
3. Update environment variables

### Phase 3: Polish
1. Fix medium priority issues
2. Run final verification
3. Deploy to production
