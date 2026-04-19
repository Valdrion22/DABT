/**
 * Animation System
 * 
 * Apple/Notion-quality animations using Framer Motion
 * All animations should feel natural, purposeful, and performant
 * 
 * @version 1.0.0
 */

import { Variants, Transition } from 'framer-motion';
import { designTokens } from './tokens';

/**
 * Standard Transitions
 * Pre-configured transitions for consistency
 */
export const transitions = {
  // Fast, snappy interactions (buttons, toggles)
  fast: {
    duration: designTokens.animation.duration.fast / 1000,
    ease: [0.4, 0.0, 0.2, 1], // Apple standard
  } as Transition,

  // Standard UI transitions (cards, modals)
  standard: {
    duration: designTokens.animation.duration.base / 1000,
    ease: [0.4, 0.0, 0.2, 1],
  } as Transition,

  // Smooth, elegant transitions (page transitions)
  smooth: {
    duration: designTokens.animation.duration.slow / 1000,
    ease: [0.4, 0.0, 0.2, 1],
  } as Transition,

  // Spring physics (playful interactions)
  spring: {
    type: 'spring',
    stiffness: 300,
    damping: 30,
  } as Transition,

  // Bouncy spring (success states, celebrations)
  springBouncy: {
    type: 'spring',
    stiffness: 400,
    damping: 25,
  } as Transition,

  // Gentle spring (smooth, natural)
  springGentle: {
    type: 'spring',
    stiffness: 200,
    damping: 35,
  } as Transition,
};

/**
 * Fade Animations
 */
export const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

/**
 * Slide Animations
 */
export const slideUpVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

export const slideDownVariants: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 10 },
};

export const slideLeftVariants: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -10 },
};

export const slideRightVariants: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 10 },
};

/**
 * Scale Animations
 */
export const scaleVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
};

export const scaleUpVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.9 },
};

/**
 * Number Counter Animation
 * Smooth number transitions (like Apple's metrics)
 */
export const numberVariants: Variants = {
  hidden: { opacity: 0, scale: 1.2, y: -10 },
  visible: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: transitions.springGentle,
  },
};

/**
 * List Stagger Animation
 * Sequential reveal of list items
 */
export const listContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

export const listItemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: transitions.standard,
  },
};

/**
 * Card Hover Animation
 * Subtle lift effect on hover
 */
export const cardHoverVariants: Variants = {
  rest: { 
    scale: 1, 
    y: 0,
    boxShadow: designTokens.shadows.sm,
  },
  hover: { 
    scale: 1.02, 
    y: -4,
    boxShadow: designTokens.shadows.lg,
    transition: transitions.fast,
  },
  tap: { 
    scale: 0.98,
    transition: transitions.fast,
  },
};

/**
 * Button Press Animation
 * Satisfying tactile feedback
 */
export const buttonVariants: Variants = {
  rest: { scale: 1 },
  hover: { 
    scale: 1.05,
    transition: transitions.fast,
  },
  tap: { 
    scale: 0.95,
    transition: transitions.fast,
  },
};

/**
 * Modal/Dialog Animations
 * Backdrop + content animation
 */
export const modalBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: transitions.standard,
  },
  exit: { 
    opacity: 0,
    transition: transitions.fast,
  },
};

export const modalContentVariants: Variants = {
  hidden: { 
    opacity: 0, 
    scale: 0.95,
    y: 20,
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    y: 0,
    transition: transitions.spring,
  },
  exit: { 
    opacity: 0, 
    scale: 0.95,
    y: 10,
    transition: transitions.fast,
  },
};

/**
 * Drawer/Sheet Animations
 * Slide from edge
 */
export const drawerVariants: Variants = {
  hidden: { x: '100%' },
  visible: { 
    x: 0,
    transition: transitions.smooth,
  },
  exit: { 
    x: '100%',
    transition: transitions.standard,
  },
};

/**
 * Toast/Notification Animations
 */
export const toastVariants: Variants = {
  hidden: { 
    opacity: 0, 
    y: -20,
    scale: 0.95,
  },
  visible: { 
    opacity: 1, 
    y: 0,
    scale: 1,
    transition: transitions.springBouncy,
  },
  exit: { 
    opacity: 0, 
    y: -10,
    scale: 0.95,
    transition: transitions.fast,
  },
};

/**
 * Skeleton Loading Animation
 * Shimmer effect
 */
export const shimmerVariants: Variants = {
  initial: { backgroundPosition: '-200% 0' },
  animate: {
    backgroundPosition: '200% 0',
    transition: {
      duration: 1.5,
      ease: 'linear',
      repeat: Infinity,
    },
  },
};

/**
 * Progress Bar Animation
 */
export const progressVariants: Variants = {
  initial: { scaleX: 0, originX: 0 },
  animate: (progress: number) => ({
    scaleX: progress / 100,
    transition: transitions.smooth,
  }),
};

/**
 * Pulse Animation
 * For live indicators
 */
export const pulseVariants: Variants = {
  initial: { scale: 1, opacity: 1 },
  animate: {
    scale: [1, 1.2, 1],
    opacity: [1, 0.7, 1],
    transition: {
      duration: 2,
      ease: 'easeInOut',
      repeat: Infinity,
    },
  },
};

/**
 * Page Transition Variants
 * For route changes
 */
export const pageVariants: Variants = {
  initial: { 
    opacity: 0,
    y: 20,
  },
  enter: { 
    opacity: 1,
    y: 0,
    transition: transitions.smooth,
  },
  exit: { 
    opacity: 0,
    y: -20,
    transition: transitions.standard,
  },
};

/**
 * Stagger Configuration
 * For sequential animations
 */
export const staggerConfig = {
  fast: {
    staggerChildren: 0.03,
    delayChildren: 0.05,
  },
  standard: {
    staggerChildren: 0.05,
    delayChildren: 0.1,
  },
  slow: {
    staggerChildren: 0.1,
    delayChildren: 0.15,
  },
};

/**
 * Layout Animation Config
 * For smooth layout shifts
 */
export const layoutTransition: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
};

/**
 * Gesture Animations
 * For drag, swipe interactions
 */
export const dragConstraints = {
  top: 0,
  bottom: 0,
  left: 0,
  right: 0,
};

export const swipeConfig = {
  threshold: 50,
  velocity: 500,
};

/**
 * Accessibility: Respect user preferences
 */
export function getReducedMotionTransition(transition: Transition): Transition {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return { duration: 0.01 };
  }
  return transition;
}

/**
 * Helper: Create staggered children animation
 */
export function createStaggerContainer(
  staggerDelay: number = 0.05,
  delayChildren: number = 0.1
): Variants {
  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
        delayChildren,
      },
    },
  };
}

/**
 * Helper: Create custom slide animation
 */
export function createSlideVariant(
  direction: 'up' | 'down' | 'left' | 'right',
  distance: number = 20
): Variants {
  const axis = direction === 'up' || direction === 'down' ? 'y' : 'x';
  const value = direction === 'up' || direction === 'left' ? distance : -distance;

  return {
    hidden: { opacity: 0, [axis]: value },
    visible: { opacity: 1, [axis]: 0 },
    exit: { opacity: 0, [axis]: -value / 2 },
  };
}
