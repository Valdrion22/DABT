'use client';

import { useCallback } from 'react';

export type HapticPattern = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'selection';

const HAPTIC_PATTERNS: Record<HapticPattern, number | number[]> = {
  light: 10,
  medium: 20,
  heavy: 30,
  success: [10, 50, 10],
  warning: [20, 100, 20],
  error: [30, 100, 30, 100, 30],
  selection: 5,
};

/**
 * Hook for triggering haptic feedback on mobile devices
 * 
 * @example
 * const { triggerHaptic, isSupported } = useHapticFeedback();
 * 
 * <button onClick={() => {
 *   handleClick();
 *   triggerHaptic('light');
 * }}>
 *   Click me
 * </button>
 */
export function useHapticFeedback() {
  const isSupported = typeof window !== 'undefined' && 'vibrate' in navigator;

  const triggerHaptic = useCallback((pattern: HapticPattern = 'light') => {
    if (!isSupported) return;

    try {
      const vibrationPattern = HAPTIC_PATTERNS[pattern];
      navigator.vibrate(vibrationPattern);
    } catch (error) {
      console.warn('Haptic feedback failed:', error);
    }
  }, [isSupported]);

  const triggerCustom = useCallback((duration: number | number[]) => {
    if (!isSupported) return;

    try {
      navigator.vibrate(duration);
    } catch (error) {
      console.warn('Haptic feedback failed:', error);
    }
  }, [isSupported]);

  const cancel = useCallback(() => {
    if (!isSupported) return;

    try {
      navigator.vibrate(0);
    } catch (error) {
      console.warn('Haptic feedback cancellation failed:', error);
    }
  }, [isSupported]);

  return {
    triggerHaptic,
    triggerCustom,
    cancel,
    isSupported,
  };
}

/**
 * Hook for button haptic feedback
 */
export function useButtonHaptic() {
  const { triggerHaptic } = useHapticFeedback();

  const onPress = useCallback(() => {
    triggerHaptic('light');
  }, [triggerHaptic]);

  const onSuccess = useCallback(() => {
    triggerHaptic('success');
  }, [triggerHaptic]);

  const onError = useCallback(() => {
    triggerHaptic('error');
  }, [triggerHaptic]);

  return {
    onPress,
    onSuccess,
    onError,
  };
}

/**
 * Hook for selection haptic feedback
 */
export function useSelectionHaptic() {
  const { triggerHaptic } = useHapticFeedback();

  const onSelect = useCallback(() => {
    triggerHaptic('selection');
  }, [triggerHaptic]);

  const onDeselect = useCallback(() => {
    triggerHaptic('light');
  }, [triggerHaptic]);

  const onToggle = useCallback((isSelected: boolean) => {
    triggerHaptic(isSelected ? 'selection' : 'light');
  }, [triggerHaptic]);

  return {
    onSelect,
    onDeselect,
    onToggle,
  };
}
