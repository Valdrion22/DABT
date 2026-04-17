/**
 * Custom hook for sidebar keyboard shortcuts
 * Adds Ctrl/Cmd + B shortcut to toggle sidebar (like VS Code)
 */

import { useEffect } from 'react';

/**
 * Adds keyboard shortcut support for sidebar toggle
 * 
 * @param toggleSidebar - Function to call when shortcut is triggered
 * 
 * @example
 * ```tsx
 * useSidebarKeyboard(toggleSidebar);
 * ```
 */
export function useSidebarKeyboard(toggleSidebar: () => void) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + B to toggle sidebar (VS Code style)
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [toggleSidebar]);
}
