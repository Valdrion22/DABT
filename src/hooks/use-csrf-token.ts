/**
 * CSRF Token Hook
 * 
 * Manages CSRF token for API requests
 * Automatically fetches and refreshes token
 * 
 * @example
 * ```typescript
 * const { token, isLoading } = useCSRFToken();
 * 
 * // Use in fetch
 * fetch('/api/endpoint', {
 *   method: 'POST',
 *   headers: {
 *     'x-csrf-token': token,
 *   },
 * });
 * ```
 */

'use client';

import { useEffect, useState } from 'react';

export function useCSRFToken() {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  useEffect(() => {
    let mounted = true;
    
    async function fetchToken() {
      try {
        const response = await fetch('/api/csrf');
        
        if (!response.ok) {
          throw new Error('Failed to fetch CSRF token');
        }
        
        const data = await response.json();
        
        if (mounted) {
          setToken(data.token);
          setIsLoading(false);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err : new Error('Unknown error'));
          setIsLoading(false);
        }
      }
    }
    
    fetchToken();
    
    // Refresh token every 30 minutes
    const interval = setInterval(fetchToken, 30 * 60 * 1000);
    
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);
  
  return { token, isLoading, error };
}

/**
 * Get CSRF headers for fetch requests
 */
export function getCSRFHeaders(token: string | null): HeadersInit {
  if (!token) return {};
  
  return {
    'x-csrf-token': token,
  };
}
