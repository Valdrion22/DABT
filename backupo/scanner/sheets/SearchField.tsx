/**
 * Search input field for student list
 */

import { Search } from 'lucide-react';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  locale: 'en' | 'ar';
}

export function SearchField({ value, onChange, locale }: SearchFieldProps) {
  const placeholder = {
    en: 'Search students...',
    ar: 'البحث عن الطلاب...',
  };

  return (
    <div className="relative">
      <Search
        className="absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2"
        style={{ color: 'var(--text-tertiary)' }}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder[locale]}
        className="w-full rounded-[14px] border py-2.5 pe-4 ps-10 text-base outline-none transition-colors focus:border-2"
        style={{
          backgroundColor: 'var(--bg-muted)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-primary)',
        }}
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
      />
    </div>
  );
}
