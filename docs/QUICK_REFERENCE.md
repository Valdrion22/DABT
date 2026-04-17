# Dashboard Refactoring - Quick Reference

## 🎯 TL;DR

The dashboard was a 600-line monolith with hardcoded colors. We've created:
- 7 reusable components
- Centralized theme constants
- Custom data hook
- Full TypeScript types
- Migration guide

**Result**: 75% less code, 100% more maintainable

---

## 📁 New Files Cheat Sheet

```
apps/web/src/
├── lib/constants/
│   └── dashboard-theme.ts          ← Use COLORS.primary[700] instead of '#6D28D9'
├── components/dashboard/
│   ├── hero-section.tsx            ← Greeting + current class card
│   ├── quick-actions.tsx           ← Take Attendance + Exit Management buttons
│   ├── quick-links-grid.tsx        ← 6 navigation shortcuts
│   └── kpi-card.tsx                ← Reusable stat card
├── hooks/
│   └── use-dashboard-data.ts       ← Fetch dashboard data
└── app/dashboard/
    ├── page.tsx                    ← Current (600 lines)
    ├── page.refactored.tsx         ← New version (150 lines)
    └── page.backup.tsx             ← Backup before migration
```

---

## 🚀 Quick Start

### Use Theme Colors
```tsx
// ❌ OLD
style={{ color: '#6D28D9' }}

// ✅ NEW
import { COLORS } from '@/lib/constants/dashboard-theme';
style={{ color: COLORS.primary[700] }}
```

### Use Components
```tsx
// ❌ OLD
<section className="...">
  {/* 100 lines of hero JSX */}
</section>

// ✅ NEW
import { HeroSection } from '@/components/dashboard/hero-section';

<HeroSection
  teacherName="!ماجد"
  greeting="evening"
  classesCount={8}
  studentsMarked={18}
  onTakeAttendance={() => router.push('/attendance')}
/>
```

### Use Data Hook
```tsx
// ❌ OLD
const kpis = [ /* hardcoded data */ ];

// ✅ NEW
import { useDashboardData } from '@/hooks/use-dashboard-data';

const { data, isLoading, error } = useDashboardData();
```

---

## 🎨 Color Reference

```typescript
COLORS.primary[700]   // #6D28D9 - Main purple
COLORS.primary[100]   // #EDE9FE - Light purple bg
COLORS.success.text   // #059669 - Green
COLORS.warning.text   // #D97706 - Orange
COLORS.error.text     // #F43F5E - Red
COLORS.slate[700]     // #334155 - Dark text
COLORS.slate[400]     // #94A3B8 - Muted text
```

---

## 🧩 Component Props

### HeroSection
```tsx
<HeroSection
  teacherName="!ماجد"                    // Required
  greeting="morning|afternoon|evening"   // Required
  classesCount={8}                       // Required
  studentsMarked={18}                    // Required
  currentClass={{...}}                   // Optional
  onTakeAttendance={() => {}}            // Optional
/>
```

### QuickActions
```tsx
<QuickActions
  onTakeAttendance={() => {}}            // Optional
  onExitManagement={() => {}}            // Optional
  disableAttendance={false}              // Optional
  disableExitManagement={false}          // Optional
/>
```

### KPICard
```tsx
<KPICard
  title="Attendance Rate"                // Required
  value="83.3%"                          // Required
  note="+2.1% from yesterday"            // Required
  accent="primary|success|warning|error" // Optional
  noteIcon={TrendingUp}                  // Optional
  onClick={() => {}}                     // Optional
/>
```

---

## 🧪 Testing

```bash
# Run tests
npm test

# Test specific component
npm test hero-section

# Watch mode
npm test -- --watch
```

---

## 📋 Migration Checklist

- [ ] Backup current page.tsx
- [ ] Test new components in isolation
- [ ] Replace hero section
- [ ] Replace quick actions
- [ ] Replace quick links
- [ ] Replace KPI cards
- [ ] Integrate data hook
- [ ] Test thoroughly
- [ ] Deploy to staging
- [ ] Get QA approval
- [ ] Deploy to production

---

## 🐛 Common Issues

### Import Error
```
Error: Cannot find module '@/components/dashboard/hero-section'
```
**Fix**: Check tsconfig.json has `"@/*": ["./src/*"]`

### Type Error
```
Type 'string' is not assignable to type 'AccentColor'
```
**Fix**: Use specific values: `accent="primary"` not `accent="purple"`

### Style Not Applied
```
Colors don't match design
```
**Fix**: Import COLORS from dashboard-theme.ts, not hardcoded values

---

## 📚 Documentation

- **Full Analysis**: `DASHBOARD_REFACTORING_RECOMMENDATIONS.md`
- **Step-by-Step**: `DASHBOARD_IMPLEMENTATION_GUIDE.md`
- **Summary**: `CODE_REVIEW_SUMMARY.md`
- **This File**: `QUICK_REFERENCE.md`

---

## 💡 Pro Tips

1. **Always use theme constants** - Never hardcode colors
2. **Test components in isolation** - Create /dashboard-test page
3. **Migrate gradually** - Don't replace everything at once
4. **Keep backup** - Save page.backup.tsx before changes
5. **Write tests first** - TDD prevents regressions

---

## 🆘 Need Help?

- Slack: #frontend-architecture
- Email: dev-team@dabt.om
- Docs: `/apps/web/docs/`
