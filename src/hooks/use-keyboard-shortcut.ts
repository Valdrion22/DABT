import { useEffect, useCallback } from 'react';

interface KeyboardShortcut {
  /** The key to listen for (e.g., 'k', 'Enter', 'Escape') */
  key: string;
  /** Whether Ctrl key must be pressed (Windows/Linux) */
  ctrlKey?: boolean;
  /** Whether Meta/Command key must be pressed (Mac) */
  metaKey?: boolean;
  /** Whether Shift key must be pressed */
  shiftKey?: boolean;
  /** Whether Alt/Option key must be pressed */
  altKey?: boolean;
}

/**
 * Hook for handling keyboard shortcuts
 * 
 * Provides a clean way to register keyboard shortcuts with modifier keys.
 * Automatically handles cleanup and can be enabled/disabled dynamically.
 * 
 * @example
 * ```tsx
 * // Simple shortcut: Cmd+K or Ctrl+K
 * useKeyboardShortcut(
 *   { key: 'k', metaKey: true },
 *   () => searchInputRef.current?.focus()
 * );
 * 
 * // Escape key
 * useKeyboardShortcut(
 *   { key: 'Escape' },
 *   () => closeModal()
 * );
 * 
 * // Conditional shortcut
 * useKeyboardShortcut(
 *   { key: 's', ctrlKey: true },
 *   () => saveDocument(),
 *   isEditing // Only active when editing
 * );
 * ```
 */
export function useKeyboardShortcut(
  shortcut: KeyboardShortcut,
  callback: (event: KeyboardEvent) => void,
  enabled = true
) {
  // Memoize callback to prevent unnecessary effect re-runs
  const memoizedCallback = useCallback(callback, [callback]);

  useEffect(() => {
    // Don't register listener if disabled
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Check if all required keys match
      const keyMatches = event.key.toLowerCase() === shortcut.key.toLowerCase();
      const ctrlMatches = shortcut.ctrlKey === undefined || event.ctrlKey === shortcut.ctrlKey;
      const metaMatches = shortcut.metaKey === undefined || event.metaKey === shortcut.metaKey;
      const shiftMatches = shortcut.shiftKey === undefined || event.shiftKey === shortcut.shiftKey;
      const altMatches = shortcut.altKey === undefined || event.altKey === shortcut.altKey;

      const allMatch = keyMatches && ctrlMatches && metaMatches && shiftMatches && altMatches;

      if (allMatch) {
        // Prevent default browser behavior (e.g., Cmd+K opens browser search)
        event.preventDefault();
        memoizedCallback(event);
      }
    };

    // Register global keyboard listener
    window.addEventListener('keydown', handleKeyDown);

    // Cleanup on unmount or when dependencies change
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcut, memoizedCallback, enabled]);
}

/**
 * Hook for handling multiple keyboard shortcuts
 * 
 * Convenience hook for registering multiple shortcuts at once.
 * 
 * @example
 * ```tsx
 * useKeyboardShortcuts([
 *   { shortcut: { key: 'k', metaKey: true }, callback: openSearch },
 *   { shortcut: { key: 'Escape' }, callback: closeModal },
 *   { shortcut: { key: 's', ctrlKey: true }, callback: save }
 * ]);
 * ```
 */
export function useKeyboardShortcuts(
  shortcuts: Array<{
    shortcut: KeyboardShortcut;
    callback: (event: KeyboardEvent) => void;
    enabled?: boolean;
  }>
) {
  useEffect(() => {
    const handlers: Array<(event: KeyboardEvent) => void> = [];

    shortcuts.forEach(({ shortcut, callback, enabled = true }) => {
      if (!enabled) return;

      const handleKeyDown = (event: KeyboardEvent) => {
        // Check if all required keys match
        const keyMatches = event.key.toLowerCase() === shortcut.key.toLowerCase();
        const ctrlMatches = shortcut.ctrlKey === undefined || event.ctrlKey === shortcut.ctrlKey;
        const metaMatches = shortcut.metaKey === undefined || event.metaKey === shortcut.metaKey;
        const shiftMatches = shortcut.shiftKey === undefined || event.shiftKey === shortcut.shiftKey;
        const altMatches = shortcut.altKey === undefined || event.altKey === shortcut.altKey;

        const allMatch = keyMatches && ctrlMatches && metaMatches && shiftMatches && altMatches;

        if (allMatch) {
          event.preventDefault();
          callback(event);
        }
      };

      handlers.push(handleKeyDown);
      window.addEventListener('keydown', handleKeyDown);
    });

    // Cleanup all listeners
    return () => {
      handlers.forEach((handler: any) => {
        window.removeEventListener('keydown', handler);
      });
    };
  }, [shortcuts]);
}
