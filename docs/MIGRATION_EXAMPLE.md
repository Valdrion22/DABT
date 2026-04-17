# Migration Example: Converting Components to Use Name Translation System

## Before: Using Both name_ar and name_en

```tsx
// OLD: Component using both Arabic and English names from database
import { useLanguage } from '@/lib/i18n/language-context';

interface Student {
  id: string;
  name_ar: string;
  name_en: string;  // ❌ Will be removed
  grade_level: number;
}

function StudentCard({ student }: { student: Student }) {
  const { language } = useLanguage();
  
  // Display name based on language
  const displayName = language === 'ar' ? student.name_ar : student.name_en;
  
  return (
    <div className="card">
      <h3>{displayName}</h3>
      <p>Grade: {student.grade_level}</p>
    </div>
  );
}

// OLD: Supabase query fetching both names
const { data: students } = await supabase
  .from('students')
  .select('id, name_ar, name_en, grade_level')  // ❌ Fetching both names
  .eq('grade_level', 10);
```

## After: Using Translation System

```tsx
// NEW: Component using only Arabic name with automatic translation
import { TranslatedName } from '@/components/common/translated-name';

interface Student {
  id: string;
  name_ar: string;  // ✅ Only Arabic name needed
  grade_level: number;
}

function StudentCard({ student }: { student: Student }) {
  return (
    <div className="card">
      <h3>
        <TranslatedName arabicName={student.name_ar} />
      </h3>
      <p>Grade: {student.grade_level}</p>
    </div>
  );
}

// NEW: Supabase query fetching only Arabic name
const { data: students } = await supabase
  .from('students')
  .select('id, name_ar, grade_level')  // ✅ Only Arabic name
  .eq('grade_level', 10);
```

## Alternative: Using Hook

```tsx
// Using the hook directly for more control
import { useDisplayName } from '@/hooks/use-name-translation';

function StudentCard({ student }: { student: Student }) {
  const displayName = useDisplayName(student.name_ar);
  
  return (
    <div className="card">
      <h3>{displayName}</h3>
      <p>Grade: {student.grade_level}</p>
    </div>
  );
}
```

## Example: Student List with Preloading

```tsx
// OLD: List component
function StudentList({ students }: { students: Student[] }) {
  const { language } = useLanguage();
  
  return (
    <ul>
      {students.map(student => (
        <li key={student.id}>
          {language === 'ar' ? student.name_ar : student.name_en}
        </li>
      ))}
    </ul>
  );
}

// NEW: List component with preloading
import { usePreloadNames } from '@/hooks/use-name-translation';
import { TranslatedName } from '@/components/common/translated-name';

function StudentList({ students }: { students: Student[] }) {
  // Preload all names in background for instant display
  const arabicNames = students.map(s => s.name_ar);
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

## Example: Search/Filter Component

```tsx
// OLD: Searching both Arabic and English
const searchStudents = async (query: string) => {
  const { data } = await supabase
    .from('students')
    .select('*')
    .or(`name_ar.ilike.%${query}%,name_en.ilike.%${query}%`);
  
  return data;
};

// NEW: Search Arabic only, translate for display
import { nameTranslator } from '@/lib/i18n/name-translator';

const searchStudents = async (query: string) => {
  // Search Arabic names only
  const { data } = await supabase
    .from('students')
    .select('*')
    .ilike('name_ar', `%${query}%`);
  
  // Preload translations for results
  if (data) {
    const names = data.map(s => s.name_ar);
    await nameTranslator.translateNames(names);
  }
  
  return data;
};

// Component displays with TranslatedName
function SearchResults({ students }: { students: Student[] }) {
  return (
    <div>
      {students.map(student => (
        <div key={student.id}>
          <TranslatedName arabicName={student.name_ar} />
        </div>
      ))}
    </div>
  );
}
```

## Example: Table Component

```tsx
// OLD: Table with both names
function StudentTable({ students }: { students: Student[] }) {
  const { language } = useLanguage();
  
  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Grade</th>
        </tr>
      </thead>
      <tbody>
        {students.map(student => (
          <tr key={student.id}>
            <td>{language === 'ar' ? student.name_ar : student.name_en}</td>
            <td>{student.grade_level}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// NEW: Table with translation
import { TranslatedName } from '@/components/common/translated-name';

function StudentTable({ students }: { students: Student[] }) {
  // Preload all names
  const arabicNames = students.map(s => s.name_ar);
  usePreloadNames(arabicNames);
  
  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Grade</th>
        </tr>
      </thead>
      <tbody>
        {students.map(student => (
          <tr key={student.id}>
            <td>
              <TranslatedName arabicName={student.name_ar} />
            </td>
            <td>{student.grade_level}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

## Example: Form Component

```tsx
// OLD: Form with both name fields
function StudentForm({ student }: { student?: Student }) {
  const [nameAr, setNameAr] = useState(student?.name_ar || '');
  const [nameEn, setNameEn] = useState(student?.name_en || '');
  
  const handleSubmit = async () => {
    await supabase
      .from('students')
      .insert({ name_ar: nameAr, name_en: nameEn });
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input
        value={nameAr}
        onChange={e => setNameAr(e.target.value)}
        placeholder="Arabic Name"
      />
      <input
        value={nameEn}
        onChange={e => setNameEn(e.target.value)}
        placeholder="English Name"
      />
      <button type="submit">Save</button>
    </form>
  );
}

// NEW: Form with only Arabic name
function StudentForm({ student }: { student?: Student }) {
  const [nameAr, setNameAr] = useState(student?.name_ar || '');
  
  const handleSubmit = async () => {
    // Only save Arabic name
    await supabase
      .from('students')
      .insert({ name_ar: nameAr });
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input
        value={nameAr}
        onChange={e => setNameAr(e.target.value)}
        placeholder="Arabic Name"
      />
      <button type="submit">Save</button>
    </form>
  );
}
```

## Benefits Summary

### Storage Reduction
```typescript
// Before: ~100 bytes per student
{
  name_ar: "أحمد محمد عبد المنعم صبح",  // ~50 bytes
  name_en: "Ahmed Mohammed Abdulmonem Sobh"  // ~50 bytes
}

// After: ~50 bytes per student
{
  name_ar: "أحمد محمد عبد المنعم صبح"  // ~50 bytes
}

// For 1000 students: 50KB saved
// For 10000 students: 500KB saved
```

### API Payload Reduction
```typescript
// Before: Fetching 100 students
// Payload: ~10KB (both names)

// After: Fetching 100 students
// Payload: ~5KB (Arabic only)

// 50% reduction in data transfer!
```

### Translation Efficiency
```typescript
// 100 students with names like:
// "أحمد محمد", "علي محمد", "فاطمة أحمد"

// Unique chunks: ["أحمد", "محمد", "علي", "فاطمة"]
// Only 4 translations needed instead of 100!
// 96% reduction in translation API calls
```

## Migration Checklist

- [ ] Install translation system (already done)
- [ ] Update TypeScript interfaces to remove `name_en`
- [ ] Replace `name_en` usage with `<TranslatedName>`
- [ ] Update Supabase queries to only fetch `name_ar`
- [ ] Add preloading for lists
- [ ] Test translation quality
- [ ] Add custom translations for school-specific names
- [ ] (Optional) Remove `name_en` columns from database
