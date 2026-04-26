/**
 * Exits Page Loading State - Smart Skeleton
 * Matches the exact structure of exits-client.tsx
 */

import { Skeleton, ExitRequestSkeleton } from '@/components/ui/skeleton';
import { LoadingTimeout } from '@/components/ui/loading-timeout';

export default function ExitsLoading() {
  return (
    <LoadingTimeout>
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      {/* Sticky Header - Matches real header */}
      <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 shadow-sm animate-slideUp">
        <div className="max-w-[1600px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Skeleton className="w-12 h-12 rounded-2xl" variant="pulse" />
              <div>
                <Skeleton className="h-8 w-48 rounded-lg mb-2" variant="shimmer" delay={50} />
                <Skeleton className="h-4 w-64 rounded-lg" variant="shimmer" delay={100} />
              </div>
            </div>
            
            {/* Quick Stats Pills */}
            <div className="flex items-center gap-3 flex-wrap">
              {[0, 1, 2].map((i) => (
                <div 
                  key={i}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-50 border-2 border-purple-200 animate-slideUp"
                  style={{ animationDelay: `${200 + i * 100}ms` }}
                >
                  <Skeleton className="w-4 h-4 rounded" variant="pulse" delay={200 + i * 100} />
                  <div>
                    <Skeleton className="h-3 w-16 rounded mb-1" variant="shimmer" delay={250 + i * 100} />
                    <Skeleton className="h-6 w-8 rounded" variant="shimmer" delay={300 + i * 100} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 py-8 space-y-8">
        {/* Hero Stats Grid - 4 cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="relative overflow-hidden rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm animate-slideUp"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-center justify-between mb-4">
                <Skeleton className="w-14 h-14 rounded-2xl" variant="pulse" delay={i * 80} />
                <Skeleton className="w-8 h-8 rounded-lg" variant="wave" delay={i * 80 + 50} />
              </div>
              <Skeleton className="h-12 w-20 rounded-xl mb-2" variant="shimmer" delay={i * 80 + 100} />
              <Skeleton className="h-4 w-32 rounded-lg" variant="shimmer" delay={i * 80 + 150} />
            </div>
          ))}
        </div>

        {/* Main Action Cards - 3 cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-3xl bg-white border-2 border-slate-200 p-8 shadow-sm animate-slideUp"
              style={{ animationDelay: `${500 + i * 100}ms` }}
            >
              <Skeleton className="w-20 h-20 rounded-2xl mb-6" variant="pulse" delay={500 + i * 100} />
              <Skeleton className="h-8 w-40 rounded-lg mb-3" variant="shimmer" delay={550 + i * 100} />
              <Skeleton className="h-4 w-full rounded-lg mb-2" variant="wave" delay={600 + i * 100} />
              <Skeleton className="h-4 w-3/4 rounded-lg mb-6" variant="wave" delay={650 + i * 100} />
              <Skeleton className="h-6 w-32 rounded-lg" variant="shimmer" delay={700 + i * 100} />
            </div>
          ))}
        </div>

        {/* Monitoring Section - 2 columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Monitoring Card */}
          <div className="lg:col-span-1 rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm animate-slideUp" style={{ animationDelay: '800ms' }}>
            <div className="flex items-center justify-between mb-6">
              <Skeleton className="h-6 w-32 rounded-lg" variant="shimmer" delay={800} />
              <Skeleton className="h-6 w-16 rounded-full" variant="pulse" delay={850} />
            </div>
            
            {/* Circular Progress */}
            <div className="flex items-center justify-center mb-8">
              <Skeleton className="w-48 h-48 rounded-full" variant="pulse" delay={900} />
            </div>

            {/* Status Indicators */}
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 animate-slideUp"
                  style={{ animationDelay: `${1000 + i * 100}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-12 h-12 rounded-xl" variant="pulse" delay={1000 + i * 100} />
                    <div>
                      <Skeleton className="h-4 w-20 rounded mb-1" variant="shimmer" delay={1050 + i * 100} />
                      <Skeleton className="h-3 w-24 rounded" variant="shimmer" delay={1100 + i * 100} />
                    </div>
                  </div>
                  <Skeleton className="h-10 w-12 rounded-xl" variant="wave" delay={1150 + i * 100} />
                </div>
              ))}
            </div>
          </div>

          {/* Recent Departures - 2 columns */}
          <div className="lg:col-span-2 rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm animate-slideUp" style={{ animationDelay: '900ms' }}>
            <div className="flex items-center justify-between mb-6">
              <Skeleton className="h-6 w-40 rounded-lg" variant="shimmer" delay={900} />
              <Skeleton className="h-10 w-32 rounded-xl" variant="wave" delay={950} />
            </div>
            
            <div className="space-y-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 animate-slideUp"
                  style={{ animationDelay: `${1000 + i * 60}ms` }}
                >
                  <Skeleton className="w-14 h-14 rounded-xl flex-shrink-0" variant="pulse" delay={1000 + i * 60} />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-36 rounded-lg" variant="shimmer" delay={1050 + i * 60} />
                    <Skeleton className="h-4 w-28 rounded-lg" variant="shimmer" delay={1100 + i * 60} />
                  </div>
                  <Skeleton className="w-20 h-7 rounded-full" variant="wave" delay={1150 + i * 60} />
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
