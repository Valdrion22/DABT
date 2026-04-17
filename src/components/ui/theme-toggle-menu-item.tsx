/**
 * Theme Toggle Menu Item Component
 * Reusable menu item for toggling between light and dark mode
 * 
 * Features:
 * - Visual toggle switch
 * - Icon changes based on mode
 * - Accessible with proper ARIA labels
 * - Smooth animations
 */

import { memo } from 'react';
import { Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ThemeToggleMenuItemProps {
  /** Whether dark mode is currently enabled */
  isDarkMode: boolean;
  /** Callback when toggle is clicked */
  onToggle: () => void;
  /** Optional disabled state */
  disabled?: boolean;
}

/**
 * Menu item with toggle switch for theme selection
 * Displays sun icon for light mode, moon icon for dark mode
 */
export const ThemeToggleMenuItem = memo(function ThemeToggleMenuItem({ 
  isDarkMode, 
  onToggle,
  disabled = false,
}: ThemeToggleMenuItemProps) {
  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-2.5 text-sm text-zinc-700",
        "hover:bg-zinc-50 transition-colors",
        "focus:outline-none focus:bg-zinc-100",
        disabled && "opacity-50 cursor-not-allowed"
      )}
      role="menuitem"
      tabIndex={0}
      aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
    >
      {/* Mode Icon */}
      {isDarkMode ? (
        <Moon className="w-4 h-4 text-zinc-500" aria-hidden="true" />
      ) : (
        <Sun className="w-4 h-4 text-zinc-500" aria-hidden="true" />
      )}
      
      {/* Label */}
      <span className="flex-1 text-start">
        {isDarkMode ? 'Light Mode' : 'Dark Mode'}
      </span>
      
      {/* Toggle Switch */}
      <div
        className={cn(
          "w-9 h-5 rounded-full transition-colors",
          isDarkMode ? "bg-purple-600" : "bg-zinc-300"
        )}
        aria-hidden="true"
      >
        <div
          className={cn(
            "w-4 h-4 rounded-full bg-white shadow-sm transition-transform mt-0.5",
            isDarkMode ? "translate-x-4 ms-0.5" : "translate-x-0.5"
          )}
        />
      </div>
    </button>
  );
});
