# Behavior Dashboard - Supabase Integration

## Overview
The behavior dashboard at `/dashboard/behavior` uses real Supabase data with polished loading states.

## Architecture

### Data Flow
```
Server (page.tsx)
  ↓ getBehaviorIncidents() + getStudents()
  ↓
Client (behavior-client.tsx)
  ↓ React Query (caching + auto-refresh)
  ↓
UI Components
  ↓ Loading → Empty → Data
```

### Loading Components
Industry-grade loading states with clean architecture:

- **EmptyState** - Friendly messages when no data
- **Skeleton** - Animated placeholders while loading
- **Spinner** - Simple loading indicator

See `src/components/loading/README.md` for details.

## Features

### Real-Time Updates
- Auto-refresh every 60 seconds
- Manual refresh button
- React Query cache management

### Loading States
Each section shows appropriate states:

1. **Loading**: Animated skeleton
2. **Empty**: Friendly message with icon
3. **Data**: Full content display

### Bilingual Support
All messages translated in English and Arabic:
- `public/translations/en/behavior.json`
- `public/translations/ar/behavior.json`

## Implementation

### Server Component
```tsx
// src/app/dashboard/behavior/page.tsx
export default async function BehaviorPage() {
  const [{ data: incidents }, { data: students }] = await Promise.all([
    getBehaviorIncidents(),
    getStudents(),
  ]);

  return <BehaviorClient incidents={incidents || []} students={students || []} />;
}
```

### Client Component
```tsx
// src/app/dashboard/behavior/behavior-client.tsx
{isLoading ? (
  <LeaderboardSkeleton />
) : data.length === 0 ? (
  <EmptyState
    icon={Award}
    title={t('behavior.loading.buildingLeaderboard')}
    message={t('behavior.loading.leaderboardMessage')}
  />
) : (
  <DataDisplay data={data} />
)}
```

## Files

### Core
- `src/app/dashboard/behavior/page.tsx` - Server component
- `src/app/dashboard/behavior/behavior-client.tsx` - Client component

### Loading Components
- `src/components/loading/empty-state.tsx` - Empty states
- `src/components/loading/skeleton.tsx` - Loading skeletons
- `src/components/loading/spinner.tsx` - Loading spinner
- `src/components/loading/index.ts` - Public exports

### Translations
- `public/translations/en/behavior.json` - English
- `public/translations/ar/behavior.json` - Arabic

## Design Principles

1. **Simple**: No unnecessary complexity
2. **Focused**: Single-responsibility components
3. **Composable**: Mix and match patterns
4. **Polished**: Premium feel throughout

## Next Steps

- [ ] Add behavior trends charts
- [ ] Implement date range filtering
- [ ] Create detailed incident view
- [ ] Add export functionality

