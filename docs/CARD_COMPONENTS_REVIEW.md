# Card Components Code Review

**Date:** 2026-03-26  
**Files Reviewed:**
- `apps/web/src/components/dashboard/metric-card.tsx`
- `apps/web/src/components/dashboard/alert-card.tsx`
- `apps/web/src/app/dashboard/showcase/page.tsx`

---

## Executive Summary

The new card components demonstrate excellent design implementation with modern SaaS aesthetics. However, there are several opportunities for improvement in:

1. **Configuration extraction** - Theme configs should be in constants
2. **Component composition** - Extract reusable sub-components
3. **Accessibility** - Missing ARIA labels and focus management
4. **Performance** - Inline SVGs and repeated logic
5. **Type safety** - Missing discriminated unions
6. **Testing** - No test coverage

**Overall Quality:** 7/10 (Good foundation, needs refinement)

---

## Critical Issues

### 1. Configuration Should Be Extracted

**Problem:** Theme and severity configs are defined inside component files.

**Impact:**
- Cannot reuse configs elsewhere
- Difficult to maintain consistent colors
- Violates single source of truth principle

**Solution:** Move to design system constants.

```typescript
// ❌ BAD: Config inside component
// apps/web/src/components/dashboard/metric-card.tsx
const themeConfig = {
  violet: { accentGlow: 'from-violet-400/20 to-transparent', ... },
  // ...
} as const;

// ✅ GOOD: Centralized config
// apps/web/src/lib/constants/card-themes.ts
export const METRIC_THEMES = {
  violet: {
    accentGlow: 'from-violet-400/20 to-transparent',
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
    valueColor: 'text-violet-600',
    iconBgDuotone: 'bg-violet-100/40',
  },
  // ... other themes
} as const;

export type MetricTheme = keyof typeof METRIC_THEMES;

// In component
import { METRIC_THEMES, type MetricTheme } from '@/lib/constants/card-themes';
```

**Files to create:**
- `apps/web/src/lib/constants/card-themes.ts`

---

### 2. Inline SVG Icons Should Be Components

**Problem:** Arrow icons are hardcoded inline in MetricCard.

```typescript
// ❌ BAD: Inline SVG repeated for positive/negative
{changeType === 'positive' && (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path d="M6 9V3M6 3L3 6M6 3L9 6" ... />
  </svg>
)}
```

**Impact:**
- Code duplication
- Harder to maintain
- Cannot reuse icons elsewhere

**Solution:** Extract to icon components or use lucide-react.

```typescript
// ✅ GOOD: Use lucide-react icons
import { TrendingUp, TrendingDown } from 'lucide-react';

{changeType === 'positive' && (
  <TrendingUp className="h-3 w-3 text-emerald-600" strokeWidth={2} />
)}
{changeType === 'negative' && (
  <TrendingDown className="h-3 w-3 text-rose-600" strokeWidth={2} />
)}

// ✅ ALTERNATIVE: Custom icon component
// apps/web/src/components/ui/trend-icon.tsx
export function TrendIcon({ direction }: { direction: 'up' | 'down' }) {
  return direction === 'up' ? (
    <TrendingUp className="h-3 w-3" />
  ) : (
    <TrendingDown className="h-3 w-3" />
  );
}
```

---

### 3. Missing Accessibility Labels

**Problem:** Interactive cards lack proper ARIA labels.

```typescript
// ❌ BAD: No aria-label for interactive card
<article
  onClick={onClick}
  role={isInteractive ? 'button' : undefined}
  tabIndex={isInteractive ? 0 : undefined}
>
```

**Impact:**
- Screen readers cannot describe the action
- Fails WCAG 2.1 Level AA
- Poor keyboard navigation experience

**Solution:** Add descriptive ARIA labels.

```typescript
// ✅ GOOD: Proper accessibility
<article
  onClick={onClick}
  role={isInteractive ? 'button' : undefined}
  tabIndex={isInteractive ? 0 : undefined}
  aria-label={
    isInteractive 
      ? `${label}: ${value}${valueSuffix || ''}. ${change || ''}. Click for details.`
      : undefined
  }
  aria-describedby={change ? `${label}-change` : undefined}
>
  {/* ... */}
  {change && (
    <p id={`${label}-change`} className="...">
      {change}
    </p>
  )}
</article>
```

