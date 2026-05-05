/**
 * Sidebar Profile Menu Component
 * User profile section with expandable dropdown menu
 * 
 * Features:
 * - Avatar with automatic fallback to initials
 * - Expandable dropdown with theme toggle, settings, and logout
 * - Keyboard navigation (Escape to close, Tab to navigate)
 * - Click-outside-to-close behavior
 * - Loading state for async actions
 * - Error handling with user feedback
 * - Proper ARIA attributes for accessibility
 * - Adapts to sidebar collapsed/expanded state
 */

import { useState, memo, useCallback } from 'react';
import { LogOut, Settings, ChevronUp, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UserAvatar } from './user-avatar';
import { MenuItem, MenuDivider } from '@/components/ui/menu-item';
import { ThemeToggleMenuItem } from '@/components/ui/theme-toggle-menu-item';
import { useDropdownMenu } from '@/hooks/use-dropdown-menu';
import type { User } from '@/lib/types/user';

interface SidebarProfileMenuProps {
  /** User profile data */
  user: User;
  /** Whether dark mode is enabled */
  isDarkMode: boolean;
  /** Callback to toggle dark mode */
  onToggleDarkMode: () => void;
  /** Callback for settings click */
  onSettings: () => void;
  /** Callback for logout click (can be async) */
  onLogout: () => void | Promise<void>;
  /** Whether sidebar is expanded */
  isExpanded: boolean;
}

/**
 * Profile menu with avatar, user info, and dropdown actions
 * Adapts to sidebar expanded/collapsed state
 */
export const SidebarProfileMenu = memo(function SidebarProfileMenu({
  user,
  isDarkMode,
  onToggleDarkMode,
  onSettings,
  onLogout,
  isExpanded,
}: SidebarProfileMenuProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  
  // Dropdown menu state with keyboard navigation
  const { isOpen, toggle, close, menuRef, triggerRef } = useDropdownMenu();

  // Handle logout with loading state and error handling
  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true);
    setLogoutError(null);
    
    try {
      await onLogout();
      close();
    } catch (error) {

      console.error('Logout failed:', error);
      setLogoutError(
        error instanceof Error 
          ? error.message 
          : 'Failed to logout. Please try again.'
      );
      // Don't close menu on error so user can retry
    } finally {
      setIsLoggingOut(false);
    }
  }, [onLogout, close]);

  // Handle theme toggle with memoization
  const handleThemeToggle = useCallback(() => {
    onToggleDarkMode();
    close();
  }, [onToggleDarkMode, close]);

  // Handle settings with memoization
  const handleSettings = useCallback(() => {
    onSettings();
    close();
  }, [onSettings, close]);

  return (
    <div className={cn("pb-4", isExpanded ? "px-4" : "px-3")}>
      {/* Screen reader announcement for menu state */}
      <div className="sr-only" role="status" aria-live="polite">
        {isOpen ? 'Profile menu opened' : 'Profile menu closed'}
      </div>

      {/* Profile Button - Single implementation with conditional content */}
      <button
        ref={triggerRef}
        onClick={toggle}
        className={cn(
          "relative w-full flex items-center rounded-xl transition-all",
          "focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2",
          isExpanded ? "gap-3 p-3 hover:bg-zinc-50" : "justify-center",
          isOpen && isExpanded && "bg-zinc-50"
        )}
        aria-label={`User menu for ${user.name}`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-controls="profile-dropdown-menu"
      >
        <UserAvatar 
          user={user} 
          showOnlineIndicator 
          isOnline={user.isOnline}
        />

        {isExpanded && (
          <>
            {/* User Info */}
            <div className="flex-1 min-w-0 text-start">
              <p className="text-sm font-semibold text-zinc-900 truncate">
                {user.name}
              </p>
              <p className="text-xs text-zinc-500 truncate">
                {user.role}
              </p>
            </div>

            {/* Chevron Icon */}
            <ChevronUp
              className={cn(
                "w-4 h-4 text-zinc-400 transition-transform",
                isOpen && "rotate-180"
              )}
              aria-hidden="true"
            />
          </>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div 
          ref={menuRef}
          id="profile-dropdown-menu"
          role="menu"
          aria-orientation="vertical"
          aria-labelledby="profile-menu-button"
          className="absolute bottom-full left-4 right-4 mb-2 bg-white rounded-xl shadow-xl border border-zinc-200 py-2 z-50"
        >
          {/* Error Message */}
          {logoutError && (
            <div 
              className="px-4 py-2 mx-2 mb-2 text-xs text-red-600 bg-red-50 rounded-lg"
              role="alert"
            >
              {logoutError}
            </div>
          )}

          {/* Theme Toggle */}
          <ThemeToggleMenuItem 
            isDarkMode={isDarkMode} 
            onToggle={handleThemeToggle} 
          />

          <MenuDivider />

          {/* Settings */}
          <MenuItem
            icon={Settings}
            label="Settings"
            onClick={handleSettings}
            ariaLabel="Open settings"
          />

          <MenuDivider />

          {/* Premium Logout Button */}
          <div className="px-2 pt-1 pb-2">
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className={cn(
                "w-full relative overflow-hidden rounded-lg transition-all duration-200",
                "focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2",
                isLoggingOut && "opacity-50 cursor-not-allowed"
              )}
              role="menuitem"
              tabIndex={0}
              aria-label="Logout from your account"
            >
              {/* Gradient Background */}
              <div className={cn(
                "absolute inset-0 bg-gradient-to-r from-red-500 to-red-600",
                "transition-opacity duration-200",
                !isLoggingOut && "group-hover:opacity-90"
              )} />
              
              {/* Hover Effect Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-700 opacity-0 hover:opacity-100 transition-opacity duration-200" />
              
              {/* Content */}
              <div className="relative flex items-center justify-center gap-2 px-4 py-3">
                {isLoggingOut ? (
                  <>
                    <Loader2 className="w-4 h-4 text-white animate-spin" aria-hidden="true" />
                    <span className="text-sm font-semibold text-white">Logging out...</span>
                  </>
                ) : (
                  <>
                    <LogOut className="w-4 h-4 text-white" aria-hidden="true" />
                    <span className="text-sm font-semibold text-white">Logout</span>
                  </>
                )}
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
