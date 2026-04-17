/**
 * Dropdown Menu Hook
 * Manages dropdown state with keyboard navigation and click-outside handling
 */

import { useState, useRef, useEffect, useCallback } from 'react';

interface UseDropdownMenuOptions {
  /** Callback when menu opens */
  onOpen?: () => void;
  /** Callback when menu closes */
  onClose?: () => void;
}

/**
 * Custom hook for dropdown menu behavior
 * Handles:
 * - Open/close state
 * - Click outside to close
 * - Escape key to close
 * - Focus management
 * 
 * Uses refs for callbacks to maintain stable function references
 * and prevent infinite render loops
 */
export function useDropdownMenu(options: UseDropdownMenuOptions = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  
  // Store callbacks in refs to avoid dependency issues
  const onOpenRef = useRef(options.onOpen);
  const onCloseRef = useRef(options.onClose);
  
  // Update refs when callbacks change
  useEffect(() => {
    onOpenRef.current = options.onOpen;
    onCloseRef.current = options.onClose;
  }, [options.onOpen, options.onClose]);

  // Toggle menu state with stable dependencies
  const toggle = useCallback(() => {
    setIsOpen(prev => {
      const newState = !prev;
      if (newState) {
        onOpenRef.current?.();
      } else {
        onCloseRef.current?.();
      }
      return newState;
    });
  }, []); // No dependencies - stable reference

  // Close menu with stable dependencies
  const close = useCallback(() => {
    setIsOpen(false);
    onCloseRef.current?.();
    // Return focus to trigger button
    triggerRef.current?.focus();
  }, []); // No dependencies - stable reference

  // Open menu with stable dependencies
  const open = useCallback(() => {
    setIsOpen(true);
    onOpenRef.current?.();
  }, []); // No dependencies - stable reference

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current && 
        !menuRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        close();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, close]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, close]);

  return { 
    isOpen, 
    toggle, 
    close, 
    open, 
    menuRef,
    triggerRef
  };
}
