'use client';

import { useEffect, useCallback } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  cmd?: boolean;
  shift?: boolean;
  alt?: boolean;
  callback: () => void;
  description?: string;
}

interface UseKeyboardShortcutsOptions {
  shortcuts: KeyboardShortcut[];
  enabled?: boolean;
  preventDefault?: boolean;
}

/**
 * Hook for managing keyboard shortcuts
 * 
 * @example
 * useKeyboardShortcuts({
 *   shortcuts: [
 *     { key: 'Escape', callback: handleCancel, description: 'Cancel' },
 *     { key: 'Enter', callback: handleSubmit, description: 'Submit' },
 *     { key: 'k', cmd: true, callback: handleSearch, description: 'Search' },
 *   ]
 * });
 */
export function useKeyboardShortcuts({
  shortcuts,
  enabled = true,
  preventDefault = true,
}: UseKeyboardShortcutsOptions) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      for (const shortcut of shortcuts) {
        const matchesKey = event.key === shortcut.key;
        const matchesCtrl = shortcut.ctrl ? event.ctrlKey : true;
        const matchesCmd = shortcut.cmd ? event.metaKey : true;
        const matchesShift = shortcut.shift ? event.shiftKey : true;
        const matchesAlt = shortcut.alt ? event.altKey : true;

        // Check if all modifiers match (or are not required)
        const ctrlOk = shortcut.ctrl === undefined || event.ctrlKey === shortcut.ctrl;
        const cmdOk = shortcut.cmd === undefined || event.metaKey === shortcut.cmd;
        const shiftOk = shortcut.shift === undefined || event.shiftKey === shortcut.shift;
        const altOk = shortcut.alt === undefined || event.altKey === shortcut.alt;

        if (matchesKey && ctrlOk && cmdOk && shiftOk && altOk) {
          if (preventDefault) {
            event.preventDefault();
          }
          shortcut.callback();
          break;
        }
      }
    },
    [shortcuts, enabled, preventDefault]
  );

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown, enabled]);
}

/**
 * Hook for wizard-specific keyboard shortcuts
 */
export function useWizardKeyboardShortcuts({
  onBack,
  onContinue,
  onCancel,
  canContinue = true,
  enabled = true,
}: {
  onBack?: () => void;
  onContinue?: () => void;
  onCancel?: () => void;
  canContinue?: boolean;
  enabled?: boolean;
}) {
  useKeyboardShortcuts({
    shortcuts: [
      {
        key: 'Escape',
        callback: () => {
          if (onCancel) onCancel();
          else if (onBack) onBack();
        },
        description: 'Cancel or go back',
      },
      {
        key: 'Enter',
        callback: () => {
          if (canContinue && onContinue) {
            onContinue();
          }
        },
        description: 'Continue to next step',
      },
      {
        key: 'ArrowLeft',
        callback: () => {
          if (onBack) onBack();
        },
        description: 'Go back',
      },
    ],
    enabled,
  });
}

/**
 * Hook for search keyboard shortcuts
 */
export function useSearchKeyboardShortcuts({
  onFocus,
  enabled = true,
}: {
  onFocus: () => void;
  enabled?: boolean;
}) {
  useKeyboardShortcuts({
    shortcuts: [
      {
        key: 'k',
        cmd: true,
        callback: onFocus,
        description: 'Focus search',
      },
      {
        key: 'k',
        ctrl: true,
        callback: onFocus,
        description: 'Focus search',
      },
      {
        key: '/',
        callback: onFocus,
        description: 'Focus search',
      },
    ],
    enabled,
  });
}
