/**
 * Mode Selection Title Section
 * Clear, focused messaging
 */

'use client';

import { spacing } from './styles';

interface TitleProps {
  isArabic: boolean;
}

export function Title({ isArabic }: TitleProps) {
  return (
    <div
      style={{
        textAlign: 'center',
        marginBottom: spacing.xl,
      }}
    >
      <h1
        style={{
          fontSize: '28px',
          fontWeight: '700',
          color: 'var(--text-primary)',
          margin: 0,
          marginBottom: spacing.sm,
          letterSpacing: '-0.02em',
        }}
      >
        {isArabic ? 'اختر نوع المسح' : 'Choose Scanner Mode'}
      </h1>
      <p
        style={{
          fontSize: '15px',
          color: 'var(--text-secondary)',
          margin: 0,
          fontWeight: '400',
        }}
      >
        {isArabic ? 'ماذا تريد أن تفعل؟' : 'What would you like to do?'}
      </p>
    </div>
  );
}
