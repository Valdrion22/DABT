"use client";

import { ReactNode, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/lib/contexts/auth-context";
import { UserProvider } from "@/lib/contexts/user-context";
import { DevRoleSwitcher } from "@/components/dev/role-switcher";

type ProvidersProps = {
  children: ReactNode;
};

/**
 * Root providers wrapper
 *
 * Development Mode:
 * - Mock authentication with role switching
 * - DevRoleSwitcher floating panel (bottom-right)
 * - window.__dabt console helpers
 */
export function Providers({ children }: ProvidersProps) {
  // Create QueryClient instance inside component to avoid sharing between requests
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <UserProvider>
          {children}
          <DevRoleSwitcher />
        </UserProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
