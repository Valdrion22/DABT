/**
 * Done button with success styling
 */

import { Check } from 'lucide-react';

interface DoneButtonProps {
  onClick: () => void;
  disabled: boolean;
  locale: 'en' | 'ar';
}

export function DoneButton({ onClick, disabled, locale }: DoneButtonProps) {
  const text = {
    en: 'Done',
    ar: 'تم',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-2 rounded-[14px] px-6 py-3 text-white transition-transform disabled:cursor-not-allowed disabled:opacity-50 active:scale-98"
      style={{
        background: disabled
          ? 'var(--bg-muted)'
          : 'linear-gradient(135deg, var(--success-500) 0%, var(--success-500) 100%)',
        filter: disabled ? 'none' : 'brightness(0.92)',
        boxShadow: disabled ? 'none' : '0 0 40px rgba(16, 185, 129, 0.28)',
        color: disabled ? 'var(--text-tertiary)' : 'white',
      }}
      aria-disabled={disabled}
    >
      <Check className="h-5 w-5" />
      <span className="text-base font-semibold">{text[locale]}</span>
    </button>
  );
}
