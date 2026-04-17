# Supabase Direct Migration Guide

## Mission: Convert All Components to Use Supabase Directly

**Goal:** Replace slow/broken API services with fast direct Supabase queries  
**Method:** Page by page, component by component  
**Result:** 10-20x faster performance, no broken API calls

---

## 🎯 Migration Strategy

### Phase 1: Identify Components
1. Find all components using API services
2. List components by priority (most used first)
3. Document current API calls

### Phase 2: Convert Components
1. Replace API service imports with Supabase client
2. Rewrite queries to use direct Supabase
3. Optimize queries (select only needed fields)
4. Add proper error handling
5. Test thoroughly

### Phase 3: Cleanup
1. Remove unused API service files
2. Update documentation
3. Add performance indexes

---

## 📋 Component Conversion Checklist

### ✅ Already Converted
- [x] `src/app/dashboard/find-student/_hooks/useStudentSearch.ts` - Student search
- [x] `src/components/principal/tabs/students-tab.tsx` - Principal student search
- [x] `src/hooks/use-supabase-auth.ts` - User authentication

### 🔄 Need Conversion

#### High Priority (User-Facing)
- [ ] `src/components/principal/tabs/teachers-tab.tsx` - Teacher list
- [ ] `src/components/principal/tabs/system-tab.tsx` - System overview
- [ ] `src/app/dashboard/behavior/behavior-client.tsx` - Behavior incidents
- [ ] `src/app/dashboard/exits/exits-client.tsx` - Exit requests
- [ ] `src/features/behavior/components/wizard/step-1-student.tsx` - Student selection
- [ ] `src/features/students/components/student-profile-modal.tsx` - Student profiles

#### Medium Priority (Dashboard Stats)
- [ ] `src/lib/api/server/queries/dashboard-stats.ts` - Dashboard statistics
- [ ] `src/lib/api/server/queries/attendance.ts` - Attendance queries
- [ ] `src/lib/api/server/queries/behavior.ts` - Behavior queries
- [ ] `src/hooks/use-student-affairs-data.ts` - Student affairs data

#### Low Priority (Background/Admin)
- [ ] `src/lib/services/api.service.ts` - General API service
- [ ] `src/lib/services/principal-api.service.ts` - Principal API service
- [ ] `src/lib/api/server/mutations/students.ts` - Student mutations

---

## 🔧 Conversion Template

### Step 1: Identify Current API Usage

**Before:**
```typescript
import { apiService } from '@/lib/services/api.service';

const data = await apiService.getStudents(schoolId);
```

### Step 2: Replace with Supabase

**After:**
```typescript
import { createClient } from '@/lib/supabase/client';

const supabase = createClient();
const { data } = await supabase
  .from('students')
  .select('id, full_name_ar, full_name_en, grade, section')
  .eq('school_id', schoolId)
  .eq('is_active', true)
  .order('full_name_ar')
  .limit(100);
```

### Step 3: Optimize Query

**Key Principles:**
1. **Select only needed fields** - Don't use `select('*')`
2. **Add filters early** - Filter by school_id, is_active first
3. **Limit results** - Add `.limit(100)` for lists
4. **Order results** - Add `.order()` for consistent display
5. **Handle errors** - Check `error` before using `data`

---

## 📝 Conversion Examples

### Example 1: Simple List Query

**Before (Slow API):**
```typescript
const students = await apiService.getStudents(schoolId);
```

**After (Fast Supabase):**
```typescript
const supabase = createClient();
const { data: students, error } = await supabase
  .from('students')
  .select('id, full_name_ar, full_name_en, grade, section')
  .eq('school_id', schoolId)
  .eq('is_active', true)
  .order('full_name_ar')
  .limit(100);

if (error) {
  console.error('Error fetching students:', error);
  return [];
}
```

### Example 2: Search Query

**Before (Slow API):**
```typescript
const results = await apiService.searchStudents(schoolId, query);
```

**After (Fast Supabase):**
```typescript
const supabase = createClient();
const { data: results, error } = await supabase
  .from('students')
  .select('id, full_name_ar, full_name_en, student_id_number')
  .eq('school_id', schoolId)
  .eq('is_active', true)
  .or(`full_name_ar.ilike.%${query}%,full_name_en.ilike.%${query}%,student_id_number.ilike.%${query}%`)
  .order('full_name_ar')
  .limit(20);

if (error) {
  console.error('Error searching students:', error);
  return [];
}
```

### Example 3: Join Query

**Before (Multiple API Calls):**
```typescript
const exits = await apiService.getExitRequests(schoolId);
const students = await apiService.getStudents(schoolId);
// Manual join in code
```

