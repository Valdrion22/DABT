/**
 * Student list button with count and percentage
 */

import { Users } from 'lucide-react';

interface ListButtonProps {
  count: number;
  total: number;
  percentage: number;
  onClick: () => void;
  disabled: boolean;
  locale: 'en' | 'ar';
}

export function ListButton({
  count,
  total,
  percentage,
  onClick,
  disabled,
  locale,
}: ListButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-2 rounded-[14px] px-6 py-3 text-white transition-transform disabled:cursor-not-allowed disabled:opacity-50 active:scale-98"
      style={{
        background: disabled
          ? 'var(--bg-muted)'
          : `linear-gradient(135deg, var(--mode-active) 0%, var(--mode-active) 100%)`,
        filter: disabled ? 'none' : 'brightness(0.92)',
        boxShadow: disabled ? 'none' : 'var(--mode-active-glow)',
        color: disabled ? 'var(--text-tertiary)' : 'white',
      }}
      aria-label={
        locale === 'en'
          ? `View student list, ${count} of ${total} present`
          : `عرض قائمة الطلاب، ${count} من ${total} حاضر`
      }
    >
      <Users className="h-5 w-5" />
      <span className="font-mono text-base font-semibold tabular-nums">
        {count}/{total}
      </span>
      <span className="text-base font-medium opacity-90">·</span>
      <span className="font-mono text-base font-semibold tabular-nums">
        {percentage}%
      </span>
    </button>
  );
}
