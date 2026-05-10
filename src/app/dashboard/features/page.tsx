/**
 * Features Page - Client-side for instant loading
 * Uses the new backend system with auth context
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/contexts/auth-context';
import { FeaturesClient } from './features-client';
import DashboardLoading from '../loading';

export default function FeaturesPage() {
  const { user, session, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  // Redirect if not authenticated - ONLY after loading completes
  useEffect(() => {
    // Wait for auth to finish loading before making any decisions
    if (isLoading) return;
    
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  // Show loading while checking auth
  if (isLoading) {
    return <DashboardLoading />;
  }

  // Ensure we have valid user and session data
  if (!isAuthenticated || !user || !session) {
    return <DashboardLoading />;
  }

  const role = session.role as any;
  const userName = user.name || user.email?.split('@')[0] || 'User';

  return <FeaturesClient role={role} userName={userName} />;
}