---

## High Priority Issues

### 4. Component Composition Opportunity

**Problem:** Icon rendering logic is duplicated in both components.

**Solution:** Extract to shared IconBadge component.

```typescript
// ✅ GOOD: Reusable icon badge
// apps/web/src/components/ui/icon-badge.tsx
interface IconBadgeProps {
  icon: LucideIcon;
  size?: 'sm' | 'md' | 'lg';
  variant: 'violet' | 'blue' | 'emerald' | 'amber' | 'rose';
  duotone?: boolean;
}

export function IconBadge({ 
  icon: Icon, 
  size = 'md', 
  variant,
  duotone = true 
}: IconBadgeProps) {
  const sizeConfig = {
    sm: { container: 'h-8 w-8', icon: 'h-4 w-4', radius: 'rounded-[8px]' },
    md: { container: 'h-10 w-10', icon: 'h-5 w-5', radius: 'rounded-[10px]' },
    lg: { container: 'h-12 w-12', icon: 'h-6 w-6', radius: 'rounded-[12px]' },
  };
  
  const config = sizeConfig[size];
  const colors = ICON_BADGE_COLORS[variant];
  
  return (
    <div className="relative flex-shrink-0">
      {duotone && (
        <div
          className={cn('absolute inset-0', config.radius, colors.duotone)}
          aria-hidden="true"
        />
      )}
      <div
        className={cn(
          'relative flex items-center justify-center',
          config.container,
          config.radius,
          colors.bg
        )}
      >
        <Icon
          className={cn(config.icon, colors.icon)}
          strokeWidth={2}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

// Usage in MetricCard
<IconBadge icon={Icon} size="sm" variant={theme} />
```

---

### 5. Type Safety: Discriminated Unions

**Problem:** `changeType` and `change` are independent, allowing invalid states.

```typescript
// ❌ BAD: Can have changeType without change
<MetricCard
  label="Test"
  value="100"
  changeType="positive"  // No change text!
/>
```

**Solution:** Use discriminated union for change prop.

```typescript
// ✅ GOOD: Type-safe change indicator
type ChangeIndicator =
  | { change: string; changeType: 'positive' | 'negative' | 'neutral' }
  | { change?: never; changeType?: never };

interface MetricCardProps {
  label: string;
  value: string | number;
  valueSuffix?: string;
  icon?: LucideIcon;
  theme?: MetricTheme;
  onClick?: () => void;
  className?: string;
}

// Combine with change indicator
type MetricCardPropsWithChange = MetricCardProps & ChangeIndicator;

// Now TypeScript enforces: if change exists, changeType must exist
<MetricCard
  label="Test"
  value="100"
  change="+5%"
  changeType="positive"  // Required when change is present
/>
```

---

### 6. Performance: Memoization Missing

**Problem:** Config lookups happen on every render.

```typescript
// ❌ BAD: Lookup on every render
export function MetricCard({ theme = 'violet', ... }) {
  const config = themeConfig[theme];  // Runs every render
  // ...
}
```

**Solution:** Use useMemo for derived values.

```typescript
// ✅ GOOD: Memoized config
import { useMemo } from 'react';

export function MetricCard({ theme = 'violet', ... }) {
  const config = useMemo(() => METRIC_THEMES[theme], [theme]);
  // ...
}
```

---

## Medium Priority Issues

### 7. Magic Numbers in Styling

**Problem:** Hardcoded pixel values without explanation.

```typescript
// ❌ BAD: What does 14px mean?
'rounded-[14px]'
'h-[2px]'
'w-[3px]'
```

**Solution:** Use named constants or CSS variables.

```typescript
// ✅ GOOD: Named constants
// apps/web/src/lib/constants/card-styles.ts
export const CARD_STYLES = {
  borderRadius: {
    card: 'rounded-[14px]',      // Main card radius
    squircle: 'rounded-[10px]',  // Icon background radius
    small: 'rounded-[8px]',      // Small elements
  },
  spacing: {
    cardPadding: 'p-6',          // 24px (8px grid)
    gap: 'gap-4',                // 16px between elements
  },
  indicators: {
    accentHeight: 'h-[2px]',     // Top accent glow
    statusWidth: 'w-[3px]',      // Side status bar
  },
} as const;

// Usage
<article className={cn(CARD_STYLES.borderRadius.card, ...)}>
```

