/**
 * Sidebar Dark Mode Toggle Component
 * Renders different UI based on sidebar expanded/collapsed state
 */

import { Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarDarkModeToggleProps {
  /** Whether dark mode is currently enabled */
  isDarkMode: boolean;
  /** Callback when toggle is clicked */
  onToggle: () => void;
  /** Whether sidebar is expanded */
  isExpanded: boolean;
}

/**
 * Dark mode toggle that adapts to sidebar state
 * Shows full toggle with icons when expanded, single icon when collapsed
 */
export function SidebarDarkModeToggle({ 
  isDarkMode, 
  onToggle, 
  isExpanded 
}: SidebarDarkModeToggleProps) {
  // Expanded state: Show full toggle with sun/moon icons
  if (isExpanded) {
    return (
      <div className="flex items-center justify-center gap-2 mb-4">
        <Sun className="w-4 h-4 text-zinc-400" aria-hidden="true" />
        <button
          onClick={onToggle}
          className={cn(
            "relative inline-flex h-7 w-12 items-center rounded-full transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2",
            isDarkMode ? "bg-purple-600" : "bg-orange-400"
          )}
          role="switch"
          aria-checked={isDarkMode}
          aria-label={`Dark mode ${isDarkMode ? 'enabled' : 'disabled'}. Click to ${isDarkMode ? 'disable' : 'enable'}.`}
        >
          <span
            className={cn(
              "inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-md",
              isDarkMode ? "translate-x-6" : "translate-x-1"
            )}
          />
        </button>
        <Moon className="w-4 h-4 text-zinc-400" aria-hidden="true" />
      </div>
    );
  }

  // Collapsed state: Show single icon button
  return (
    <button
      onClick={onToggle}
      className={cn(
        "flex items-center justify-center w-full h-12 rounded-xl transition-all mb-2",
        "focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2",
        isDarkMode 
          ? "bg-purple-100 text-purple-600" 
          : "text-zinc-400 hover:bg-zinc-50 hover:text-zinc-600"
      )}
      aria-label={`Toggle dark mode. Currently ${isDarkMode ? 'enabled' : 'disabled'}.`}
      title={`Dark mode ${isDarkMode ? 'on' : 'off'}`}
    >
      {isDarkMode ? (
        <Moon className="w-5 h-5" aria-hidden="true" />
      ) : (
        <Sun className="w-5 h-5" aria-hidden="true" />
      )}
    </button>
  );
}
