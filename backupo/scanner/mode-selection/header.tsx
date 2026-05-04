/**
 * Mode Selection Header
 * Clean, minimal header with back navigation
 */

'use client';

import { spacing, transitions } from './styles';

interface HeaderProps {
  isArabic: boolean;
  onBack: () => void;
}

export function Header({ isArabic, onBack }: HeaderProps) {
  return (
    <div
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        padding: `${spacing.md} ${spacing.lg}`,
        background: 'var(--bg-app)',
        borderBottom: '1px solid var(--border-subtle)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <button
        onClick={onBack}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: spacing.sm,
          padding: `${spacing.sm} 0`,
          background: 'none',
          border: 'none',
          color: 'var(--text-primary)',
          fontSize: '15px',
          fontWeight: '500',
          cursor: 'pointer',
          transition: `opacity ${transitions.fast}`,
        }}
        onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.7')}
        onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            transform: isArabic ? 'rotate(180deg)' : 'none',
            transition: `transform ${transitions.fast}`,
          }}
        >
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        <span>{isArabic ? 'رجوع' : 'Back'}</span>
      </button>
    </div>
  );
}
