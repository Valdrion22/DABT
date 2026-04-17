# AI Prompt: Systematic Supabase Migration

## 🤖 Prompt for AI Assistant

Use this prompt to guide AI in converting components systematically:

---

## Main Prompt

```
I need you to convert React components from using slow/broken API services to fast direct Supabase queries.

CONTEXT:
- Project: School management system (Dabt)
- Current issue: Components use apiService/principalApiService which are slow (5-10s) or broken
- Goal: Convert to direct Supabase client queries for 10-20x performance improvement
- Database: Supabase PostgreSQL with RLS policies

CONVERSION RULES:
1. Replace API service imports with: import { createClient } from '@/lib/supabase/client'
2. Use direct Supabase queries with proper filters
3. Select only needed fields (never use select('*'))
4. Always filter by school_id first
5. Add .limit() for list queries (default 100)
6. Handle errors properly
7. Add loading states
8. Optimize for performance

EXAMPLE CONVERSION:

Before (Slow):
```typescript
import { apiService } from '@/lib/services/api.service';
const students = await apiService.getStudents(schoolId);
```

After (Fast):
```typescript
import { createClient } from '@/lib/supabase/client';
const supabase = createClient();
const { data: students, error } = await supabase
  .from('students')
  .select('id, full_name_ar, full_name_en, grade, section')
  .eq('school_id', schoolId)
  .eq('is_active', true)
  .order('full_name_ar')
  .limit(100);

if (error) {
  console.error('Error:', error);
  return [];
}
```

PROCESS:
1. Analyze the component I provide
2. Identify all API service calls
3. Convert each call to direct Supabase query
4. Optimize queries (select only needed fields, add filters, add limits)
5. Add proper error handling
6. Maintain all existing functionality
7. Improve performance

START WITH: [Component file path]
```

---

## Component-Specific Prompts

### For List Components

```
Convert this component to use direct Supabase queries:

FILE: [component path]

REQUIREMENTS:
- Load list of items from Supabase
- Filter by school_id
- Add search functionality if needed
- Limit to 100 items
- Show loading state
- Handle empty state
- Handle errors gracefully

PERFORMANCE TARGET: < 500ms load time

Please show:
1. The converted code
2. Performance improvements
3. Any breaking changes
4. Testing recommendations
```

### For Search Components

```
Convert this search component to use direct Supabase queries:

FILE: [component path]

REQUIREMENTS:
- Fast search (< 300ms)
- Search across multiple fields (Arabic name, English name, ID)
- Debounce search input (280ms)
- Filter by school_id
- Limit results to 20
- Show "no results" state
- Cache results for 30 seconds

QUERY PATTERN:
.or(`field1.ilike.%${query}%,field2.ilike.%${query}%`)

Please provide optimized search implementation.
```

### For Detail/Modal Components

```
Convert this detail component to use direct Supabase queries:

FILE: [component path]

REQUIREMENTS:
- Load single item by ID
- Include related data (joins)
- Filter by school_id for security
- Show loading skeleton
- Handle not found case
- Load additional data on-demand

PERFORMANCE TARGET: < 200ms load time

Please show optimized query with joins.
```

### For Dashboard/Stats Components

```
Convert this dashboard component to use direct Supabase queries:

FILE: [component path]

REQUIREMENTS:
- Load statistics/aggregations
- Use database aggregation (not in-memory)
- Filter by school_id and date range
- Cache results for 30 seconds
- Show loading state
- Update in real-time if possible

OPTIMIZATION: Use Supabase aggregation functions, not fetch-all-then-calculate

Please provide optimized stats queries.
```

---

## Step-by-Step Conversion Prompt

```
Let's convert components systematically. I'll provide one component at a time.

CURRENT COMPONENT: [file path]

STEPS:
1. READ: Analyze the current component code
2. IDENTIFY: List all API service calls
3. PLAN: Design Supabase queries for each call
4. CONVERT: Rewrite with direct Supabase
5. OPTIMIZE: Add filters, limits, proper selects
6. TEST: Verify functionality and performance
7. DOCUMENT: Explain changes and improvements

Please start with step 1: Analyze this component and list all API calls.

[Paste component code here]
```

---

## Batch Conversion Prompt

