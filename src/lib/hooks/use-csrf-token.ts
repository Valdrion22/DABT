'use client';

import { useQuery } from '@tanstack/react-query';

/**
 * Hook to fetch and cache CSRF token
 * Token cached for 1 hour, refetched on window focus
 */
export function useCSRFToken() {
  return useQuery({
    queryKey: ['csrf-token'],
    queryFn: async () => {
      const res = await fetch('/api/csrf');
      if (!res.ok) throw new Error('Failed to fetch CSRF token');
      const data = await res.json();
      return data.token as string;
    },
    staleTime: 60 * 60 * 1000, // 1 hour
    gcTime: 60 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnMount: false,
  });
}

/**
 * Utility to add CSRF token to fetch headers
 */
export function withCSRFHeaders(token: string | undefined, headers: HeadersInit = {}): HeadersInit {
  if (!token) return headers;
  
  return {
    ...headers,
    'x-csrf-token': token,
  };
}
