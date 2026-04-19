/**
 * Dashboard Loading State
 * 
 * Apple & Duolingo-inspired loading with smooth animations
 * Features staggered entrance and breathing effects
 */

import { DashboardHeroSkeleton, QuickActionsSkeleton, StatCardsSkeleton } from '@/components/loading/skeletons';

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      {/* Hero Section with smooth entrance */}
      <DashboardHeroSkeleton />

      {/* Quick Actions with staggered animation */}
      <QuickActionsSkeleton />

      {/* Content Cards with breathing effect */}
      <StatCardsSkeleton count={4} />
    </div>
  );
}
