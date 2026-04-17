/**
 * Online Status Hook
 * Detects browser online/offline status
 * 
 * Important for offline-first architecture
 * Updates in real-time when connection changes
 */

import { useState, useEffect } from 'react';

/**
 * Hook to detect online/offline status
 * 
 * @returns true if online, false if offline
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const isOnline = useOnlineStatus();
 *   
 *   return (
 *     <div>
 *       Status: {isOnline ? 'Online' : 'Offline'}
 *     </div>
 *   );
 * }
 * ```
 */
export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(() => {
    // SSR-safe: check if navigator is available
    if (typeof navigator === 'undefined') {
      return true; // Assume online during SSR
    }
    return navigator.onLine;
  });

  useEffect(() => {
    // Update state when online/offline events fire
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
