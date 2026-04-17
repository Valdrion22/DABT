import { PageHeaderSkeleton, SearchBarSkeleton, ExitRequestSkeleton } from '@/components/loading/skeletons';

export default function ExitsLoading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <PageHeaderSkeleton />
      <SearchBarSkeleton />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <ExitRequestSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
