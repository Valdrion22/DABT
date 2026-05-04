/**
 * Mode Selection Card
 * Premium card design with smooth interactions
 */

'use client';

import { useState } from 'react';
import type { ModeOption } from './types';
import { spacing, radius, transitions, shadows } from './styles';

interface ModeCardProps {
  mode: ModeOption;
  isArabic: boolean;
  onClick: () => void;
  disabled?: boolean;
  disabledReason?: string;
}

export function ModeCard({ mode, isArabic, onClick, disabled, disabledReason }: ModeCardProps) {
  const [isPressed, setIsPressed] = useState(false);
  const Icon = mode.icon;
  const title = isArabic ? mode.titleAr : mode.titleEn;
  const description = isArabic ? mode.descriptionAr : mode.descriptionEn;

  return (
    <button
      onClick={disabled ? undefined : onClick}
      onMouseDown={() => !disabled && setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      onTouchStart={() => !disabled && setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      disabled={disabled}
      style={{
        width: '100%',
        padding: spacing.lg,
        borderRadius: radius.lg,
        border: 'none',
        background: disabled ? 'var(--bg-surface)' : 'var(--bg-surface)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: `all ${transitions.normal}`,
        transform: isPressed ? 'scale(0.98)' : 'scale(1)',
        boxShadow: disabled ? shadows.sm : isPressed ? shadows.md : shadows.lg,
        position: 'relative',
        overflow: 'hidden',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {/* Subtle gradient overlay on hover */}
      {!disabled && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 100%)',
            opacity: 0,
            transition: `opacity ${transitions.normal}`,
            pointerEvents: 'none',
          }}
          className="hover-overlay"
        />
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: spacing.md,
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Icon with gradient background */}
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: radius.md,
            background: disabled ? 'var(--text-tertiary)' : mode.gradient,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: disabled ? 'none' : shadows.md,
          }}
        >
          <Icon size={24} color="white" strokeWidth={2} />
        </div>

        {/* Content */}
        <div
          style={{
            flex: 1,
            textAlign: isArabic ? 'right' : 'left',
            minWidth: 0,
          }}
        >
          <h3
            style={{
              fontSize: '18px',
              fontWeight: '600',
              color: disabled ? 'var(--text-tertiary)' : 'var(--text-primary)',
              margin: 0,
              marginBottom: '4px',
              lineHeight: '1.4',
            }}
          >
            {title}
          </h3>
          <p
            style={{
              fontSize: '14px',
              color: disabled ? 'var(--text-tertiary)' : 'var(--text-secondary)',
              margin: 0,
              lineHeight: '1.5',
            }}
          >
            {disabled && disabledReason ? disabledReason : description}
          </p>
        </div>

        {/* Arrow indicator or lock icon */}
        <div
          style={{
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-tertiary)',
            transform: isArabic && !disabled ? 'rotate(180deg)' : 'none',
            transition: `transform ${transitions.fast}`,
          }}
        >
          {disabled ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          ) : (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          )}
        </div>
      </div>

      {!disabled && (
        <style jsx>{`
          button:hover .hover-overlay {
            opacity: 1;
          }
        `}</style>
      )}
    </button>
  );
}
