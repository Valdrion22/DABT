# Arabic Name Translation System

## Overview

This system provides efficient client-side translation of Arabic names to English by:
1. Storing only Arabic names in Supabase (single source of truth)
2. Splitting names into chunks (e.g., "أحمد محمد علي" → ["أحمد", "محمد", "علي"])
3. Translating chunks individually and caching them
4. Reassembling translated chunks for display

## Benefits

- **Reduced Storage**: Only one name field instead of two (`name_ar` only, no `name_en`)
- **Lower API Costs**: Smaller payloads from Supabase
- **Better Performance**: Chunk-level caching means common name parts are translated once
- **Flexibility**: Easy to switch translation providers or add custom translations

## Architecture

```
┌─────────────────┐
│  Supabase DB    │
│  (Arabic only)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  API Layer      │
│  (fetch Arabic) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐      ┌──────────────────┐
│  Name Chunker   │─────▶│  Translation     │
│  Split names    │      │  Cache           │
└────────┬────────┘      │  (localStorage)  │
         │               └──────────────────┘
         ▼
┌─────────────────┐      ┌──────────────────┐
│  Name           │─────▶│  Translation     │
│  Translator     │      │  Provider        │
└────────┬────────┘      │  (API/fallback)  │
         │               └──────────────────┘
         ▼
┌─────────────────┐
│  React Hook     │
│  useDisplayName │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  UI Component   │
│  Display name   │
└─────────────────┘
```

## Usage

### 1. Basic Usage with Hook

```tsx
import { useDisplayName } from '@/hooks/use-name-translation';

function StudentCard({ student }) {
  const displayName = useDisplayName(student.name_ar);
  
  return <div>{displayName}</div>;
}
```

### 2. Using the Component

```tsx
import { TranslatedName } from '@/components/common/translated-name';

function StudentCard({ student }) {
  return (
    <div>
      <TranslatedName arabicName={student.name_ar} />
    </div>
  );
}
```

### 3. Translating Multiple Names

```tsx
import { useNamesTranslation } from '@/hooks/use-name-translation';

function StudentList({ students }) {
  const arabicNames = students.map(s => s.name_ar);
  const { getTranslation, isLoading } = useNamesTranslation(arabicNames);
  
  if (isLoading) return <div>Loading...</div>;
  
  return (
    <ul>
      {students.map(student => (
        <li key={student.id}>
          {getTranslation(student.name_ar)}
        </li>
      ))}
    </ul>
  );
}
```

### 4. Preloading Names

```tsx
import { usePreloadNames } from '@/hooks/use-name-translation';

function StudentList({ students }) {
  const arabicNames = students.map(s => s.name_ar);
  
  // Preload translations in background
  usePreloadNames(arabicNames);
  
  return (
    <ul>
      {students.map(student => (
        <li key={student.id}>
          <TranslatedName arabicName={student.name_ar} />
        </li>
      ))}
    </ul>
  );
}
```

## Translation Providers

The system supports multiple translation providers with automatic fallback:

### 1. Google Translate (Most Accurate)

Set environment variable:
```env
NEXT_PUBLIC_GOOGLE_TRANSLATE_API_KEY=your_api_key_here
```

### 2. LibreTranslate (Free, Self-Hosted)

Set environment variable:
```env
NEXT_PUBLIC_LIBRETRANSLATE_URL=https://libretranslate.com
```

Or host your own: https://github.com/LibreTranslate/LibreTranslate

### 3. Transliteration (Always Available)

Fallback provider that converts Arabic characters to Latin script.
No configuration needed.

## Caching Strategy

### Memory Cache
- Fast in-memory Map for instant lookups
- Cleared on page refresh

### LocalStorage Cache
- Persists translations across sessions
- 30-day expiry
- Automatic cleanup of expired entries

### Cache Key Format
```typescript
// Normalized and lowercased for consistency
"أحمد" → "احمد"
"عبد الله" → "عبد الله"
```

## Name Chunking Rules

### Compound Names (Stay Together)
- `عبد` + next word → "عبد الله" (Abdullah)
- `أبو` + next word → "أبو بكر" (Abu Bakr)
- `بن` + next word → "بن علي" (Bin Ali)

### Regular Names (Split)
- "أحمد محمد علي" → ["أحمد", "محمد", "علي"]
- "فاطمة حسن" → ["فاطمة", "حسن"]

## Adding Custom Translations

### School-Specific Names

```typescript
import { addCustomNameTranslations } from '@/lib/i18n/init-translation';

// Add your school's common names
addCustomNameTranslations([
  { arabic: 'المهنا', english: 'Al-Muhana' },
  { arabic: 'الصباح', english: 'Al-Sabah' },
  // ... more names
]);
```

### Preload from Database

```typescript
// Fetch existing name pairs from database
const existingNames = await supabase
  .from('students')
  .select('name_ar, name_en')
  .not('name_en', 'is', null);

// Preload into cache
addCustomNameTranslations(
  existingNames.map(n => ({
    arabic: n.name_ar,
    english: n.name_en
  }))
);
```

## Migration Guide

### Phase 1: Add Translation System (Current)
- ✅ Translation utilities created
- ✅ Hooks and components ready
- ✅ System initialized in app

### Phase 2: Update Components
- Replace `student.name_en` with `<TranslatedName arabicName={student.name_ar} />`
- Update all components that display names
- Test translation quality

### Phase 3: Database Migration (Optional)
- Backup `name_en` columns
- Remove `name_en` from queries
- Eventually drop `name_en` columns

## Performance Considerations

### Chunk-Level Caching Benefits

Example: 100 students with names like "أحمد محمد", "علي محمد", "فاطمة أحمد"

**Without chunking:**
- 100 unique names = 100 API calls
- Cache size: 100 entries

**With chunking:**
- ~10 unique chunks = 10 API calls
- Cache size: 10 entries
- 90% reduction in API calls!

### Batch Translation

```typescript
// Bad: Translate one by one
for (const student of students) {
  await translateName(student.name_ar); // 100 API calls
}

// Good: Batch translate
await nameTranslator.translateNames(
  students.map(s => s.name_ar)
); // 10 API calls (unique chunks only)
```

## Troubleshooting

### Names Not Translating

1. Check browser console for errors
2. Verify translation provider is configured
3. Check cache: `translationCache.getStats()`
4. Clear cache: `translationCache.clear()`

### Poor Translation Quality

1. Add custom translations for your school's names
2. Use Google Translate provider (more accurate)
3. Report issues to improve transliteration mapping

### Performance Issues

1. Use `usePreloadNames` for lists
2. Implement pagination to reduce names per page
3. Check cache hit rate in console

## API Reference

### Hooks

- `useDisplayName(arabicName)` - Get display name for current language
- `useNameTranslation(arabicName, options)` - Translate single name
- `useNamesTranslation(arabicNames, options)` - Translate multiple names
- `usePreloadNames(arabicNames)` - Preload translations

### Components

- `<TranslatedName arabicName={name} />` - Display translated name
- `<InlineTranslatedName arabicName={name} />` - Inline variant

### Utilities

- `chunkArabicName(name)` - Split name into chunks
- `translateArabicName(name)` - Translate name (async)
- `getCachedNameTranslation(name)` - Get cached translation (sync)

## Examples

See `src/components/common/translated-name.tsx` for component examples.
See `src/hooks/use-name-translation.ts` for hook examples.
