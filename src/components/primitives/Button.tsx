/**
 * Button Primitive
 * 
 * World-class button component following Apple/Notion design standards
 * Fully accessible, animated, and composable
 * 
 * @version 1.0.0
 */

'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { designTokens } from '@/lib/design-system/tokens';
import { buttonVariants, transitions } from '@/lib/design-system/animations';
import { cn } from '@/lib/utils';

/**
 * Button Variants
 */
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'className' | 'ref'> {
  /** Visual variant */
  variant?: ButtonVariant;
  /** Size variant */
  size?: ButtonSize;
  /** Loading state */
  loading?: boolean;
  /** Full width */
  fullWidth?: boolean;
  /** Icon before text */
  leftIcon?: React.ReactNode;
  /** Icon after text */
  rightIcon?: React.ReactNode;
  /** Custom className */
  className?: string;
  /** Children */
  children?: React.ReactNode;
}

/**
 * Variant Styles
 */
const variantStyles: Record<ButtonVariant, string> = {
  primary: cn(
    'bg-gradient-to-b from-purple-600 to-purple-700',
    'text-white font-semibold',
    'shadow-lg shadow-purple-500/30',
    'hover:shadow-xl hover:shadow-purple-500/40',
    'active:shadow-md',
    'border border-purple-700/20',
    'disabled:from-slate-300 disabled:to-slate-400',
    'disabled:shadow-none disabled:border-slate-400/20'
  ),
  secondary: cn(
    'bg-gradient-to-b from-slate-100 to-slate-200',
    'text-slate-900 font-semibold',
    'shadow-sm',
    'hover:shadow-md',
    'active:shadow-sm',
    'border border-slate-300/50',
    'disabled:from-slate-100 disabled:to-slate-100',
    'disabled:text-slate-400 disabled:shadow-none'
  ),
  outline: cn(
    'bg-white',
    'text-slate-700 font-medium',
    'border-2 border-slate-300',
    'hover:border-slate-400 hover:bg-slate-50',
    'active:bg-slate-100',
    'disabled:bg-slate-50 disabled:text-slate-400',
    'disabled:border-slate-200'
  ),
  ghost: cn(
    'bg-transparent',
    'text-slate-700 font-medium',
    'hover:bg-slate-100',
    'active:bg-slate-200',
    'disabled:text-slate-400 disabled:bg-transparent'
  ),
  danger: cn(
    'bg-gradient-to-b from-red-600 to-red-700',
    'text-white font-semibold',
    'shadow-lg shadow-red-500/30',
    'hover:shadow-xl hover:shadow-red-500/40',
    'active:shadow-md',
    'border border-red-700/20',
    'disabled:from-slate-300 disabled:to-slate-400',
    'disabled:shadow-none disabled:border-slate-400/20'
  ),
};

/**
 * Size Styles
 */
const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm gap-1.5',
  md: 'h-11 px-4 text-base gap-2',
  lg: 'h-14 px-6 text-lg gap-2.5',
};

/**
 * Button Component
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      className,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        variants={buttonVariants}
        initial="rest"
        whileHover={!isDisabled ? 'hover' : undefined}
        whileTap={!isDisabled ? 'tap' : undefined}
        transition={transitions.fast}
        disabled={isDisabled}
        className={cn(
          // Base styles
          'inline-flex items-center justify-center',
          'rounded-xl',
          'transition-all duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2',
          'disabled:cursor-not-allowed disabled:opacity-60',
          // Variant styles
          variantStyles[variant],
          // Size styles
          sizeStyles[size],
          // Full width
          fullWidth && 'w-full',
          // Custom className
          className
        )}
        {...props}
      >
        {/* Left Icon */}
        {leftIcon && !loading && (
          <span className="flex-shrink-0">{leftIcon}</span>
        )}

        {/* Loading Spinner */}
        {loading && (
          <Loader2 
            className={cn(
              'animate-spin flex-shrink-0',
              size === 'sm' && 'w-4 h-4',
              size === 'md' && 'w-5 h-5',
              size === 'lg' && 'w-6 h-6'
            )} 
          />
        )}

        {/* Children */}
        {children && (
          <span className="truncate">{children}</span>
        )}

        {/* Right Icon */}
        {rightIcon && !loading && (
          <span className="flex-shrink-0">{rightIcon}</span>
        )}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

/**
 * Icon Button Variant
 * Square button for icons only
 */
interface IconButtonProps extends Omit<ButtonProps, 'leftIcon' | 'rightIcon' | 'children'> {
  icon: React.ReactNode;
  'aria-label': string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon, size = 'md', className, ...props }, ref) => {
    const sizeClasses = {
      sm: 'w-9 h-9',
      md: 'w-11 h-11',
      lg: 'w-14 h-14',
    };

    return (
      <Button
        ref={ref}
        size={size}
        className={cn(
          'p-0',
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {icon}
      </Button>
    );
  }
);

IconButton.displayName = 'IconButton';
