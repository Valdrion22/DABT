# Supabase Conversion Quick Reference

Quick copy-paste patterns for converting components from API services to Supabase + React Query.

---

## 🚀 Quick Start

### 1. Update Imports

**Remove:**
```typescript
import { apiService } from '@/lib/services/api.service';
import { principalApiService } from '@/lib/services/principal-api.service';
```

**Add:**
```typescript
import { createClient } from '@/lib/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
```

---

## 📋 Common Patterns

### Pattern 1: Simple List Query

**Before:**
```typescript
const [data, setData] = useState([]);
const [isLoading, setIsLoading] = useState(false);

useEffect(() => {
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const result = await apiService.getData(schoolId);
      setData(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };
  fetchData();
}, [schoolId]);
```

**After:**
```typescript
const { data = [], isLoading } = useQuery({
  queryKey: ['data', schoolId],
  queryFn: async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('table_name')
      .select('id, name, email') // Only needed fields
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(100);
    
    if (error) {
      console.error('Error:', error);
      throw error;
    }
    return data || [];
  },
  enabled: !!schoolId,
  staleTime: 30000, // Cache for 30 seconds
});
```

---

### Pattern 2: Search with Debouncing

**Before:**
```typescript
const [searchQuery, setSearchQuery] = useState('');
const [results, setResults] = useState([]);

useEffect(() => {
  const timer = setTimeout(() => {
    handleSearch();
  }, 300);
  return () => clearTimeout(timer);
}, [searchQuery]);

const handleSearch = async () => {
  const results = await apiService.search(searchQuery);
  setResults(results);
};
```

**After:**
```typescript
const [searchQuery, setSearchQuery] = useState('');
const [debouncedSearch, setDebouncedSearch] = useState('');

// Debounce
useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedSearch(searchQuery);
  }, 300);
  return () => clearTimeout(timer);
}, [searchQuery]);

// Query
const { data: results = [], isLoading } = useQuery({
  queryKey: ['search', debouncedSearch],
  queryFn: async () => {
    if (!debouncedSearch || debouncedSearch.length < 2) return [];
    
    const supabase = createClient();
    const { data, error } = await supabase
      .from('table_name')
      .select('id, name')
      .or(`name.ilike.%${debouncedSearch}%,email.ilike.%${debouncedSearch}%`)
      .limit(20);
    
    if (error) throw error;
    return data || [];
  },
  enabled: debouncedSearch.length >= 2,
  staleTime: 10000,
});
```

---

### Pattern 3: Detail Query (Lazy Load)

**Before:**
```typescript
const [selectedItem, setSelectedItem] = useState(null);
const [details, setDetails] = useState(null);
const [isLoading, setIsLoading] = useState(false);

const handleSelect = async (item) => {
  setSelectedItem(item);
  setIsLoading(true);
  const details = await apiService.getDetails(item.id);
  setDetails(details);
  setIsLoading(false);
};
```

**After:**
```typescript
const [selectedItem, setSelectedItem] = useState(null);

const { data: details, isLoading } = useQuery({
  queryKey: ['details', selectedItem?.id],
  queryFn: async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('table_name')
      .select('*, related_table(*)')
      .eq('id', selectedItem.id)
      .single();
    
    if (error) throw error;
    return data;
  },
  enabled: !!selectedItem, // Only load when item is selected
  staleTime: 10000,
});

// Just set the selected item, query handles the rest
const handleSelect = (item) => {
  setSelectedItem(item);
};
```

---

### Pattern 4: Create/Update/Delete Mutation

**Before:**
```typescript
const handleDelete = async (id) => {
  try {
    await apiService.delete(id);
    // Manually refetch
    fetchData();
  } catch (error) {
    console.error(error);
  }
};
```

**After:**
```typescript
const queryClient = useQueryClient();

const deleteMutation = useMutation({
  mutationFn: async (id: number) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('table_name')
      .update({ is_active: false }) // Soft delete
      .eq('id', id)
      .eq('school_id', schoolId);
    
    if (error) throw error;
  },
  onSuccess: () => {
    // Automatically refetch related queries
    queryClient.invalidateQueries({ queryKey: ['data'] });
  },
  onError: (error) => {
    console.error('Delete failed:', error);
    // Show error toast
  },
});

const handleDelete = (id: number) => {
  if (confirm('Are you sure?')) {
    deleteMutation.mutate(id);
  }
};
```

---

### Pattern 5: Multiple Related Queries

**Before:**
```typescript
const [teachers, setTeachers] = useState([]);
const [exits, setExits] = useState([]);
const [behaviors, setBehaviors] = useState([]);

useEffect(() => {
  const fetchAll = async () => {
    const t = await apiService.getTeachers(schoolId);
    const e = await apiService.getExits(schoolId);
    const b = await apiService.getBehaviors(schoolId);
    setTeachers(t);
    setExits(e);
    setBehaviors(b);
  };
  fetchAll();
}, [schoolId]);
```

