/**
 * Accessibility Utilities
 * 
 * Helpers for ensuring WCAG AA compliance
 */

/**
 * Announce message to screen readers
 */
export function announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = message;
  
  document.body.appendChild(announcement);
  
  // Remove after announcement
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
}

/**
 * Trap focus within an element (for modals/sheets)
 */
export function trapFocus(element: HTMLElement): () => void {
  const focusableElements = element.querySelectorAll<HTMLElement>(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  
  const firstFocusable = focusableElements[0];
  const lastFocusable = focusableElements[focusableElements.length - 1];
  
  function handleTabKey(e: KeyboardEvent) {
    if (e.key !== 'Tab') return;
    
    if (e.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable?.focus();
      }
    } else {
      // Tab
      if (document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable?.focus();
      }
    }
  }
  
  element.addEventListener('keydown', handleTabKey);
  
  // Focus first element
  firstFocusable?.focus();
  
  // Return cleanup function
  return () => {
    element.removeEventListener('keydown', handleTabKey);
  };
}

/**
 * Check if element is keyboard accessible
 */
export function isKeyboardAccessible(element: HTMLElement): boolean {
  const tagName = element.tagName.toLowerCase();
  const role = element.getAttribute('role');
  const tabIndex = element.getAttribute('tabindex');
  
  // Interactive elements
  const interactiveElements = ['button', 'a', 'input', 'select', 'textarea'];
  if (interactiveElements.includes(tagName)) {
    return true;
  }
  
  // Elements with interactive roles
  const interactiveRoles = ['button', 'link', 'checkbox', 'radio', 'tab'];
  if (role && interactiveRoles.includes(role)) {
    return tabIndex !== '-1';
  }
  
  return false;
}

/**
 * Calculate color contrast ratio
 * Returns ratio between 1 and 21
 */
export function getContrastRatio(color1: string, color2: string): number {
  const lum1 = getRelativeLuminance(color1);
  const lum2 = getRelativeLuminance(color2);
  
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check if color contrast meets WCAG AA
 */
export function meetsWCAGAA(foreground: string, background: string, isLargeText = false): boolean {
  const ratio = getContrastRatio(foreground, background);
  const threshold = isLargeText ? 3 : 4.5;
  return ratio >= threshold;
}

/**
 * Get relative luminance of a color
 */
function getRelativeLuminance(color: string): number {
  const rgb = hexToRgb(color);
  if (!rgb) return 0;
  
  const [r, g, b] = rgb.map(val => {
    const sRGB = val / 255;
    return sRGB <= 0.03928
      ? sRGB / 12.92
      : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  });
  
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Convert hex color to RGB
 */
function hexToRgb(hex: string): [number, number, number] | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? [
        parseInt(result[1], 16),
        parseInt(result[2], 16),
        parseInt(result[3], 16),
      ]
    : null;
}

/**
 * Generate accessible label for scanner mode
 */
export function getScannerModeLabel(mode: string): string {
  const labels: Record<string, string> = {
    attendance: 'وضع تسجيل الحضور',
    exit: 'وضع تسجيل الخروج',
    return: 'وضع تسجيل العودة',
    trust_verify: 'وضع التحقق بالشهود',
    transfer: 'وضع نقل الطالب',
    bus_checkin: 'وضع صعود الحافلة',
    emergency_locate: 'وضع تحديد الموقع الطارئ',
    card_issue: 'وضع إصدار البطاقة',
  };
  
  return labels[mode] || 'وضع المسح';
}

/**
 * Generate accessible status announcement
 */
export function getStatusAnnouncement(
  studentName: string,
  status: 'present' | 'absent' | 'late',
  mode: string
): string {
  const statusText = {
    present: 'حاضر',
    absent: 'غائب',
    late: 'متأخر',
  };
  
  return `${studentName} تم تسجيله ${statusText[status]}`;
}

/**
 * Keyboard shortcuts helper
 */
export const KEYBOARD_SHORTCUTS = {
  ESCAPE: 'Escape',
  ENTER: 'Enter',
  SPACE: ' ',
  TAB: 'Tab',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  ARROW_LEFT: 'ArrowLeft',
  ARROW_RIGHT: 'ArrowRight',
} as const;

/**
 * Check if keyboard event matches shortcut
 */
export function matchesShortcut(
  event: KeyboardEvent,
  shortcut: string,
  modifiers?: {
    ctrl?: boolean;
    shift?: boolean;
    alt?: boolean;
    meta?: boolean;
  }
): boolean {
  if (event.key !== shortcut) return false;
  
  if (modifiers) {
    if (modifiers.ctrl && !event.ctrlKey) return false;
    if (modifiers.shift && !event.shiftKey) return false;
    if (modifiers.alt && !event.altKey) return false;
    if (modifiers.meta && !event.metaKey) return false;
  }
  
  return true;
}
