/**
 * Behavior Dashboard Loading State - Smart Skeleton
 * Matches the exact structure of behavior-client.tsx
 */

import { Skeleton, DashboardHeroSkeleton, StatCardsSkeleton, BehaviorIncidentSkeleton, LeaderboardSkeleton } from '@/components/ui/skeleton';
import { LoadingTimeout } from '@/components/ui/loading-timeout';

export default function BehaviorLoading() {
  return (
    <LoadingTimeout>
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20">
      <div className="mx-auto max-w-[1800px] p-4 md:p-6 lg:p-8 space-y-6">
        {/* Hero Header - Matches purple gradient hero */}
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-600 shadow-2xl shadow-purple-500/20 animate-slideUp">
          <div className="relative z-10 p-8 md:p-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Skeleton className="w-14 h-14 rounded-2xl bg-white/20" variant="pulse" />
                <div>
                  <Skeleton className="h-4 w-32 rounded-lg bg-white/20 mb-2" variant="shimmer" delay={50} />
                  <Skeleton className="h-10 w-64 rounded-lg bg-white/30" variant="shimmer" delay={100} />
                </div>
              </div>
              <Skeleton className="w-12 h-12 rounded-xl bg-white/20" variant="pulse" delay={150} />
            </div>

            <Skeleton className="h-6 w-96 max-w-full rounded-lg bg-white/20 mb-8" variant="shimmer" delay={200} />

            {/* New Behavior Button + Quick Exit */}
            <div className="mb-8 flex flex-col md:flex-row gap-4">
              <div className="flex-1 bg-white rounded-[24px] p-6 animate-slideUp" style={{ animationDelay: '250ms' }}>
                <div className="flex items-center gap-4">
                  <Skeleton className="w-14 h-14 rounded-[18px]" variant="pulse" delay={250} />
                  <div className="flex-1">
                    <Skeleton className="h-6 w-48 rounded-lg mb-1" variant="shimmer" delay={300} />
                    <Skeleton className="h-4 w-32 rounded-lg" variant="shimmer" delay={350} />
                  </div>
                  <Skeleton className="w-6 h-6 rounded" variant="wave" delay={400} />
                </div>
              </div>
              <div className="md:w-auto bg-white/20 rounded-[24px] p-6 animate-slideUp" style={{ animationDelay: '300ms' }}>
                <div className="flex items-center gap-3">
                  <Skeleton className="w-12 h-12 rounded-[16px] bg-white/30" variant="pulse" delay={300} />
                  <div>
                    <Skeleton className="h-5 w-24 rounded-lg bg-white/30 mb-1" variant="shimmer" delay={350} />
                    <Skeleton className="h-3 w-20 rounded-lg bg-white/20" variant="shimmer" delay={400} />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats - 4 cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 animate-slideUp"
                  style={{ animationDelay: `${350 + i * 50}ms` }}
                >
                  <Skeleton className="h-3 w-16 rounded bg-white/20 mb-2" variant="shimmer" delay={350 + i * 50} />
                  <Skeleton className="h-8 w-12 rounded-lg bg-white/30 mb-1" variant="wave" delay={400 + i * 50} />
                  <Skeleton className="h-3 w-20 rounded bg-white/15" variant="shimmer" delay={450 + i * 50} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Violation Statistics */}
        <section className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60 animate-slideUp" style={{ animationDelay: '600ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <Skeleton className="w-12 h-12 rounded-2xl" variant="pulse" delay={600} />
            <div>
              <Skeleton className="h-6 w-40 rounded-lg mb-1" variant="shimmer" delay={650} />
              <Skeleton className="h-4 w-32 rounded-lg" variant="shimmer" delay={700} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-gradient-to-br from-slate-50 to-white rounded-2xl p-5 border border-slate-200 animate-slideUp"
                style={{ animationDelay: `${750 + i * 60}ms` }}
              >
                <Skeleton className="h-8 w-12 rounded-lg mb-1" variant="shimmer" delay={750 + i * 60} />
                <Skeleton className="h-4 w-24 rounded-lg mb-3" variant="shimmer" delay={800 + i * 60} />
                <Skeleton className="h-2 w-full rounded-full mb-1" variant="wave" delay={850 + i * 60} />
                <Skeleton className="h-3 w-16 rounded" variant="pulse" delay={900 + i * 60} />
              </div>
            ))}
          </div>
        </section>

        {/* Latest Incidents */}
        <section className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60 animate-slideUp" style={{ animationDelay: '1000ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <Skeleton className="w-12 h-12 rounded-2xl" variant="pulse" delay={1000} />
            <div>
              <Skeleton className="h-6 w-36 rounded-lg mb-1" variant="shimmer" delay={1050} />
              <Skeleton className="h-4 w-28 rounded-lg" variant="shimmer" delay={1100} />
            </div>
          </div>

          <div className="space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 animate-slideUp"
                style={{ animationDelay: `${1150 + i * 60}ms` }}
              >
                <Skeleton className="w-14 h-14 rounded-xl flex-shrink-0" variant="pulse" delay={1150 + i * 60} />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-36 rounded-lg" variant="shimmer" delay={1200 + i * 60} />
                  <Skeleton className="h-4 w-28 rounded-lg" variant="shimmer" delay={1250 + i * 60} />
                  <Skeleton className="h-3 w-24 rounded-lg" variant="wave" delay={1300 + i * 60} />
                </div>
                <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" variant="wave" delay={1350 + i * 60} />
              </div>
            ))}
          </div>
        </section>

        {/* Leaderboards - 2 columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Performers */}
          <div className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60 animate-slideUp" style={{ animationDelay: '1500ms' }}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Skeleton className="w-12 h-12 rounded-2xl" variant="pulse" delay={1500} />
                <div>
                  <Skeleton className="h-6 w-32 rounded-lg mb-1" variant="shimmer" delay={1550} />
                  <Skeleton className="h-4 w-40 rounded-lg" variant="shimmer" delay={1600} />
                </div>
              </div>
              <Skeleton className="w-6 h-6 rounded" variant="pulse" delay={1650} />
            </div>

            <div className="space-y-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 animate-slideUp"
                  style={{ animationDelay: `${1700 + i * 70}ms` }}
                >
                  <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" variant="pulse" delay={1700 + i * 70} />
                  <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" variant="pulse" delay={1750 + i * 70} />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-28 rounded-lg" variant="shimmer" delay={1800 + i * 70} />
                    <Skeleton className="h-3 w-20 rounded-lg" variant="shimmer" delay={1850 + i * 70} />
                  </div>
                  <Skeleton className="w-12 h-10 rounded-lg" variant="wave" delay={1900 + i * 70} />
                </div>
              ))}
            </div>
          </div>

          {/* Attention Needed */}
          <div className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60 animate-slideUp" style={{ animationDelay: '1600ms' }}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Skeleton className="w-12 h-12 rounded-2xl" variant="pulse" delay={1600} />
                <div>
                  <Skeleton className="h-6 w-36 rounded-lg mb-1" variant="shimmer" delay={1650} />
                  <Skeleton className="h-4 w-32 rounded-lg" variant="shimmer" delay={1700} />
                </div>
              </div>
              <Skeleton className="w-6 h-6 rounded" variant="pulse" delay={1750} />
            </div>

            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-orange-50 border-2 border-orange-200 animate-slideUp"
                  style={{ animationDelay: `${1800 + i * 70}ms` }}
                >
                  <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" variant="pulse" delay={1800 + i * 70} />
                  <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" variant="pulse" delay={1850 + i * 70} />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-28 rounded-lg" variant="shimmer" delay={1900 + i * 70} />
                    <Skeleton className="h-3 w-20 rounded-lg" variant="shimmer" delay={1950 + i * 70} />
                  </div>
                  <Skeleton className="w-12 h-10 rounded-lg" variant="wave" delay={2000 + i * 70} />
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

