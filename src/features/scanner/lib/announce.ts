/**
 * Accessible live region announcements
 */

let announceElement: HTMLDivElement | null = null;
let debounceTimer: NodeJS.Timeout | null = null;

function getAnnounceElement(): HTMLDivElement {
  if (!announceElement) {
    announceElement = document.createElement('div');
    announceElement.setAttribute('role', 'status');
    announceElement.setAttribute('aria-live', 'polite');
    announceElement.setAttribute('aria-atomic', 'true');
    announceElement.className = 'sr-only';
    document.body.appendChild(announceElement);
  }
  return announceElement;
}

export function announce(message: string, debounceMs = 500): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = setTimeout(() => {
    const element = getAnnounceElement();
    element.textContent = message;
  }, debounceMs);
}

export function announceImmediate(message: string): void {
  const element = getAnnounceElement();
  element.textContent = message;
}
