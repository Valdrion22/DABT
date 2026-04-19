/**
 * Mobile Viewport Height Fix
 * 
 * Fixes the issue where mobile browsers shrink the viewport when the keyboard
 * appears or when scrolling causes the address bar to hide/show.
 * 
 * This utility sets a CSS custom property --vh that represents 1% of the
 * actual viewport height, which can be used instead of vh units.
 */

export function initViewportFix() {
  if (typeof window === 'undefined') return;

  const setVH = () => {
    // Get the actual viewport height
    const vh = window.innerHeight * 0.01;
    // Set the CSS custom property
    document.documentElement.style.setProperty('--vh', `${vh}px`);
  };

  // Set on load
  setVH();

  // Update on resize and orientation change
  window.addEventListener('resize', setVH);
  window.addEventListener('orientationchange', setVH);

  // For iOS Safari, also listen to visual viewport changes
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', setVH);
  }

  // Cleanup function
  return () => {
    window.removeEventListener('resize', setVH);
    window.removeEventListener('orientationchange', setVH);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', setVH);
    }
  };
}
