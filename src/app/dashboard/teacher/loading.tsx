import { DashboardHeroSkeleton, ScheduleCardSkeleton, StatCardsSkeleton } from '@/components/loading/skeletons';

export default function TeacherDashboardLoading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <DashboardHeroSkeleton />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2">
          <ScheduleCardSkeleton />
        </div>
        <div>
          <StatCardsSkeleton count={3} />
        </div>
      </div>
    </div>
  );
}
