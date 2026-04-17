/**
 * Floating Icons Component - IMPROVED VERSION
 * 
 * Decorative animated icons that float in the background of the hero section.
 * School-themed icons with subtle animations for visual interest.
 * 
 * Improvements:
 * - Deterministic rendering (SSR-safe with seeded random)
 * - Extracted magic numbers to constants
 * - Memoized for performance
 * - Proper prop validation
 * - Uses Tailwind animations (defined in globals.css)
 * - Better accessibility with SVG icons
 */

'use client';

import { memo, useMemo } from 'react';
import { 
  BookOpen, 
  GraduationCap, 
  Pencil, 
  FileText, 
  School, 
  Star, 
  CheckCircle, 
  BarChart 
} from 'lucide-react';

// Configuration constants - extracted from inline magic numbers
const ICON_CONFIG = {
  SIZE_MIN: 30,
  SIZE_RANGE: 20,
  POSITION_MIN: 10,
  POSITION_RANGE: 80,
  DELAY_MAX: 5,
  DURATION_MIN: 15,
  DURATION_RANGE: 10,
  OPACITY_MIN: 0.05,
  OPACITY_RANGE: 0.15,
  BLUR_AMOUNT: '0.5px',
  MAX_COUNT: 20,
  MIN_COUNT: 0,
  DEFAULT_SEED: 42,
} as const;

// School-themed icons using lucide-react for consistency and accessibility
const SCHOOL_ICONS = [
  BookOpen,
  Pencil,
  GraduationCap,
  FileText,
  School,
  Star,
  CheckCircle,
  BarChart,
] as const;

interface FloatingIcon {
  id: string;
  IconComponent: typeof SCHOOL_ICONS[number];
  size: number;
  top: string;
  left: string;
  delay: number;
  duration: number;
  opacity: number;
}

interface FloatingIconsProps {
  /** Number of floating icons to display (0-20) */
  count?: number;
  /** Whether animations are enabled */
  animate?: boolean;
  /** Random seed for deterministic generation (ensures SSR consistency) */
  seed?: number;
}

/**
 * Seeded pseudo-random number generator for deterministic rendering.
 * Ensures server and client render the same output, preventing hydration mismatches.
 * 
 * @param seed - Seed value for random generation
 * @returns Pseudo-random number between 0 and 1
 */
function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

/**
 * Generate floating icon configurations with deterministic randomization.
 * 
 * Uses seeded random to ensure consistent rendering between server and client,
 * preventing hydration mismatches in Next.js SSR.
 * 
 * @param count - Number of icons to generate
 * @param seed - Random seed for deterministic generation
 * @returns Array of floating icon configurations
 * 
 * @example
 * ```typescript
 * const icons = generateFloatingIcons(8, 42);
 * // Always returns same 8 icons with same properties
 * ```
 */
function generateFloatingIcons(count: number, seed: number): FloatingIcon[] {
  const icons: FloatingIcon[] = [];
  let currentSeed = seed;
  
  for (let i = 0; i < count; i++) {
    // Random icon selection (not modulo pattern for better variety)
    const iconIndex = Math.floor(
      seededRandom(currentSeed++) * SCHOOL_ICONS.length
    );
    
    icons.push({
      id: `icon-${i}`,
      IconComponent: SCHOOL_ICONS[iconIndex],
      size: seededRandom(currentSeed++) * ICON_CONFIG.SIZE_RANGE + ICON_CONFIG.SIZE_MIN,
      top: `${seededRandom(currentSeed++) * ICON_CONFIG.POSITION_RANGE + ICON_CONFIG.POSITION_MIN}%`,
      left: `${seededRandom(currentSeed++) * ICON_CONFIG.POSITION_RANGE + ICON_CONFIG.POSITION_MIN}%`,
      delay: seededRandom(currentSeed++) * ICON_CONFIG.DELAY_MAX,
      duration: seededRandom(currentSeed++) * ICON_CONFIG.DURATION_RANGE + ICON_CONFIG.DURATION_MIN,
      opacity: seededRandom(currentSeed++) * ICON_CONFIG.OPACITY_RANGE + ICON_CONFIG.OPACITY_MIN,
    });
  }
  
  return icons;
}

/**
 * Floating decorative icons component.
 * 
 * Renders school-themed icons that float gently in the background.
 * Memoized to prevent unnecessary re-renders when parent updates.
 */
export const FloatingIcons = memo(function FloatingIcons({ 
  count = 8, 
  animate = true,
  seed = ICON_CONFIG.DEFAULT_SEED,
}: FloatingIconsProps) {
  // Validate and clamp count to safe range
  const validCount = Math.max(
    ICON_CONFIG.MIN_COUNT, 
    Math.min(ICON_CONFIG.MAX_COUNT, count)
  );
  
  // Warn in development if count was adjusted
  if (process.env.NODE_ENV === 'development' && count !== validCount) {
    console.warn(
      `[FloatingIcons] Count ${count} out of range [${ICON_CONFIG.MIN_COUNT}-${ICON_CONFIG.MAX_COUNT}], clamped to ${validCount}`
    );
  }
  
  // Generate icons with deterministic randomization (SSR-safe)
  const icons = useMemo(() => {
    try {
      return generateFloatingIcons(validCount, seed);
    } catch (error) {
      console.error('[FloatingIcons] Generation failed:', error);
      return []; // Graceful degradation
    }
  }, [validCount, seed]);
  
  // Don't render if no icons (graceful degradation)
  if (icons.length === 0) {
    return null;
  }

  return (
    <div 
      className="absolute inset-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
      role="presentation"
    >
      {icons.map((icon) => {
        const Icon = icon.IconComponent;
        
        return (
          <div
            key={icon.id}
            data-testid="floating-icon"
            className={animate ? 'animate-float-gentle' : ''}
            style={{
              position: 'absolute',
              top: icon.top,
              left: icon.left,
              width: `${icon.size}px`,
              height: `${icon.size}px`,
              opacity: icon.opacity,
              animationDelay: `${icon.delay}s`,
              animationDuration: `${icon.duration}s`,
              filter: `blur(${ICON_CONFIG.BLUR_AMOUNT})`,
              willChange: animate ? 'transform' : 'auto',
            }}
          >
            <Icon 
              className="w-full h-full text-white"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>
        );
      })}
    </div>
  );
});

// Export for testing
export { generateFloatingIcons, seededRandom, ICON_CONFIG };
