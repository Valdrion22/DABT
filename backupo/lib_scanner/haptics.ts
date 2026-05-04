/**
 * Haptic Feedback Patterns
 * 
 * Provides vibration patterns for different scanner events
 * Uses Navigator.vibrate() API
 */

/**
 * Check if haptics are supported
 */
export function isHapticsSupported(): boolean {
  return 'vibrate' in navigator;
}

/**
 * Haptic patterns (in milliseconds)
 */
export const HAPTIC_PATTERNS = {
  // Success: Double tap
  SUCCESS: [10, 5, 10] as number[],
  
  // Error: Long buzz
  ERROR: [50] as number[],
  
  // Warning: Short buzz
  WARNING: [20] as number[],
  
  // Mode change: Triple tap
  MODE_CHANGE: [10, 5, 10, 5, 10] as number[],
  
  // Button press: Light tap
  BUTTON_PRESS: [5] as number[],
  
  // Sheet open: Gentle tap
  SHEET_OPEN: [8] as number[],
} as const;

/**
 * Trigger haptic feedback
 */
export function triggerHaptic(pattern: number | number[]): void {
  if (!isHapticsSupported()) {
    return;
  }
  
  try {
    navigator.vibrate(pattern);
  } catch (error) {
    console.warn('Haptic feedback failed:', error);
  }
}

/**
 * Cancel ongoing haptic feedback
 */
export function cancelHaptic(): void {
  if (!isHapticsSupported()) {
    return;
  }
  
  try {
    navigator.vibrate(0);
  } catch (error) {
    console.warn('Cancel haptic failed:', error);
  }
}

/**
 * Convenience functions for common patterns
 */
export const haptics = {
  success: () => triggerHaptic(HAPTIC_PATTERNS.SUCCESS),
  error: () => triggerHaptic(HAPTIC_PATTERNS.ERROR),
  warning: () => triggerHaptic(HAPTIC_PATTERNS.WARNING),
  modeChange: () => triggerHaptic(HAPTIC_PATTERNS.MODE_CHANGE),
  buttonPress: () => triggerHaptic(HAPTIC_PATTERNS.BUTTON_PRESS),
  sheetOpen: () => triggerHaptic(HAPTIC_PATTERNS.SHEET_OPEN),
  cancel: () => cancelHaptic(),
} as const;
