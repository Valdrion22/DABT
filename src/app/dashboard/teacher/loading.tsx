/**
 * Teacher Dashboard Loading State - Smart Skeleton
 * Matches the exact structure of teacher-dashboard-client.tsx
 */

import { Skeleton, DashboardHeroSkeleton, QuickActionsSkeleton, KPICardSkeleton } from '@/components/ui/skeleton';
import { LoadingTimeout } from '@/components/ui/loading-timeout';

export default function TeacherDashboardLoading() {
  return (
    <LoadingTimeout>
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      <div className="max-w-[1600px] mx-auto p-6 space-y-8">
        {/* Hero Section with Gradient */}
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-600 shadow-2xl shadow-purple-500/20 animate-slideUp">
          <div className="relative z-10 p-8 md:p-12">
            {/* Greeting */}
            <div className="mb-8">
              <Skeleton className="h-10 w-64 rounded-xl bg-white/30 mb-2" variant="shimmer" />
              <Skeleton className="h-5 w-96 max-w-full rounded-lg bg-white/20" variant="shimmer" delay={50} />
            </div>

            {/* Hero Metrics - 4 cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 animate-slideUp"
                  style={{ animationDelay: `${100 + i * 50}ms` }}
                >
                  <Skeleton className="w-5 h-5 rounded bg-white/20 mb-3" variant="pulse" delay={100 + i * 50} />
                  <Skeleton className="h-8 w-16 rounded-lg bg-white/30 mb-1" variant="wave" delay={150 + i * 50} />
                  <Skeleton className="h-4 w-24 rounded-lg bg-white/15" variant="shimmer" delay={200 + i * 50} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quick Actions Grid - 6 cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all animate-slideUp"
              style={{ animationDelay: `${400 + i * 60}ms` }}
            >
              <Skeleton className="w-12 h-12 rounded-xl mb-4" variant="pulse" delay={400 + i * 60} />
              <Skeleton className="h-4 w-20 rounded-lg mb-1" variant="shimmer" delay={450 + i * 60} />
              <Skeleton className="h-3 w-16 rounded-lg" variant="shimmer" delay={500 + i * 60} />
            </div>
          ))}
        </div>

        {/* KPI Cards - 4 cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-6 bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-sm animate-slideUp"
              style={{ animationDelay: `${800 + i * 80}ms` }}
            >
              <div className="flex items-center justify-between mb-5">
                <Skeleton className="h-3 w-24 rounded" variant="shimmer" delay={800 + i * 80} />
                <Skeleton className="w-9 h-9 rounded-[10px]" variant="pulse" delay={850 + i * 80} />
              </div>
              <Skeleton className="h-10 w-20 rounded-lg mb-4" variant="wave" delay={900 + i * 80} />
              <Skeleton className="h-4 w-32 rounded-lg" variant="shimmer" delay={950 + i * 80} />
            </div>
          ))}
        </div>

        {/* Recent Activity Section */}
        <section className="bg-white rounded-[22px] shadow-sm p-6 animate-slideUp" style={{ animationDelay: '1200ms' }}>
          <Skeleton className="h-6 w-36 rounded-lg mb-4" variant="shimmer" delay={1200} />
          <div className="space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-3 rounded-lg animate-slideUp"
                style={{ animationDelay: `${1300 + i * 60}ms` }}
              >
                <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" variant="pulse" delay={1300 + i * 60} />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40 rounded-lg" variant="shimmer" delay={1350 + i * 60} />
                  <Skeleton className="h-3 w-32 rounded-lg" variant="shimmer" delay={1400 + i * 60} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
    </LoadingTimeout>
  );
}

