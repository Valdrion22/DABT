/**
 * Haptic feedback utilities
 */

export function useHaptics() {
  const canVibrate =
    typeof navigator !== 'undefined' && 'vibrate' in navigator;

  const tick = () => {
    if (canVibrate) {
      navigator.vibrate(10);
    }
  };

  const success = () => {
    if (canVibrate) {
      navigator.vibrate([10, 50, 10]);
    }
  };

  const error = () => {
    if (canVibrate) {
      navigator.vibrate([50, 100, 50]);
    }
  };

  return {
    canVibrate,
    tick,
    success,
    error,
  };
}
