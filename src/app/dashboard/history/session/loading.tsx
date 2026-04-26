/**
 * Session History Detail Loading State
 */

import { Skeleton } from '@/components/ui/skeleton';
import { LoadingTimeout } from '@/components/ui/loading-timeout';

export default function SessionHistoryLoading() {
  return (
    <LoadingTimeout>
    <div className="w-full min-h-full">
      <div className="mx-auto max-w-[1600px] space-y-8">
        {/* Header Card */}
        <div className="bg-white rounded-xl border border-zinc-200 p-6 animate-slideUp">
          <Skeleton className="h-4 w-40 rounded mb-4" variant="shimmer" />
          <div className="flex items-start justify-between">
            <div className="flex-1 space-y-3">
              <Skeleton className="h-8 w-72 rounded" variant="shimmer" delay={50} />
              <Skeleton className="h-5 w-56 rounded" variant="shimmer" delay={100} />
              <div className="flex items-center gap-4">
                <Skeleton className="h-4 w-32 rounded" variant="shimmer" delay={150} />
                <Skeleton className="h-4 w-40 rounded" variant="shimmer" delay={200} />
              </div>
            </div>
            <Skeleton className="w-32 h-10 rounded-lg" variant="wave" delay={250} />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div 
              key={i} 
              className="bg-white rounded-xl border border-zinc-200 p-6 animate-slideUp"
              style={{ animationDelay: `${300 + i * 80}ms` }}
            >
              <Skeleton className="h-10 w-16 rounded mb-2" variant="shimmer" delay={300 + i * 80} />
              <Skeleton className="h-4 w-28 rounded" variant="shimmer" delay={350 + i * 80} />
            </div>
          ))}
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Attendance List */}
          <div className="bg-white rounded-xl border border-zinc-200 p-6 animate-slideUp" style={{ animationDelay: '600ms' }}>
            <Skeleton className="h-6 w-48 rounded mb-6" variant="shimmer" delay={600} />
            <div className="space-y-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-zinc-100">
                  <Skeleton className="w-10 h-10 rounded-full" variant="pulse" delay={650 + i * 50} />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-36 rounded" variant="shimmer" delay={700 + i * 50} />
                    <Skeleton className="h-3 w-24 rounded" variant="shimmer" delay={750 + i * 50} />
                  </div>
                  <Skeleton className="w-16 h-7 rounded-full" variant="wave" delay={800 + i * 50} />
                </div>
              ))}
            </div>
          </div>

          {/* Session Details */}
          <div className="bg-white rounded-xl border border-zinc-200 p-6 animate-slideUp" style={{ animationDelay: '700ms' }}>
            <Skeleton className="h-6 w-40 rounded mb-6" variant="shimmer" delay={700} />
            <div className="space-y-4">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-32 rounded" variant="shimmer" delay={750 + i * 60} />
                  <Skeleton className="h-5 w-full rounded" variant="wave" delay={800 + i * 60} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
    </LoadingTimeout>
  );
}
