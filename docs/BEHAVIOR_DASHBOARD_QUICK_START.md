# Behavior Dashboard - Quick Start Guide

## 🚀 Getting Started

### File Structure
```
src/
├── app/dashboard/behavior/
│   ├── behavior-client-v2.tsx    ← Main dashboard
│   ├── page.tsx                  ← Server wrapper
│   └── loading.tsx               ← Loading state
└── features/behavior/components/dashboard/
    ├── behavior-stats.tsx        ← Stats cards
    ├── incident-list.tsx         ← Incident list with filters
    ├── incident-chart.tsx        ← Visual charts
    ├── student-leaderboard.tsx   ← Top/attention students
    └── index.ts                  ← Exports
```

## 📊 Components

### 1. BehaviorStats
```typescript
<BehaviorStats
  activeIncidents={10}
  resolvedIncidents={45}
  positiveIncidents={30}
  negativeIncidents={25}
  resolutionRate={82}
  avgResponseTime="15m"
  isLoading={false}
/>
```

### 2. IncidentList
```typescript
<IncidentList
  incidents={incidents}
  isLoading={false}
  onIncidentClick={(id) => console.log(id)}
/>
```

### 3. IncidentChart
```typescript
<IncidentChart
  data={[
    { type: 'Disruption', count: 15, percentage: 30, color: 'bg-orange-500', icon: '🔊' }
  ]}
  isLoading={false}
/>
```

### 4. StudentLeaderboard
```typescript
<StudentLeaderboard
  students={students}
  title="Top Performers"
  type="top" // or "attention"
  isLoading={false}
/>
```

## 🎨 Styling Guide

### Colors
```typescript
// Primary
'from-purple-600 to-indigo-600'

// Severity
Level 1: 'from-blue-500 to-cyan-600'
Level 2: 'from-orange-500 to-red-500'
Level 3: 'from-red-600 to-rose-700'

// Status
Resolved: 'text-emerald-500'
Pending: 'text-orange-500'
In Progress: 'text-blue-500'
```

### Spacing
```typescript
// Sections
'space-y-6'

// Cards
'p-6 md:p-8'

// Grid
'gap-4' or 'gap-6'
```

## 🔄 Data Flow

```
1. Server fetches initial data (page.tsx)
2. Client receives data (behavior-client-v2.tsx)
3. React Query caches data
4. Components render with data
5. Auto-refresh every 60s
6. Manual refresh available
```

## 🛠️ Common Tasks

### Add New Stat Card
```typescript
// In behavior-stats.tsx
const stats = [
  // ... existing stats
  {
    label: 'New Metric',
    value: newValue,
    icon: NewIcon,
    color: 'from-color-500 to-color-600',
    bgColor: 'bg-color-50',
    textColor: 'text-color-700',
    change: '+10%',
    trend: 'up' as const,
  },
];
```

### Add New Filter
```typescript
// In incident-list.tsx
const [filter, setFilter] = useState<'all' | 'positive' | 'negative' | 'new'>('all');

const filteredIncidents = incidents.filter(incident => {
  if (filter === 'new') return /* your logic */;
  // ... existing logic
});
```

### Customize View Tabs
```typescript
// In behavior-client-v2.tsx
const [selectedView, setSelectedView] = useState<'overview' | 'incidents' | 'analytics' | 'reports'>('overview');

{selectedView === 'reports' && (
  <YourReportsComponent />
)}
```

## 🐛 Debugging

### Check Data Loading
```typescript
console.log('Incidents:', incidents);
console.log('Loading:', isLoadingIncidents);
console.log('Students:', students);
```

### Verify Queries
```typescript
// In browser console
localStorage.getItem('REACT_QUERY_OFFLINE_CACHE')
```

### Test Refresh
```typescript
// Click refresh button or
queryClient.invalidateQueries({ queryKey: ['behavior-incidents'] });
```

## ⚡ Performance Tips

1. **Limit Data**: Already limited to 100 incidents, 500 students
2. **Memoization**: Use `useMemo` for expensive calculations
3. **Lazy Loading**: Implement pagination for large lists
4. **Debounce**: Search is debounced automatically
5. **Caching**: React Query handles caching

## 🎯 Best Practices

### DO ✅
- Use TypeScript types
- Handle loading states
- Show empty states
- Provide error messages
- Use semantic HTML
- Add ARIA labels

### DON'T ❌
- Fetch data in loops
- Ignore error handling
- Skip loading states
- Use inline styles
- Hardcode values
- Forget accessibility

## 📱 Responsive Design

```typescript
// Mobile-first
'grid grid-cols-1'

// Tablet
'sm:grid-cols-2'

// Desktop
'lg:grid-cols-4'

// Example
className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
```

## 🔐 Security

### RLS Policies
- All queries filtered by `school_id`
- User authentication required
- Session validation

### Data Validation
```typescript
if (!session?.schoolId) return initialData;
if (error) {
  console.error('Error:', error);
  return fallbackData;
}
```

## 📈 Monitoring

### Key Metrics
- Page load time
- Query response time
- Error rate
- User interactions

### Tools
- React Query DevTools
- Browser Performance tab
- Console logs
- Sentry (if configured)

## 🚨 Troubleshooting

### Data Not Showing
1. Check Supabase connection
2. Verify RLS policies
3. Check school_id in session
4. Review console errors

### Slow Performance
1. Check query limits
2. Verify database indexes
3. Review component re-renders
4. Check network tab

### Styling Issues
1. Clear Tailwind cache
2. Rebuild project
3. Check class conflicts
4. Verify imports

## 📚 Resources

- [React Query Docs](https://tanstack.com/query/latest)
- [Framer Motion Docs](https://www.framer.com/motion/)
- [Tailwind CSS Docs](https://tailwindcss.com/)
- [Supabase Docs](https://supabase.com/docs)

## 🎓 Learning Path

1. **Beginner**: Understand component structure
2. **Intermediate**: Customize styling and filters
3. **Advanced**: Add new features and optimizations
4. **Expert**: Architect new dashboard sections

## 💡 Tips

- Use React DevTools to inspect component tree
- Enable React Query DevTools in development
- Test on different screen sizes
- Check accessibility with screen readers
- Profile performance with Chrome DevTools

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit PR with description
5. Request review

## ✨ Next Steps

1. Explore the codebase
2. Run the development server
3. Test all features
4. Customize as needed
5. Deploy to production

---

**Need Help?** Check the full documentation in `BEHAVIOR_DASHBOARD_REDESIGN.md`
