import { PageHeaderSkeleton, SearchBarSkeleton, StudentCardSkeleton } from '@/components/loading/skeletons';

export default function FindStudentLoading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <PageHeaderSkeleton />
      <SearchBarSkeleton />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <StudentCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
