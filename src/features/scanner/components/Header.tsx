/**
 * Scanner page header
 */

import { ArrowLeft, MoreVertical } from 'lucide-react';
import type { ScanMode } from '../lib/mode-config';

interface HeaderProps {
  mode: ScanMode;
  title: string;
  onBack: () => void;
  onMenu: () => void;
  locale: 'en' | 'ar';
}

export function Header({ mode, title, onBack, onMenu, locale }: HeaderProps) {
  const backLabel = {
    en: 'Back',
    ar: 'رجوع',
  };

  const menuLabel = {
    en: 'Menu',
    ar: 'القائمة',
  };

  return (
    <header
      className="flex h-14 items-center justify-between px-4"
      style={{ backgroundColor: 'transparent' }}
    >
      <button
        onClick={onBack}
        className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-black/5 active:bg-black/10"
        aria-label={backLabel[locale]}
      >
        <ArrowLeft
          className="h-5 w-5"
          style={{
            color: 'var(--text-primary)',
            transform: locale === 'ar' ? 'scaleX(-1)' : 'none',
          }}
        />
      </button>

      <div className="flex items-center gap-2">
        <div
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: 'var(--mode-active)' }}
        />
        <h1
          className="text-md font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          {title}
        </h1>
      </div>

      <button
        onClick={onMenu}
        className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-black/5 active:bg-black/10"
        aria-label={menuLabel[locale]}
      >
        <MoreVertical className="h-5 w-5" style={{ color: 'var(--text-primary)' }} />
      </button>
    </header>
  );
}
