# Direct Server Actions vs Client Hooks: Analysis

**Generated:** April 17, 2026  
**Question:** Is calling server actions directly from components good?

---

## 🔍 What I Found in Your Codebase

### Current Pattern Mix

Your app uses **THREE different patterns**:

#### 1. ❌ **Deprecated Client Hooks** (Old Pattern)
```typescript
// src/hooks/use-teacher-data.ts
export function useTeacherStats() {
  console.warn('useTeacherStats is deprecated. Use server-side queries.');
  return { stats: null, error: 'This hook is deprecated' };
}
```
**Status:** Intentionally deprecated, being phased out

#### 2. ✅ **Direct Supabase Client Calls** (Current Pattern)
```typescript
// src/hooks/use-student-affairs-data.ts
export function useIncidentQueue(statusFilter?: string[]) {
  const [incidents, setIncidents] = useState<IncidentQueueItem[]>([]);
  
  const fetchIncidents = useCallback(async () => {
    const client = createClient(); // Direct Supabase client
    const { data } = await client
      .from('incident_queue_with_students')
      .select('*')
      .eq('school_id', schoolId);
    setIncidents(data || []);
  }, []);
  
  return { incidents, isLoading, error };
}
```
**Status:** Actively used, bypasses server actions entirely

#### 3. ⚡ **React Query + Supabase Client** (Modern Pattern)
```typescript
// src/components/principal/tabs/students-tab.tsx
const { data: students = [], isLoading } = useQuery({
  queryKey: ['students-search', schoolId, search],
  queryFn: async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from('students')
      .select('*')
      .eq('school_id', schoolId);
    return data;
  },
  staleTime: 30000, // Cache for 30 seconds
});
```
**Status:** Best practice, with caching

---

## 📊 The Truth: You're NOT Using Server Actions Directly

### What I Expected to Find:
```typescript
// Direct server action calls (what I thought you were doing)
'use client';
import { getStudents } from '@/lib/api/server/queries/students';

function MyComponent() {
  const [students, setStudents] = useState([]);
  
  useEffect(() => {
    getStudents().then(result => setStudents(result.data));
  }, []);
}
```

### What You're Actually Doing:
```typescript
// Direct Supabase client calls (what you're really doing)
'use client';
import { createClient } from '@/lib/supabase/client';

function MyComponent() {
  const [students, setStudents] = useState([]);
  
  useEffect(() => {
    const supabase = createClient();
    supabase.from('students').select('*').then(({ data }) => {
      setStudents(data);
    });
  }, []);
}
```

**Key Difference:** You're bypassing the `/lib/api/server/` layer entirely and calling Supabase directly from the client.

---

## ⚖️ Is This Good or Bad?

### ✅ **GOOD Aspects**

1. **Fast Development**
   - No need to create server actions for every query
   - Direct database access from components
   - Less boilerplate code

2. **Real-time Subscriptions**
   ```typescript
   // Easy real-time updates
   const channel = supabase
     .channel('incidents')
     .on('postgres_changes', { table: 'incident_queue' }, fetchIncidents)
     .subscribe();
   ```

3. **Client-Side Caching** (when using React Query)
   - Automatic background refetching
   - Optimistic updates
   - Request deduplication

4. **RLS Protection**
   - Supabase Row Level Security still enforces permissions
   - Database-level security regardless of client/server

### ❌ **BAD Aspects**

1. **Inconsistent Architecture**
   - You have `/lib/api/server/` with well-designed server actions
   - But components ignore them and call Supabase directly
   - Two parallel systems doing the same thing

2. **No Centralized Logic**
   ```typescript
   // Same query logic duplicated in multiple components
   // Component A
   const { data } = await supabase.from('students').select('*').eq('school_id', schoolId);
   
   // Component B
   const { data } = await supabase.from('students').select('*').eq('school_id', schoolId);
   
   // Component C
   const { data } = await supabase.from('students').select('*').eq('school_id', schoolId);
   ```

3. **Harder to Maintain**
   - If you need to change a query, you must update every component
   - No single source of truth for data fetching logic

4. **Exposed Database Schema**
   - Components know table names, column names, relationships
   - Harder to refactor database without breaking components

5. **No Server-Side Validation**
   - Your server mutations have Zod validation
   - Direct client calls bypass this validation layer

6. **Bundle Size**
   - Supabase client library shipped to every page
   - Server actions would keep this on the server

---

## 🎯 The Answer: It Depends

### ✅ **Direct Supabase Client Calls Are GOOD When:**

1. **You need real-time subscriptions**
   ```typescript
   // Real-time is a valid reason to use client
   supabase.channel('changes').on('postgres_changes', ...)
   ```

2. **You have strong RLS policies**
   - Your database enforces all security rules
   - You trust RLS more than application code

3. **You're building an MVP quickly**
   - Speed of development matters more than architecture
   - You'll refactor later

4. **You use React Query for caching**
   - Mitigates the "no caching" problem
   - Provides optimistic updates

### ❌ **Direct Calls Are BAD When:**

1. **You need complex business logic**
   ```typescript
   // This belongs in a server action, not duplicated in components
   async function calculateStudentRiskScore(studentId: number) {
     const incidents = await getIncidents(studentId);
     const attendance = await getAttendance(studentId);
     const exits = await getExits(studentId);
     return complexCalculation(incidents, attendance, exits);
   }
   ```

2. **You need to call external APIs**
   - API keys should never be in client code
   - Server actions keep secrets safe

3. **You want to reduce bundle size**
   - Server actions = smaller client bundle
   - Better performance on slow networks

