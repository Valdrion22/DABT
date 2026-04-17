import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UserProfileCardProps {
  /** User information to display */
  user: {
    name: string;
    role: string;
    avatarUrl?: string;
    isOnline?: boolean;
  };
  /** Visual variant of the card */
  variant?: 'compact' | 'full';
  /** Click handler for profile interaction */
  onClick?: () => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Reusable user profile card component
 * 
 * Features:
 * - Displays user name, role, and avatar
 * - Optional online status indicator
 * - Two variants: compact (mobile) and full (desktop)
 * - Hover effects and transitions
 * - Accessible button with proper ARIA labels
 * 
 * @example
 * ```tsx
 * <UserProfileCard 
 *   user={{ name: 'محمد أحمد', role: 'Teacher', isOnline: true }}
 *   variant="full"
 *   onClick={() => console.log('Profile clicked')}
 * />
 * ```
 */
export function UserProfileCard({ 
  user, 
  variant = 'full', 
  onClick,
  className 
}: UserProfileCardProps) {
  // Determine which chevron icon to show based on variant
  const ChevronIcon = variant === 'full' ? ChevronDown : ChevronRight;

  return (
    <button 
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 p-3 rounded-xl',
        'bg-gradient-to-br from-purple-50 to-white',
        'border border-purple-200/60 hover:border-purple-300',
        'hover:shadow-lg hover:shadow-purple-100/50 transition-all group',
        'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:ring-offset-2',
        className
      )}
      aria-label={`User profile: ${user.name}, ${user.role}`}
      type="button"
    >
      {/* Avatar with online status */}
      <div className="relative shrink-0">
        {user.avatarUrl ? (
          <img 
            src={user.avatarUrl} 
            alt={`${user.name}'s avatar`}
            className="w-10 h-10 rounded-full ring-2 ring-purple-200 object-cover"
          />
        ) : (
          // Fallback gradient avatar when no image provided
          <div 
            className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-purple-500 ring-2 ring-purple-200 shadow-md"
            aria-hidden="true"
          />
        )}
        
        {/* Online status indicator - RTL-aware positioning */}
        {user.isOnline && (
          <div 
            className="absolute -bottom-0.5 -end-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white shadow-sm"
            aria-label="Online"
            role="status"
          />
        )}
      </div>
      
      {/* User information */}
      <div className="flex-1 min-w-0 text-start">
        <p className="text-sm font-semibold text-zinc-900 truncate">
          {user.name}
        </p>
        <p className="text-xs text-zinc-500 truncate">
          {user.role}
        </p>
      </div>
      
      {/* Chevron indicator with hover effect */}
      <ChevronIcon 
        className={cn(
          'w-4 h-4 transition-colors shrink-0',
          variant === 'full' 
            ? 'text-zinc-400 group-hover:text-zinc-600'
            : 'text-zinc-400 group-hover:text-purple-600'
        )}
        aria-hidden="true"
      />
    </button>
  );
}
