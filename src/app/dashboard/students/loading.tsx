/**
 * Students Page Loading State - Smart Skeleton
 * Matches the exact structure of students-client.tsx
 */

import { Skeleton, PageHeaderSkeleton, StatCardsSkeleton, StudentCardSkeleton } from '@/components/ui/skeleton';
import { LoadingTimeout } from '@/components/ui/loading-timeout';

export default function StudentsLoading() {
  return (
    <LoadingTimeout>
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20 p-4 md:p-6 lg:p-8">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 animate-slideUp">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Skeleton className="w-12 h-12 rounded-2xl" variant="pulse" />
              <Skeleton className="h-9 w-48 rounded-xl" variant="shimmer" delay={50} />
            </div>
            <Skeleton className="h-5 w-64 rounded-lg" variant="shimmer" delay={100} />
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-2 bg-white rounded-xl p-1 shadow-sm border border-slate-200 animate-slideUp" style={{ animationDelay: '150ms' }}>
            <Skeleton className="w-24 h-10 rounded-lg" variant="wave" delay={150} />
            <Skeleton className="w-24 h-10 rounded-lg" variant="wave" delay={200} />
          </div>
        </div>

        {/* Analytics Cards - 4 cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 animate-slideUp"
              style={{ animationDelay: `${250 + i * 60}ms` }}
            >
              <div className="flex items-center justify-between mb-4">
                <Skeleton className="h-4 w-24 rounded-lg" variant="shimmer" delay={250 + i * 60} />
                <Skeleton className="w-5 h-5 rounded" variant="pulse" delay={300 + i * 60} />
              </div>
              <Skeleton className="h-9 w-16 rounded-lg mb-1" variant="wave" delay={350 + i * 60} />
              <Skeleton className="h-3 w-20 rounded-lg" variant="shimmer" delay={400 + i * 60} />
            </div>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 animate-slideUp" style={{ animationDelay: '500ms' }}>
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Skeleton className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded" variant="pulse" delay={500} />
              <Skeleton className="w-full h-11 rounded-xl" variant="shimmer" delay={550} />
            </div>

            {/* Risk Filter */}
            <div className="flex items-center gap-2">
              <Skeleton className="w-5 h-5 rounded" variant="pulse" delay={600} />
              <Skeleton className="w-40 h-11 rounded-xl" variant="wave" delay={650} />
            </div>
          </div>

          {/* Results count */}
          <div className="mt-3">
            <Skeleton className="h-4 w-48 rounded-lg" variant="shimmer" delay={700} />
          </div>
        </div>

        {/* Students Grid - Cards View */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 animate-slideUp"
              style={{ animationDelay: `${750 + i * 50}ms` }}
            >
              {/* Avatar and Name */}
              <div className="flex items-start gap-4 mb-4">
                <Skeleton className="w-16 h-16 rounded-2xl flex-shrink-0" variant="pulse" delay={750 + i * 50} />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-32 rounded-lg" variant="shimmer" delay={800 + i * 50} />
                  <Skeleton className="h-4 w-24 rounded-lg" variant="shimmer" delay={850 + i * 50} />
                </div>
              </div>

              {/* Details */}
              <div className="space-y-2 mb-4">
                <Skeleton className="h-4 w-full rounded-lg" variant="wave" delay={900 + i * 50} />
                <Skeleton className="h-4 w-3/4 rounded-lg" variant="wave" delay={950 + i * 50} />
              </div>

              {/* Footer */}
              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <Skeleton className="flex-1 h-10 rounded-xl" variant="shimmer" delay={1000 + i * 50} />
                <Skeleton className="w-10 h-10 rounded-xl" variant="wave" delay={1050 + i * 50} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
    </LoadingTimeout>
  );
}
