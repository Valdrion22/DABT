/**
 * Button Variant System
 * Centralized button styling using class-variance-authority
 * 
 * Benefits:
 * - Single source of truth for button styles
 * - Type-safe variant selection
 * - Easy to maintain and extend
 * - Consistent styling across the app
 */

import { cva, type VariantProps } from 'class-variance-authority';

/**
 * Icon button variants for header actions
 * Used in: DashboardHeader, navigation, toolbars
 */
export const iconButtonVariants = cva(
  // Base styles - applied to all variants
  [
    'p-2.5 rounded-xl bg-white',
    'border-2 border-slate-200',
    'transition-all duration-300',
    'icon-hover',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
  ],
  {
    variants: {
      variant: {
        primary: [
          'hover:border-primary',
          'hover:bg-primary-dim',
          'hover:shadow-primary-glow',
          'focus:ring-primary',
        ],
        secondary: [
          'hover:border-secondary',
          'hover:bg-secondary-dim',
          'hover:shadow-secondary-glow',
          'focus:ring-secondary',
        ],
        info: [
          'hover:border-accent-blue',
          'hover:bg-info-dim',
          'hover:shadow-rainbow',
          'focus:ring-accent-blue',
        ],
        success: [
          'hover:border-success',
          'hover:bg-success-dim',
          'hover:shadow-success-glow',
          'focus:ring-success',
        ],
      },
      size: {
        sm: 'p-2',
        md: 'p-2.5',
        lg: 'p-3',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

/**
 * Primary action button variants (Duolingo-style)
 * Used in: QuickActions, forms, CTAs
 */
export const actionButtonVariants = cva(
  // Base styles
  [
    'flex items-center justify-center gap-3',
    'rounded-2xl',
    'font-bold text-base',
    'transition-all duration-300',
    'icon-hover',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
  ],
  {
    variants: {
      variant: {
        // Duolingo-style 3D button (primary)
        primary: [
          'btn-duolingo-primary',
          'text-white',
          'focus:ring-primary',
        ],
        // Duolingo-style 3D button (success)
        success: [
          'btn-duolingo',
          'text-white',
          'focus:ring-success',
        ],
        // Secondary outline button
        secondary: [
          'bg-white',
          'border-2 border-slate-200',
          'text-slate-700',
          'hover:bg-slate-50',
          'hover:shadow-md',
          'active:scale-[0.98]',
          'focus:ring-slate-400',
        ],
        // Ghost button
        ghost: [
          'bg-transparent',
          'text-slate-700',
          'hover:bg-slate-100',
          'active:scale-[0.98]',
          'focus:ring-slate-400',
        ],
      },
      size: {
        sm: 'h-12 px-4 text-sm',
        md: 'h-14 px-6 text-base',
        lg: 'h-16 px-8 text-lg',
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-auto',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
    },
  }
);

/**
 * Card action button variants
 * Used in: ActionCard, quick links
 */
export const cardButtonVariants = cva(
  // Base styles
  [
    'flex flex-col items-center justify-center gap-3',
    'bg-white rounded-[var(--radius-lg)]',
    'border-2 border-slate-200',
    'shadow-sm',
    'transition-all duration-300',
    'group',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
  ],
  {
    variants: {
      variant: {
        primary: [
          'hover:border-primary',
          'hover:shadow-primary-glow',
          'hover:-translate-y-1',
          'focus:ring-primary',
        ],
        secondary: [
          'hover:border-secondary',
          'hover:shadow-secondary-glow',
          'hover:-translate-y-1',
          'focus:ring-secondary',
        ],
        neutral: [
          'hover:border-slate-300',
          'hover:shadow-md',
          'hover:-translate-y-1',
          'focus:ring-slate-400',
        ],
      },
      size: {
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

// Export types for use in components
export type IconButtonVariants = VariantProps<typeof iconButtonVariants>;
export type ActionButtonVariants = VariantProps<typeof actionButtonVariants>;
export type CardButtonVariants = VariantProps<typeof cardButtonVariants>;