```
I need to convert multiple related components. Let's do them in order of priority.

COMPONENTS TO CONVERT:
1. [High priority component 1]
2. [High priority component 2]
3. [Medium priority component 3]
...

SHARED REQUIREMENTS:
- All use same school_id from auth context
- All need error handling
- All need loading states
- All need performance optimization

Let's start with component 1. Please:
1. Analyze current API usage
2. Design Supabase queries
3. Show converted code
4. Estimate performance improvement

Then we'll move to component 2, etc.
```

---

## Debugging Prompt

```
This component was converted to Supabase but has issues:

FILE: [component path]

ISSUE: [describe the problem]
- Not loading data
- Slow performance
- Type errors
- RLS blocking queries
- etc.

CURRENT CODE:
[paste relevant code]

Please:
1. Identify the root cause
2. Provide fixed code
3. Explain the solution
4. Add preventive measures
```

---

## Optimization Prompt

```
This component uses Supabase but is still slow:

FILE: [component path]

CURRENT PERFORMANCE: [X seconds]
TARGET PERFORMANCE: < 500ms

CURRENT QUERY:
[paste query code]

Please optimize by:
1. Reducing selected fields
2. Adding proper indexes
3. Improving filters
4. Adding caching
5. Using database aggregation

Show optimized code and expected performance gain.
```

---

## Testing Prompt

```
I've converted this component to Supabase. Please help me test it:

FILE: [component path]

CONVERTED CODE:
[paste code]

Please provide:
1. Unit test cases
2. Integration test scenarios
3. Performance test plan
4. Edge cases to check
5. Manual testing checklist

Focus on:
- Data loading
- Error handling
- Empty states
- Search/filter functionality
- Performance benchmarks
```

---

## Documentation Prompt

```
I've converted this component to Supabase. Please help document it:

FILE: [component path]

CHANGES MADE:
- [list changes]

Please create:
1. Code comments explaining queries
2. Performance comparison (before/after)
3. Usage examples
4. Troubleshooting guide
5. Update migration guide

Format: Markdown documentation
```

---

## Quick Reference Prompts

### "Convert this component"
```
Convert [component path] from API service to direct Supabase queries. 
Optimize for performance. Show before/after comparison.
```

### "Fix this query"
```
This Supabase query is slow/broken: [paste query]
Please fix and optimize it.
```

### "Add search"
```
Add fast search functionality to [component] using Supabase.
Search fields: [list fields]
Target: < 300ms response time
```

### "Optimize performance"
```
This component loads in [X seconds]. Make it load in < 500ms.
Current code: [paste code]
```

### "Add caching"
```
Add React Query caching to this Supabase query: [paste query]
Cache for 30 seconds, invalidate on mutations.
```

---

## Example Conversation Flow

**You:** "Convert src/components/principal/tabs/teachers-tab.tsx from API service to Supabase"

**AI:** 
1. Analyzes current code
2. Identifies API calls
3. Designs Supabase queries
4. Shows converted code
5. Explains improvements

**You:** "The query is slow, optimize it"

**AI:**
1. Analyzes query
2. Adds indexes
3. Reduces selected fields
4. Adds caching
5. Shows performance gain

**You:** "Add search functionality"

**AI:**
1. Adds search input
2. Implements debounced search
3. Uses .or() for multi-field search
4. Limits results
5. Shows complete code

**You:** "Perfect! Next component: [path]"

**AI:** Repeats process for next component

---

## Success Metrics

After conversion, verify:

✅ **Performance**
- Initial load < 1 second
- Search < 300ms
- No console errors

✅ **Functionality**
- All features work
- Search works
- Filters work
- Pagination works

✅ **Code Quality**
- Proper error handling
- Loading states
- Type safety
- Clean code

✅ **User Experience**
- Fast and responsive
- Good loading states
- Clear error messages
- Smooth interactions

---

## Tips for AI

1. **Always ask for the component file** before converting
2. **Show before/after code** for clarity
3. **Explain performance improvements** with numbers
4. **Highlight breaking changes** if any
5. **Provide testing steps** after conversion
6. **Suggest further optimizations** when relevant
7. **Document all changes** clearly

---

## Ready to Start?

Use this prompt to begin:

```
I'm ready to systematically convert components from API services to direct Supabase queries.

Let's start with the highest priority components:
1. src/components/principal/tabs/teachers-tab.tsx
2. src/components/principal/tabs/system-tab.tsx
3. src/app/dashboard/behavior/behavior-client.tsx

Please analyze component #1 first:
- Read the file
- List all API service calls
- Design Supabase replacement queries
- Show estimated performance improvement

Then we'll convert it together.
```

---

**Let's make every component blazing fast! ⚡**