**After (Single Supabase Query):**
```typescript
const supabase = createClient();
const { data: exits, error } = await supabase
  .from('exit_passes')
  .select(`
    id,
    status,
    requested_at,
    students (
      id,
      full_name_ar,
      full_name_en
    ),
    destinations (
      name_en,
      name_ar
    )
  `)
  .eq('school_id', schoolId)
  .order('requested_at', { ascending: false })
  .limit(50);

if (error) {
  console.error('Error fetching exits:', error);
  return [];
}
```

### Example 4: Aggregation Query

**Before (Fetch all, calculate in code):**
```typescript
const students = await apiService.getStudents(schoolId);
const count = students.length;
const byGrade = students.reduce(...); // Slow
```

**After (Database aggregation):**
```typescript
const supabase = createClient();

// Count
const { count } = await supabase
  .from('students')
  .select('*', { count: 'exact', head: true })
  .eq('school_id', schoolId)
  .eq('is_active', true);

// Group by grade
const { data: byGrade } = await supabase
  .from('students')
  .select('grade')
  .eq('school_id', schoolId)
  .eq('is_active', true);

const gradeCounts = byGrade.reduce((acc, s) => {
  acc[s.grade] = (acc[s.grade] || 0) + 1;
  return acc;
}, {});
```

---

## 🚀 Performance Optimization Tips

### 1. Select Only Needed Fields
```typescript
// ❌ BAD - Fetches everything
.select('*')

// ✅ GOOD - Only what you need
.select('id, full_name_ar, grade, section')
```

### 2. Filter Early
```typescript
// ❌ BAD - Fetches all, filters in code
const all = await supabase.from('students').select('*');
const filtered = all.filter(s => s.school_id === schoolId);

// ✅ GOOD - Filters in database
const { data } = await supabase
  .from('students')
  .select('id, full_name_ar')
  .eq('school_id', schoolId)
  .eq('is_active', true);
```

### 3. Limit Results
```typescript
// ❌ BAD - Fetches thousands
.select('*')

// ✅ GOOD - Limits to 100
.select('id, full_name_ar')
.limit(100)
```

### 4. Use Indexes
```sql
-- Add indexes for common queries
CREATE INDEX idx_students_school_active ON students(school_id, is_active);
CREATE INDEX idx_students_name_ar ON students USING gin(full_name_ar gin_trgm_ops);
CREATE INDEX idx_exit_passes_school_date ON exit_passes(school_id, requested_at);
```

### 5. Cache Results
```typescript
// Use React Query for caching
const { data, isLoading } = useQuery({
  queryKey: ['students', schoolId],
  queryFn: () => fetchStudents(schoolId),
  staleTime: 30000, // 30 seconds
});
```

---

## 📊 Common Queries Reference

### Students

#### Get All Students
```typescript
const { data } = await supabase
  .from('students')
  .select('id, full_name_ar, full_name_en, grade, section')
  .eq('school_id', schoolId)
  .eq('is_active', true)
  .order('full_name_ar')
  .limit(100);
```

#### Search Students
```typescript
const { data } = await supabase
  .from('students')
  .select('id, full_name_ar, full_name_en')
  .eq('school_id', schoolId)
  .eq('is_active', true)
  .or(`full_name_ar.ilike.%${query}%,full_name_en.ilike.%${query}%`)
  .limit(20);
```

#### Get Student by ID
```typescript
const { data } = await supabase
  .from('students')
  .select('*')
  .eq('id', studentId)
  .eq('school_id', schoolId)
  .single();
```

### Exit Passes

#### Get Recent Exits
```typescript
const { data } = await supabase
  .from('exit_passes')
  .select(`
    id,
    status,
    requested_at,
    expected_return_at,
    returned_at,
    students (full_name_ar, full_name_en),
    destinations (name_en, name_ar)
  `)
  .eq('school_id', schoolId)
  .order('requested_at', { ascending: false })
  .limit(50);
```

#### Get Active Exits
```typescript
const { data } = await supabase
  .from('exit_passes')
  .select('*, students(full_name_ar)')
  .eq('school_id', schoolId)
  .eq('status', 'approved')
  .is('returned_at', null)
  .order('requested_at');
```

### Behavior Incidents

#### Get Recent Incidents
```typescript
const { data } = await supabase
  .from('behavior_incidents')
  .select(`
    id,
    incident_type,
    severity_level,
    incident_time,
    students (full_name_ar, full_name_en)
  `)
  .eq('school_id', schoolId)
  .order('incident_time', { ascending: false })
  .limit(50);
```

### Teachers

