/**
 * Interactive Card Component
 * Smooth animations and modern design
 */

'use client';

import { forwardRef, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface InteractiveCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'bordered' | 'glass' | 'gradient';
  hover?: boolean;
  glow?: boolean;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

const InteractiveCard = forwardRef<HTMLDivElement, InteractiveCardProps>(
  (
    {
      className,
      variant = 'default',
      hover = false,
      glow = false,
      interactive = false,
      padding = 'md',
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      relative rounded-2xl transition-all duration-300
      ${interactive ? 'cursor-pointer' : ''}
    `;

    const variantStyles = {
      default: `
        bg-white border border-gray-200
        ${hover ? 'hover:shadow-xl hover:-translate-y-1' : ''}
      `,
      elevated: `
        bg-white shadow-lg
        ${hover ? 'hover:shadow-2xl hover:-translate-y-2' : ''}
      `,
      bordered: `
        bg-white border-2 border-gray-300
        ${hover ? 'hover:border-purple-500 hover:shadow-lg' : ''}
      `,
      glass: `
        bg-white/80 backdrop-blur-md border border-white/20
        ${hover ? 'hover:bg-white/90 hover:shadow-xl' : ''}
      `,
      gradient: `
        bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50
        border border-purple-200
        ${hover ? 'hover:shadow-xl hover:-translate-y-1' : ''}
      `,
    };

    const paddingStyles = {
      none: '',
      sm: 'p-3',
      md: 'p-6',
      lg: 'p-8',
      xl: 'p-10',
    };

    const glowStyles = glow
      ? 'before:absolute before:inset-0 before:rounded-2xl before:bg-gradient-to-r before:from-purple-500 before:to-blue-500 before:opacity-0 hover:before:opacity-20 before:blur-xl before:transition-opacity before:-z-10'
      : '';

    return (
      <div
        ref={ref}
        className={cn(
          baseStyles,
          variantStyles[variant],
          paddingStyles[padding],
          glowStyles,
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

InteractiveCard.displayName = 'InteractiveCard';

export { InteractiveCard };
