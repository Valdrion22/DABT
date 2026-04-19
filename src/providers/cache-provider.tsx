/**
 * Cache Provider
 * Initializes caching system and handles prefetching
 */

'use client';

import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createQueryClient } from '@/lib/cache/react-query';
import { prefetchOnLogin, startBackgroundSync } from '@/lib/cache/prefetch';
import { createClient } from '@/lib/supabase/client';

// Create query client singleton
let queryClientInstance: QueryClient | null = null;

function getQueryClient() {
  if (!queryClientInstance) {
    queryClientInstance = createQueryClient();
  }
  return queryClientInstance;
}

interface CacheProviderProps {
  children: React.ReactNode;
}

export function CacheProvider({ children }: CacheProviderProps) {
  const [queryClient] = useState(() => getQueryClient());
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const initializeCache = async () => {
      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          const schoolId = session.user.user_metadata?.school_id;
          
          if (schoolId) {
            // Prefetch essential data
            await prefetchOnLogin(queryClient, schoolId);
            
            // Start background sync
            const cleanup = startBackgroundSync(queryClient, schoolId);
            
            setInitialized(true);
            
            // Cleanup on unmount
            return cleanup;
          }
        }
      } catch (error) {
        console.error('Failed to initialize cache:', error);
      }
    };

    initializeCache();
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
