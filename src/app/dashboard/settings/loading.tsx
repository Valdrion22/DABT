/**
 * Settings Page Loading State
 * 
 * Apple-inspired settings loading with smooth animations
 */

import { Skeleton } from '@/components/ui/skeleton';
import { LoadingTimeout } from '@/components/ui/loading-timeout';

export default function SettingsLoading() {
  return (
    <LoadingTimeout>
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-50 via-white to-gray-50" dir="rtl">
      {/* Header skeleton with shimmer */}
      <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-black/[0.08] animate-slideUp">
        <div className="px-8 h-16 flex items-center">
          <Skeleton className="h-6 w-32" variant="shimmer" />
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar skeleton with staggered animation */}
        <div className="hidden md:block w-64 border-l border-black/[0.08] bg-white/50 backdrop-blur-xl p-4">
          <div className="space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton 
                key={i} 
                className="h-12 w-full rounded-xl animate-slideUp" 
                variant="shimmer"
                delay={i * 60}
              />
            ))}
          </div>
        </div>

        {/* Content skeleton with smooth entrance */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-4xl mx-auto space-y-6">
            {[0, 1, 2].map((i) => (
              <div 
                key={i} 
                className="bg-white rounded-2xl p-6 space-y-4 animate-slideUp border border-black/[0.08]"
                style={{ animationDelay: `${100 + i * 80}ms` }}
              >
                <Skeleton className="h-6 w-40 mb-4" variant="shimmer" delay={100 + i * 80} />
                <Skeleton className="h-12 w-full rounded-xl" variant="wave" delay={150 + i * 80} />
                <Skeleton className="h-12 w-full rounded-xl" variant="wave" delay={200 + i * 80} />
                <Skeleton className="h-24 w-full rounded-xl" variant="wave" delay={250 + i * 80} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </LoadingTimeout>
  );
}

