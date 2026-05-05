"use client";

import { ReactNode, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/lib/contexts/auth-context";
import { UserProvider } from "@/lib/contexts/user-context";
import { DevRoleSwitcher } from "@/components/dev/role-switcher";
import { useCSRFToken } from "@/lib/hooks/use-csrf-token";

type ProvidersProps = {
  children: ReactNode;
};

function CSRFMirror() {
  const { data: csrfToken } = useCSRFToken();

  useEffect(() => {
    if (!csrfToken) return;

    let meta = document.querySelector('meta[name="csrf-token"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'csrf-token');
      document.head.appendChild(meta);
    }

    meta.setAttribute('content', csrfToken);
  }, [csrfToken]);

  return null;
}

/**
 * Root providers wrapper
 *
 * Development Mode:
 * - Mock authentication with role switching
 * - DevRoleSwitcher floating panel (bottom-right)
 * - window.__dabt console helpers
 */
export function Providers({ children }: ProvidersProps) {
  // Create QueryClient instance with OPTIMIZED settings for instant loading
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 60 * 1000,        // 60 minutes - extreme cache
            gcTime: 4 * 60 * 60 * 1000,       // 4 hours - keep in cache very long
            retry: 1,                          // Only retry once (faster failures)
            refetchOnWindowFocus: false,       // Don't refetch on window focus
            refetchOnReconnect: false,         // Don't refetch on reconnect
            refetchOnMount: false,             // Don't refetch on mount
            placeholderData: (previousData: any) => previousData, // Show old data while fetching
          },
          mutations: {
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <CSRFMirror />
      <AuthProvider>
        <UserProvider>
          {children}
          <DevRoleSwitcher />
        </UserProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