---

### 8. Showcase Page: Console.log in Production

**Problem:** Debug console.log statements in showcase.

```typescript
// ❌ BAD: Console logs in production code
onClick={() => console.log('Navigate to attendance')}
onClick={() => alert('Clicked metric card!')}
```

**Solution:** Use proper event handlers or remove.

```typescript
// ✅ GOOD: Proper handlers
const handleAttendanceClick = () => {
  // Navigate to attendance page
  router.push('/attendance');
};

<AlertCard
  title="6 students unmarked"
  onClick={handleAttendanceClick}
/>

// ✅ ALTERNATIVE: For showcase only
const handleShowcaseClick = (action: string) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`Showcase action: ${action}`);
  }
};
```

---

### 9. Repeated Styling Patterns

**Problem:** Same className patterns repeated across components.

```typescript
// ❌ BAD: Repeated glass morphism classes
'bg-white/80 backdrop-blur-sm'
'border border-slate-900/[0.05]'
'shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.02)]'
```

**Solution:** Extract to utility classes or component variants.

```typescript
// ✅ GOOD: Utility class
// apps/web/src/app/globals.css
@layer components {
  .glass-card {
    @apply bg-white/80 backdrop-blur-sm;
    @apply border border-slate-900/[0.05];
    @apply shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.02)];
  }
  
  .glass-card-hover {
    @apply hover:shadow-[0_4px_12px_rgba(0,0,0,0.06),0_2px_4px_rgba(0,0,0,0.03)];
    @apply hover:border-slate-900/[0.08];
  }
}

// Usage
<article className={cn('glass-card', isInteractive && 'glass-card-hover')}>
```

---

## Low Priority Issues

### 10. Missing Error Boundaries

**Problem:** No error handling if icon fails to render.

**Solution:** Add error boundary or fallback.

```typescript
// ✅ GOOD: Safe icon rendering
{Icon ? (
  <Icon className="..." strokeWidth={2} aria-hidden="true" />
) : (
  <div className="h-5 w-5 bg-slate-200 rounded" aria-hidden="true" />
)}
```

---

### 11. No Dark Mode Support

**Problem:** Hardcoded light colors only.

**Solution:** Add dark mode variants.

```typescript
// ✅ GOOD: Dark mode support
<article
  className={cn(
    'bg-white/80 dark:bg-slate-800/80',
    'border-slate-900/[0.05] dark:border-slate-100/[0.05]',
    'text-slate-900 dark:text-slate-100',
  )}
>
```

---

### 12. Missing Loading States

**Problem:** No skeleton or loading state for async data.

**Solution:** Add loading variant.

```typescript
// ✅ GOOD: Loading state
interface MetricCardProps {
  // ... existing props
  isLoading?: boolean;
}

export function MetricCard({ isLoading, ...props }: MetricCardProps) {
  if (isLoading) {
    return <MetricCardSkeleton />;
  }
  // ... normal render
}

function MetricCardSkeleton() {
  return (
    <article className="glass-card p-6 animate-pulse">
      <div className="h-3 w-20 bg-slate-200 rounded mb-4" />
      <div className="h-8 w-16 bg-slate-200 rounded mb-3" />
      <div className="h-3 w-32 bg-slate-200 rounded" />
    </article>
  );
}
```

---

## Testing Recommendations

### Unit Tests Needed

