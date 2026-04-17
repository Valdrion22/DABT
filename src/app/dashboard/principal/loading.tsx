import { DashboardHeroSkeleton, StatCardsSkeleton, ChartSkeleton, LeaderboardSkeleton } from '@/components/loading/skeletons';

export default function PrincipalDashboardLoading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <DashboardHeroSkeleton />
      
      <div className="mb-6">
        <StatCardsSkeleton count={6} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartSkeleton />
        <div>
          <LeaderboardSkeleton />
        </div>
      </div>
    </div>
  );
}