4. **You need consistent validation**
   - Centralized validation in server actions
   - Can't be bypassed by client

---

## 🏗️ Recommended Architecture for Your App

### Option 1: **Hybrid Approach** (Recommended)

Use the right tool for the job:

```typescript
// ✅ Use Supabase Client for:
// - Real-time subscriptions
// - Simple CRUD with RLS protection
// - Read-only queries with React Query caching

const { data: students } = useQuery({
  queryKey: ['students', filters],
  queryFn: async () => {
    const supabase = createClient();
    return supabase.from('students').select('*').eq('school_id', schoolId);
  }
});

// ✅ Use Server Actions for:
// - Complex business logic
// - Data mutations with validation
// - Multi-step operations
// - External API calls

async function handleUpdateStudent(formData: FormData) {
  const result = await updateStudent(studentId, {
    full_name_ar: formData.get('name'),
    // Zod validation happens here
  });
  if (result.success) {
    toast.success('Updated!');
  }
}
```

### Option 2: **All Server Actions** (Most Consistent)

Wrap all Supabase calls in server actions:

```typescript
// Create client hooks that call server actions
export function useStudents(filters?: StudentFilters) {
  return useQuery({
    queryKey: ['students', filters],
    queryFn: () => getStudents(filters), // Server action
  });
}

// Server action handles Supabase
export async function getStudents(filters?: StudentFilters) {
  'use server';
  const supabase = await createClient();
  const { data } = await supabase.from('students').select('*');
  return { data, error: null };
}
```

**Pros:**
- Consistent architecture
- Centralized logic
- Easier to maintain
- Better for large teams

**Cons:**
- More boilerplate
- Can't use real-time subscriptions easily
- Slightly slower (extra network hop)

### Option 3: **All Client Calls** (Current State)

Keep using direct Supabase client calls:

```typescript
// Just use React Query everywhere
const { data } = useQuery({
  queryKey: ['students'],
  queryFn: async () => {
    const supabase = createClient();
    return supabase.from('students').select('*');
  }
});
```

**Pros:**
- Simple, fast development
- Real-time support
- Less code

**Cons:**
- Inconsistent with your `/lib/api/server/` structure
- Duplicated query logic
- Harder to refactor

---

## 🎓 Industry Best Practices

### What Top Companies Do:

1. **Vercel (Next.js creators)**
   - Recommends Server Actions for mutations
   - Server Components for reads
   - Client components only for interactivity

2. **Supabase (your database)**
   - Officially supports both patterns
   - Recommends RLS for security regardless
   - Provides client SDK for real-time

3. **React Team**
   - Prefers Server Components
   - Use Client Components sparingly
   - "Fetch data where you need it"

### The Consensus:

**For reads:** Server Components > Server Actions > Client Calls  
**For mutations:** Server Actions > Client Calls  
**For real-time:** Client Calls (only option)

---

## 📝 My Recommendation for Your App

### Short Term (Next 2 Weeks)

1. **Keep using React Query + Supabase Client for reads**
   - It's working well in `students-tab.tsx`
   - Add caching to more components
   - Document this as your standard pattern

2. **Use Server Actions for all mutations**
   - You already have them in `/lib/api/server/mutations/`
   - They have validation and error handling
   - Keep using them

3. **Delete or archive `/lib/api/client/` folders**
   - They're empty and confusing
   - Remove them to clarify your architecture

### Long Term (Next 3 Months)

1. **Create a data fetching guide**
   ```markdown
   # Data Fetching Standards
   
   ## Reads (Queries)
   - Use React Query + Supabase Client
   - Cache for 30 seconds minimum
   - Always handle loading/error states
   
   ## Writes (Mutations)
   - Use Server Actions from /lib/api/server/mutations/
   - Include Zod validation
   - Call revalidatePath() after success
   
   ## Real-time
   - Use Supabase subscriptions
   - Clean up on unmount
   ```

2. **Refactor inconsistent hooks**
   - `use-student-affairs-data.ts` is good (React Query pattern)
   - `use-teacher-data.ts` is deprecated (good, remove it)
   - Create more hooks like `use-student-affairs-data.ts`

3. **Consider migrating to Server Components**
   - For pages that don't need interactivity
   - Fetch data in Server Components
   - Pass to Client Components as props

---

## 🎬 Conclusion

### Is calling server actions directly from components good?

**You're not actually doing this!** You're calling Supabase directly, which is:

- ✅ **Acceptable** for your use case (strong RLS, React Query caching)
- ⚠️ **Inconsistent** with your `/lib/api/server/` architecture
- 🔄 **Improvable** by standardizing on one pattern

### What Should You Do?

**Option A: Embrace Client Calls** (Easiest)
- Delete `/lib/api/client/` and `/lib/api/server/queries/`
- Keep server mutations only
- Use React Query + Supabase Client everywhere
- Document this as your standard

**Option B: Hybrid Approach** (Recommended)
- Keep server mutations (already working)
- Use React Query + Supabase for reads (already working)
- Delete empty `/lib/api/client/` folders
- Document when to use each pattern

**Option C: Full Server Actions** (Most Work)
- Implement all queries as server actions
- Create React Query hooks that call server actions
- Consistent architecture
- Best for large teams

### My Vote: **Option B (Hybrid)**

Your current approach is actually pretty good. Just:
1. Remove the empty `/client/` folders
2. Document your patterns
3. Be consistent going forward

The `/lib/api/server/` layer is valuable for mutations (validation, security), but for reads, React Query + Supabase Client is perfectly fine with strong RLS policies.