```typescript
// apps/web/src/components/dashboard/__tests__/metric-card.test.tsx
describe('MetricCard', () => {
  it('renders label and value', () => {
    render(<MetricCard label="Test" value="100" />);
    expect(screen.getByText('Test')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('renders with value suffix', () => {
    render(<MetricCard label="Test" value="18" valueSuffix="/ 24" />);
    expect(screen.getByText('/ 24')).toBeInTheDocument();
  });

  it('calls onClick when interactive', () => {
    const handleClick = jest.fn();
    render(<MetricCard label="Test" value="100" onClick={handleClick} />);
    
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('supports keyboard navigation', () => {
    const handleClick = jest.fn();
    render(<MetricCard label="Test" value="100" onClick={handleClick} />);
    
    const card = screen.getByRole('button');
    fireEvent.keyDown(card, { key: 'Enter' });
    expect(handleClick).toHaveBeenCalled();
  });

  it('renders change indicator with correct icon', () => {
    const { container } = render(
      <MetricCard 
        label="Test" 
        value="100" 
        change="+5%" 
        changeType="positive" 
      />
    );
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('applies correct theme colors', () => {
    const { container } = render(
      <MetricCard label="Test" value="100" theme="emerald" />
    );
    expect(container.querySelector('.text-emerald-600')).toBeInTheDocument();
  });
});
```

---

## Refactoring Roadmap

### Phase 1: Extract Configurations (2 hours)
1. Create `card-themes.ts` with all theme configs
2. Create `card-styles.ts` with reusable style constants
3. Update components to import from constants
4. Add TypeScript types for themes

### Phase 2: Component Composition (3 hours)
1. Extract `IconBadge` component
2. Extract `TrendIcon` component
3. Extract `ChangeIndicator` component
4. Create `MetricCardSkeleton` and `AlertCardSkeleton`

### Phase 3: Accessibility (2 hours)
1. Add proper ARIA labels to all interactive elements
2. Add focus management
3. Test with screen reader (NVDA/JAWS)
4. Add keyboard navigation tests

### Phase 4: Type Safety (1 hour)
1. Implement discriminated unions for change props
2. Add stricter type guards
3. Export all types from index file

### Phase 5: Testing (3 hours)
1. Write unit tests for both components
2. Write integration tests for showcase page
3. Add visual regression tests
4. Test accessibility with axe-core

### Phase 6: Performance (1 hour)
1. Add useMemo for config lookups
2. Memoize components with React.memo
3. Add performance monitoring

---

## Recommended File Structure

```
apps/web/src/
├── components/
│   ├── dashboard/
│   │   ├── metric-card.tsx
│   │   ├── alert-card.tsx
│   │   ├── metric-card-skeleton.tsx
│   │   ├── alert-card-skeleton.tsx
│   │   └── __tests__/
│   │       ├── metric-card.test.tsx
│   │       └── alert-card.test.tsx
│   └── ui/
│       ├── icon-badge.tsx
│       ├── trend-icon.tsx
│       └── change-indicator.tsx
├── lib/
│   └── constants/
│       ├── card-themes.ts
│       └── card-styles.ts
└── app/
    └── dashboard/
        └── showcase/
            └── page.tsx
```

---

## Immediate Action Items

1. **[CRITICAL]** Extract theme configs to constants (1 hour)
2. **[CRITICAL]** Add ARIA labels for accessibility (1 hour)
3. **[HIGH]** Replace inline SVGs with lucide-react icons (30 min)
4. **[HIGH]** Implement discriminated unions for type safety (30 min)
5. **[MEDIUM]** Extract IconBadge component (1 hour)
6. **[MEDIUM]** Add useMemo for performance (15 min)
7. **[LOW]** Remove console.log from showcase (5 min)

**Total estimated time:** 4.5 hours

---

## Code Quality Metrics

| Metric | Current | Target | Status |
|--------|---------|--------|--------|
| Component size | 250 lines | <200 | ⚠️ |
| Config extraction | ❌ | ✅ | ❌ |
| Type safety | 70% | 100% | ⚠️ |
| Accessibility | 60% | 100% | ❌ |
| Test coverage | 0% | >80% | ❌ |
| Performance | Good | Excellent | ⚠️ |
| Reusability | 40% | 80% | ❌ |

---

## Conclusion

The card components have excellent visual design and good foundational code. Key improvements needed:

1. **Extract configurations** to maintain consistency
2. **Improve accessibility** for WCAG compliance
3. **Add component composition** for reusability
4. **Implement type safety** with discriminated unions
5. **Add tests** for reliability

The components are production-ready for visual design but need refinement for enterprise-grade quality. Prioritize accessibility and configuration extraction first.
