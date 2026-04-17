/**
 * Decorative blob shape SVG component
 * Used for background decoration in hero sections
 */

import { cn } from '@/lib/utils';

interface BlobShapeProps {
  variant?: 'primary' | 'secondary';
  className?: string;
}

/**
 * Organic blob shape for decorative backgrounds
 * @param variant - Shape variant (primary or secondary)
 * @param className - Additional CSS classes
 */
export function BlobShape({ variant = 'primary', className }: BlobShapeProps) {
  const paths = {
    primary:
      'M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.6,90,-16.3,88.5,-0.9C87,14.6,81.4,29.2,73.1,42.2C64.8,55.2,53.8,66.6,40.3,73.8C26.8,81,10.8,84,-5.6,83.3C-22,82.6,-44,78.2,-59.4,68.4C-74.8,58.6,-83.6,43.4,-87.8,26.8C-92,10.2,-91.6,-7.8,-86.4,-24.2C-81.2,-40.6,-71.2,-55.4,-58.1,-63.2C-45,-71,-29,-71.8,-13.8,-75.6C1.4,-79.4,30.6,-83.6,44.7,-76.4Z',
    secondary:
      'M39.5,-65.5C51.4,-58.1,61.3,-47.3,68.5,-34.8C75.7,-22.3,80.2,-8.1,79.8,6.1C79.4,20.3,74.1,34.5,65.3,46.2C56.5,57.9,44.2,67.1,30.4,72.8C16.6,78.5,1.3,80.7,-14.3,79.3C-29.9,77.9,-45.8,72.9,-58.7,63.5C-71.6,54.1,-81.5,40.3,-85.8,24.8C-90.1,9.3,-88.8,-7.9,-82.7,-23.2C-76.6,-38.5,-65.7,-51.9,-52.4,-58.8C-39.1,-65.7,-23.4,-66.1,-8.8,-64.8C5.8,-63.5,27.6,-72.9,39.5,-65.5Z',
  };

  return (
    <svg
      className={cn('w-64 h-64', className)}
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d={paths[variant]}
        transform="translate(100 100)"
      />
    </svg>
  );
}
