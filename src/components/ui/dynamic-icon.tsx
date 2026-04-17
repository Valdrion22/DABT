/**
 * Dynamic Icon Component
 * Renders Lucide icons dynamically from icon name strings
 */

import { LucideIcon } from 'lucide-react';
import * as Icons from 'lucide-react';
import { cn } from '@/lib/utils';

interface DynamicIconProps {
  name: string;
  className?: string;
  size?: number;
}

/**
 * Convert kebab-case icon names to PascalCase for Lucide
 * e.g., "map-pin" -> "MapPin"
 */
function kebabToPascal(str: string): string {
  return str
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}

/**
 * Dynamically render a Lucide icon from a string name
 */
export function DynamicIcon({ name, className, size = 24 }: DynamicIconProps) {
  const iconName = kebabToPascal(name);
  const IconComponent = ((Icons as unknown) as Record<string, LucideIcon>)[iconName];

  if (!IconComponent) {
    console.warn(`Icon "${name}" (${iconName}) not found in lucide-react`);
    // Fallback to a default icon
    return <Icons.HelpCircle className={cn('text-zinc-400', className)} size={size} />;
  }

  return <IconComponent className={className} size={size} />;
}

/**
 * Get icon color class based on destination type
 */
export function getDestinationIconColor(destinationId: string): string {
  const colorMap: Record<string, string> = {
    bathroom: 'text-blue-600',
    library: 'text-purple-600',
    clinic: 'text-red-600',
    office: 'text-gray-600',
    'computer-lab': 'text-blue-600',
    'science-lab': 'text-purple-600',
    'art-room': 'text-pink-600',
    sports: 'text-green-600',
    'music-room': 'text-purple-600',
  };

  return colorMap[destinationId] || 'text-zinc-600';
}
