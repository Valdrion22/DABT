/**
 * Find Student Page Loading State - Smart Skeleton
 * Matches the exact structure of FindStudentPage.tsx
 * Responsive: Mobile, Tablet, Desktop layouts
 */

import { Skeleton } from '@/components/ui/skeleton';
import { LoadingTimeout } from '@/components/ui/loading-timeout';

export default function FindStudentLoading() {
  return (
    <LoadingTimeout>
    <>
      {/* Mobile Layout - < 640px */}
      <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-50 md:hidden">
        {/* Premium Header with Gradient */}
        <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 px-4 pt-safe animate-slideUp">
          <div className="py-4">
            <div className="flex items-center gap-2 mb-1">
              <Skeleton className="w-8 h-8 rounded-full bg-white/20" variant="pulse" />
              <Skeleton className="h-5 w-32 rounded-lg bg-white/30" variant="shimmer" delay={50} />
            </div>
            <Skeleton className="h-4 w-48 rounded-lg bg-white/20" variant="shimmer" delay={100} />
          </div>
        </div>

        {/* Search with floating effect */}
        <div className="px-4 -mt-6 relative z-10">
          <div className="animate-slideUp" style={{ animationDelay: '150ms' }}>
            <Skeleton className="w-full h-12 rounded-2xl shadow-lg" variant="shimmer" delay={150} />
          </div>
        </div>

        {/* Results placeholder */}
        <div className="px-4 pb-4 mt-4">
          <div className="space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-4 shadow-sm border border-zinc-200 animate-slideUp"
                style={{ animationDelay: `${250 + i * 60}ms` }}
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" variant="pulse" delay={250 + i * 60} />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-32 rounded-lg" variant="shimmer" delay={300 + i * 60} />
                    <Skeleton className="h-4 w-24 rounded-lg" variant="shimmer" delay={350 + i * 60} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tablet Layout - 640px – 1023px */}
      <div className="hidden md:block lg:hidden min-h-screen bg-gradient-to-br from-zinc-50 via-white to-blue-50/30 p-6">
        {/* Premium Header */}
        <div className="mb-6 animate-slideUp">
          <div className="flex items-center gap-3 mb-2">
            <Skeleton className="w-10 h-10 rounded-2xl" variant="pulse" />
            <div>
              <Skeleton className="h-6 w-40 rounded-lg mb-1" variant="shimmer" delay={50} />
              <Skeleton className="h-4 w-48 rounded-lg" variant="shimmer" delay={100} />
            </div>
          </div>
        </div>

        {/* Premium Search */}
        <div className="mb-6 animate-slideUp" style={{ animationDelay: '150ms' }}>
          <Skeleton className="w-full h-12 rounded-2xl" variant="shimmer" delay={150} />
        </div>

        {/* Results — 2-column grid */}
        <div className="grid grid-cols-2 gap-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-4 shadow-sm border border-zinc-200 animate-slideUp"
              style={{ animationDelay: `${250 + i * 50}ms` }}
            >
              <div className="flex items-center gap-3 mb-3">
                <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" variant="pulse" delay={250 + i * 50} />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-28 rounded-lg" variant="shimmer" delay={300 + i * 50} />
                  <Skeleton className="h-4 w-20 rounded-lg" variant="shimmer" delay={350 + i * 50} />
                </div>
              </div>
              <Skeleton className="h-10 w-full rounded-xl" variant="wave" delay={400 + i * 50} />
            </div>
          ))}
        </div>
      </div>

      {/* Desktop Layout - ≥ 1024px */}
      <div className="hidden lg:block min-h-screen bg-zinc-50">
        <div className="flex h-screen">
          {/* Left panel — search */}
          <div className="w-[300px] bg-white border-e-[0.5px] border-zinc-200 flex flex-col animate-slideUp">
            <div className="p-3 border-b-[0.5px] border-zinc-100">
              <Skeleton className="w-full h-10 rounded-xl" variant="shimmer" />
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              <div className="space-y-1.5">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <div
                    key={i}
                    className="bg-zinc-50 rounded-xl p-3 animate-slideUp"
                    style={{ animationDelay: `${100 + i * 40}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-lg flex-shrink-0" variant="pulse" delay={100 + i * 40} />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-4 w-24 rounded-lg" variant="shimmer" delay={150 + i * 40} />
                        <Skeleton className="h-3 w-20 rounded-lg" variant="shimmer" delay={200 + i * 40} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel — detail placeholder */}
          <div className="flex-1 overflow-y-auto p-6 animate-slideUp" style={{ animationDelay: '200ms' }}>
            <div className="max-w-2xl">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200">
                <div className="flex items-center gap-4 mb-6">
                  <Skeleton className="w-20 h-20 rounded-2xl flex-shrink-0" variant="pulse" delay={200} />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-7 w-48 rounded-lg" variant="shimmer" delay={250} />
                    <Skeleton className="h-5 w-32 rounded-lg" variant="shimmer" delay={300} />
                  </div>
                </div>

                <div className="space-y-4">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="animate-slideUp" style={{ animationDelay: `${350 + i * 60}ms` }}>
                      <Skeleton className="h-4 w-24 rounded-lg mb-2" variant="shimmer" delay={350 + i * 60} />
                      <Skeleton className="h-12 w-full rounded-xl" variant="wave" delay={400 + i * 60} />
                    </div>
                  ))}
                </div>

                <div className="flex gap-3 mt-6">
                  <Skeleton className="flex-1 h-12 rounded-xl" variant="shimmer" delay={700} />
                  <Skeleton className="flex-1 h-12 rounded-xl" variant="wave" delay={750} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
    </LoadingTimeout>
  );
}
