/**
 * Animated Button Component
 * Modern, smooth animations with excellent UX
 */

'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AnimatedButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

const AnimatedButton = forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      iconPosition = 'left',
      fullWidth = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      relative inline-flex items-center justify-center
      font-bold transition-all duration-200
      focus:outline-none focus:ring-4 focus:ring-offset-2
      disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
      active:scale-95 hover:scale-105
      shadow-lg hover:shadow-xl rounded-xl
    `;

    const variantStyles = {
      primary: `
        bg-gradient-to-b from-purple-500 to-purple-600
        hover:from-purple-600 hover:to-purple-700
        text-white border-b-4 border-purple-700
        focus:ring-purple-300
        active:border-b-2 active:translate-y-0.5
      `,
      secondary: `
        bg-gradient-to-b from-gray-100 to-gray-200
        hover:from-gray-200 hover:to-gray-300
        text-gray-900 border-b-4 border-gray-400
        focus:ring-gray-300
        active:border-b-2 active:translate-y-0.5
      `,
      success: `
        bg-gradient-to-b from-green-500 to-green-600
        hover:from-green-600 hover:to-green-700
        text-white border-b-4 border-green-700
        focus:ring-green-300
        active:border-b-2 active:translate-y-0.5
      `,
      danger: `
        bg-gradient-to-b from-red-500 to-red-600
        hover:from-red-600 hover:to-red-700
        text-white border-b-4 border-red-700
        focus:ring-red-300
        active:border-b-2 active:translate-y-0.5
      `,
      ghost: `
        bg-transparent hover:bg-gray-100
        text-gray-700 hover:text-gray-900
        border-0 shadow-none hover:shadow-md
        focus:ring-gray-300
      `,
      outline: `
        bg-white hover:bg-gray-50
        text-purple-600 hover:text-purple-700
        border-2 border-purple-500 hover:border-purple-600
        border-b-4 border-b-purple-600
        focus:ring-purple-300
        active:border-b-2 active:translate-y-0.5
      `,
    };

    const sizeStyles = {
      sm: 'px-4 py-2 text-sm gap-1.5',
      md: 'px-6 py-3 text-base gap-2',
      lg: 'px-8 py-4 text-lg gap-2.5',
      xl: 'px-10 py-5 text-xl gap-3',
    };

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          loading && 'pointer-events-none',
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <Loader2 className="w-5 h-5 animate-spin" />
        )}
        
        {!loading && icon && iconPosition === 'left' && (
          <span className="flex-shrink-0">{icon}</span>
        )}
        
        {!loading && children && (
          <span className="flex-1">{children}</span>
        )}
        
        {!loading && icon && iconPosition === 'right' && (
          <span className="flex-shrink-0">{icon}</span>
        )}
      </button>
    );
  }
);

AnimatedButton.displayName = 'AnimatedButton';

export { AnimatedButton };
