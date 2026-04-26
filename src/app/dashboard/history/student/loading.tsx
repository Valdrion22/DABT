/**
 * Student History Detail Loading State
 */

import { Skeleton } from '@/components/ui/skeleton';
import { LoadingTimeout } from '@/components/ui/loading-timeout';

export default function StudentHistoryLoading() {
  return (
    <LoadingTimeout>
    <div className="w-full min-h-full">
      <div className="mx-auto max-w-[1600px] space-y-8">
        {/* Header Card */}
        <div className="bg-white rounded-xl border border-zinc-200 p-6 animate-slideUp">
          <Skeleton className="h-4 w-40 rounded mb-4" variant="shimmer" />
          <div className="flex items-start gap-6">
            <Skeleton className="w-24 h-24 rounded-full" variant="pulse" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-8 w-64 rounded" variant="shimmer" delay={50} />
              <Skeleton className="h-5 w-48 rounded" variant="shimmer" delay={100} />
              <Skeleton className="h-4 w-56 rounded" variant="shimmer" delay={150} />
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div 
              key={i} 
              className="bg-white rounded-xl border border-zinc-200 p-6 animate-slideUp"
              style={{ animationDelay: `${200 + i * 80}ms` }}
            >
              <Skeleton className="h-10 w-16 rounded mb-2" variant="shimmer" delay={200 + i * 80} />
              <Skeleton className="h-4 w-32 rounded" variant="shimmer" delay={250 + i * 80} />
            </div>
          ))}
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-xl border border-zinc-200 p-6 animate-slideUp" style={{ animationDelay: '500ms' }}>
          <Skeleton className="h-6 w-40 rounded mb-6" variant="shimmer" delay={500} />
          <div className="space-y-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="w-12 h-12 rounded-full flex-shrink-0" variant="pulse" delay={550 + i * 60} />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-48 rounded" variant="shimmer" delay={600 + i * 60} />
                  <Skeleton className="h-4 w-full rounded" variant="wave" delay={650 + i * 60} />
                  <Skeleton className="h-3 w-32 rounded" variant="shimmer" delay={700 + i * 60} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </LoadingTimeout>
  );
}
