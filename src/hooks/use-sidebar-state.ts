/**
 * Custom hook for managing sidebar state with localStorage persistence
 * Ensures user's sidebar preference persists across sessions
 */

import { useState, useEffect, useCallback } from 'react';

const SIDEBAR_STORAGE_KEY = 'dabt-sidebar-expanded';

/**
 * Hook that manages sidebar expanded/collapsed state with persistence
 * 
 * @returns Object containing isExpanded state and toggleSidebar function
 * 
 * @example
 * ```tsx
 * const { isExpanded, toggleSidebar } = useSidebarState();
 * ```
 */
export function useSidebarState() {
  // Initialize from localStorage or default to true
  // Use function initializer to avoid reading localStorage on every render
  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    // Server-side rendering guard
    if (typeof window === 'undefined') return true;
    
    try {
      const stored = localStorage.getItem(SIDEBAR_STORAGE_KEY);
      return stored ? JSON.parse(stored) : true;
    } catch (error) {

      console.error('Failed to read sidebar state from localStorage:', error);
      return true;
    }
  });

  // Persist to localStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(isExpanded));
    } catch (error) {

      console.error('Failed to save sidebar state to localStorage:', error);
    }
  }, [isExpanded]);

  // Memoized toggle function
  const toggleSidebar = useCallback(() => {
    setIsExpanded(prev => !prev);
  }, []);

  return { isExpanded, toggleSidebar };
}