**After:**
```typescript
// All queries run in parallel automatically
const { data: teachers = [] } = useQuery({
  queryKey: ['teachers', schoolId],
  queryFn: () => fetchTeachers(schoolId),
  staleTime: 30000,
});

const { data: exits = [] } = useQuery({
  queryKey: ['exits', schoolId],
  queryFn: () => fetchExits(schoolId),
  staleTime: 30000,
});

const { data: behaviors = [] } = useQuery({
  queryKey: ['behaviors', schoolId],
  queryFn: () => fetchBehaviors(schoolId),
  staleTime: 30000,
});

// Or combine into one query if they're always used together
const { data } = useQuery({
  queryKey: ['dashboard-data', schoolId],
  queryFn: async () => {
    const supabase = createClient();
    const [teachers, exits, behaviors] = await Promise.all([
      supabase.from('users').select('...').eq('school_id', schoolId),
      supabase.from('exit_requests').select('...').eq('school_id', schoolId),
      supabase.from('behavior_incidents').select('...').eq('school_id', schoolId),
    ]);
    return { teachers: teachers.data, exits: exits.data, behaviors: behaviors.data };
  },
  staleTime: 30000,
});
```

---

## 🎯 Query Optimization Checklist

### Always Do:
- ✅ Select only needed fields: `.select('id, name, email')`
- ✅ Filter by school_id first: `.eq('school_id', schoolId)`
- ✅ Filter active records: `.eq('is_active', true)`
- ✅ Add limits: `.limit(100)`
- ✅ Add ordering: `.order('created_at', { ascending: false })`
- ✅ Handle errors: `if (error) throw error;`

### Never Do:
- ❌ Don't use `select('*')`
- ❌ Don't forget school_id filter
- ❌ Don't forget limits on list queries
- ❌ Don't ignore errors
- ❌ Don't fetch data you don't need

---

## 🔧 Common Query Patterns

### Filter by Multiple Fields
```typescript
.eq('school_id', schoolId)
.eq('grade', grade)
.eq('section', section)
```

### Search Multiple Fields (OR)
```typescript
.or(`name_ar.ilike.%${query}%,name_en.ilike.%${query}%,student_id.ilike.%${query}%`)
```

### Date Range Filter
```typescript
.gte('created_at', startDate)
.lte('created_at', endDate)
```

### Join Related Tables
```typescript
.select(`
  id,
  name,
  related_table (
    id,
    name
  )
`)
```

### Count Records
```typescript
.select('*', { count: 'exact', head: true })
```

### Aggregate Functions
```typescript
// Use database views or RPC functions for complex aggregations
const { data } = await supabase.rpc('get_dashboard_stats', { school_id: schoolId });
```

---

## ⚙️ Cache Strategies

### Short Cache (10 seconds)
- Real-time data (current exits, live stats)
- Detail views that change frequently

```typescript
staleTime: 10000
```

### Medium Cache (30 seconds)
- List views (students, teachers)
- Search results
- Dashboard data

```typescript
staleTime: 30000
```

### Long Cache (1-5 minutes)
- Configuration data (settings, templates)
- Reference data (destinations, grades)
- Rarely changing data

```typescript
staleTime: 60000 // 1 minute
staleTime: 300000 // 5 minutes
```

### No Cache (Always Fresh)
- Critical real-time data
- Security-sensitive data

```typescript
staleTime: 0
```

---

## 🐛 Common Issues & Solutions

### Issue: Query not updating when dependency changes
**Solution:** Add dependency to queryKey
```typescript
queryKey: ['data', schoolId, grade, section] // Include all dependencies
```

### Issue: Query runs when it shouldn't
**Solution:** Use enabled flag
```typescript
enabled: !!schoolId && !!selectedItem
```

### Issue: Stale data after mutation
**Solution:** Invalidate queries
```typescript
onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: ['data'] });
}
```

### Issue: Too many re-renders
**Solution:** Check queryKey stability
```typescript
// Bad: Creates new object every render
queryKey: ['data', { schoolId, grade }]

// Good: Stable primitives
queryKey: ['data', schoolId, grade]
```

### Issue: Query runs on every render
**Solution:** Check staleTime
```typescript
staleTime: 30000 // Add caching
```

---

## 📚 Resources

- [React Query Docs](https://tanstack.com/query/latest/docs/react/overview)
- [Supabase Docs](https://supabase.com/docs)
- [Conversion Examples](./SUPABASE_CONVERSION_SUMMARY.md)

---

**Quick Tip:** Start with the simplest pattern and add complexity only when needed. React Query handles most edge cases automatically!
