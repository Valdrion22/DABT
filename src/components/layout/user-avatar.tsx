/**
 * User Avatar Component
 * Displays user avatar with fallback to initials
 * Supports online status indicator
 */

import { useState, memo } from 'react';
import { cn } from '@/lib/utils';
import type { UserAvatarData } from '@/lib/types/user';

interface UserAvatarProps {
  /** User data */
  user: UserAvatarData;
  /** Avatar size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Show online status indicator */
  showOnlineIndicator?: boolean;
  /** Whether user is online (only shown if showOnlineIndicator is true) */
  isOnline?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Get user initials from full name
 * Handles edge cases: empty strings, single names, special characters
 * 
 * @param name - Full name (Arabic or English)
 * @returns Two-letter initials (uppercase)
 * 
 * @example
 * getUserInitials('محمد أحمد') // 'مأ'
 * getUserInitials('John Doe') // 'JD'
 * getUserInitials('John') // 'JO'
 * getUserInitials('') // '??'
 * getUserInitials('   ') // '??'
 */
function getUserInitials(name: string): string {
  // Handle empty or whitespace-only names
  const trimmedName = name.trim();
  if (!trimmedName) {
    return '??';
  }

  // Split by whitespace and filter empty strings
  const words = String(trimmedName).split(/\s+/).filter(word => word.length > 0);
  
  if (words.length === 0) {
    return '??';
  }
  
  if (words.length === 1) {
    // Single name: take first two characters
    const singleName = words[0];
    return singleName.length >= 2
      ? singleName.slice(0, 2).toUpperCase()
      : (singleName[0] + singleName[0]).toUpperCase();
  }
  
  // Multiple names: take first letter of first two words
  return (words[0][0] + words[1][0]).toUpperCase();
}

/**
 * Reusable avatar component with automatic fallback to initials
 * Handles image loading errors gracefully
 * Memoized to prevent unnecessary re-renders
 */
export const UserAvatar = memo(function UserAvatar({ 
  user, 
  size = 'md',
  showOnlineIndicator = false,
  isOnline = false,
  className
}: UserAvatarProps) {
  const [imageError, setImageError] = useState(false);

  // Size configuration
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  const indicatorSizes = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-3.5 h-3.5',
  };

  // Show initials if no avatar URL or image failed to load
  const showInitials = !user.avatarUrl || imageError;

  return (
    <div className={cn("relative shrink-0", className)}>
      {showInitials ? (
        <div 
          className={cn(
            sizeClasses[size],
            "rounded-full bg-gradient-to-br from-purple-600 to-purple-500",
            "flex items-center justify-center text-white font-bold ring-2 ring-purple-100"
          )}
          aria-label={`${user.name} avatar`}
        >
          {getUserInitials(user.name)}
        </div>
      ) : (
        <img
          src={user.avatarUrl}
          alt={`${user.name} avatar`}
          onError={() => setImageError(true)}
          className={cn(
            sizeClasses[size],
            "rounded-full object-cover ring-2 ring-purple-100"
          )}
        />
      )}
      
      {/* Online status indicator */}
      {showOnlineIndicator && (
        <div 
          className={cn(
            indicatorSizes[size],
            "absolute -bottom-0.5 -end-0.5 rounded-full border-2 border-white",
            isOnline ? "bg-green-500" : "bg-zinc-300"
          )}
          aria-label={isOnline ? "Online" : "Offline"}
          role="status"
        />
      )}
    </div>
  );
});
