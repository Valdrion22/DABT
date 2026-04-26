/**
 * Principal Dashboard Loading State
 * 
 * Premium loading with smooth staggered animations
 */

import { DashboardHeroSkeleton, StatCardsSkeleton, ChartSkeleton, LeaderboardSkeleton } from '@/components/ui/skeleton';
import { LoadingTimeout } from '@/components/ui/loading-timeout';

export default function PrincipalDashboardLoading() {
  return (
    <LoadingTimeout>
    <div className="min-h-screen bg-slate-50 p-6">
      <DashboardHeroSkeleton />
      
      <div className="mb-6">
        <StatCardsSkeleton count={6} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="animate-slideUp" style={{ animationDelay: '100ms' }}>
          <ChartSkeleton />
        </div>
        <div className="animate-slideUp" style={{ animationDelay: '200ms' }}>
          <LeaderboardSkeleton />
        </div>
      </div>
    </div>
    </LoadingTimeout>
  );
}