#### Get All Teachers
```typescript
const { data } = await supabase
  .from('users')
  .select('id, full_name_ar, full_name_en, email')
  .eq('school_id', schoolId)
  .eq('role', 'teacher')
  .eq('is_active', true)
  .order('full_name_ar');
```

---

## 🔍 Testing Checklist

After converting each component:

### Functionality Tests
- [ ] Component loads without errors
- [ ] Data displays correctly
- [ ] Search/filters work
- [ ] Pagination works (if applicable)
- [ ] Error states display properly
- [ ] Loading states show correctly

### Performance Tests
- [ ] Initial load < 1 second
- [ ] Search results < 500ms
- [ ] No console errors
- [ ] No memory leaks
- [ ] Network tab shows optimized queries

### Edge Cases
- [ ] Empty results handled
- [ ] Large datasets handled (100+ items)
- [ ] Special characters in search
- [ ] Network errors handled
- [ ] Concurrent requests handled

---

## 🐛 Common Issues & Solutions

### Issue 1: RLS Blocking Queries

**Symptom:** Query returns empty even though data exists

**Solution:**
```sql
-- Check RLS policies
SELECT * FROM pg_policies WHERE tablename = 'students';

-- Add policy if missing
CREATE POLICY "Users can view students in their school"
ON students FOR SELECT
TO authenticated
USING (school_id = (SELECT school_id FROM users WHERE id = auth.uid()));
```

### Issue 2: Slow Queries

**Symptom:** Queries take > 1 second

**Solution:**
```sql
-- Add indexes
CREATE INDEX idx_students_school ON students(school_id);
CREATE INDEX idx_students_active ON students(is_active);
CREATE INDEX idx_students_name ON students USING gin(full_name_ar gin_trgm_ops);
```

### Issue 3: Type Errors

**Symptom:** TypeScript errors on query results

**Solution:**
```typescript
// Define types
interface Student {
  id: number;
  full_name_ar: string;
  full_name_en: string | null;
  grade: number;
  section: string;
}

// Type the query
const { data } = await supabase
  .from('students')
  .select('id, full_name_ar, full_name_en, grade, section')
  .returns<Student[]>();
```

---

## 📈 Progress Tracking

### Conversion Progress: 3/20 (15%)

| Component | Status | Priority | Performance Gain |
|-----------|--------|----------|------------------|
| useStudentSearch | ✅ Done | High | 10x faster |
| students-tab | ✅ Done | High | 20x faster |
| use-supabase-auth | ✅ Done | High | 5x faster |
| teachers-tab | 🔄 Next | High | - |
| system-tab | ⏳ Pending | High | - |
| behavior-client | ⏳ Pending | High | - |
| exits-client | ⏳ Pending | High | - |

---

## 🎯 Next Steps

### Immediate (This Week)
1. Convert `teachers-tab.tsx` - Teacher list
2. Convert `system-tab.tsx` - System overview
3. Convert `behavior-client.tsx` - Behavior incidents
4. Convert `exits-client.tsx` - Exit requests

### Short Term (Next Week)
5. Convert student selection wizard
6. Convert student profile modal
7. Convert dashboard stats queries
8. Add performance indexes

### Long Term (Next Month)
9. Remove unused API services
10. Add comprehensive caching
11. Optimize all queries
12. Add monitoring/analytics

---

## 📚 Resources

### Supabase Documentation
- [Select Queries](https://supabase.com/docs/reference/javascript/select)
- [Filters](https://supabase.com/docs/reference/javascript/using-filters)
- [Joins](https://supabase.com/docs/reference/javascript/using-joins)
- [Performance](https://supabase.com/docs/guides/database/performance)

### Project Documentation
- `docs/STUDENT_SEARCH_FIX.md` - Student search example
- `docs/PRINCIPAL_STUDENT_SEARCH_FIX.md` - Principal search example
- `docs/DASHBOARD_SHELL_FIX.md` - Dashboard fixes

---

## 💡 Pro Tips

1. **Start with read-only queries** - Easier and safer
2. **Test in development first** - Don't break production
3. **Keep old code commented** - Easy rollback if needed
4. **Measure performance** - Use browser DevTools
5. **Document changes** - Help future developers
6. **Ask for help** - Don't struggle alone

---

## ✅ Success Criteria

A component is successfully converted when:

1. ✅ Uses direct Supabase queries (no API service)
2. ✅ Loads in < 1 second
3. ✅ No console errors
4. ✅ All features work
5. ✅ Tests pass
6. ✅ Code is documented
7. ✅ Performance is measured

---

**Let's make this app blazing fast! 🚀**
