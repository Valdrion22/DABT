import { PageHeaderSkeleton, SearchBarSkeleton, AttendanceGridSkeleton } from '@/components/loading/skeletons';

export default function AttendanceLoading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <PageHeaderSkeleton />
      <SearchBarSkeleton />
      <AttendanceGridSkeleton />
    </div>
  );
}
