/**
 * New Exit Request Loading State
 */

import { Skeleton } from '@/components/ui/skeleton';
import { LoadingTimeout } from '@/components/ui/loading-timeout';

export default function NewExitLoading() {
  return (
    <LoadingTimeout>
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="animate-slideUp">
          <Skeleton className="h-8 w-56 rounded-xl mb-2" variant="shimmer" />
          <Skeleton className="h-5 w-80 rounded-lg" variant="shimmer" delay={50} />
        </div>

        {/* Wizard Card */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border-2 border-slate-200 animate-slideUp" style={{ animationDelay: '100ms' }}>
          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <Skeleton className="w-12 h-12 rounded-full mb-2" variant="pulse" delay={150 + i * 50} />
                  <Skeleton className="h-3 w-20 rounded" variant="shimmer" delay={200 + i * 50} />
                </div>
                {i < 3 && <Skeleton className="flex-1 h-1 mx-4" variant="wave" delay={250 + i * 50} />}
              </div>
            ))}
          </div>

          {/* Form Content */}
          <div className="space-y-6">
            <div>
              <Skeleton className="h-6 w-48 rounded-lg mb-4" variant="shimmer" delay={500} />
              <div className="grid grid-cols-2 gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 rounded-2xl" variant="wave" delay={550 + i * 50} />
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-between mt-8 pt-6 border-t border-slate-200">
            <Skeleton className="h-12 w-28 rounded-xl" variant="shimmer" delay={800} />
            <div className="flex gap-3">
              <Skeleton className="h-12 w-28 rounded-xl" variant="shimmer" delay={850} />
              <Skeleton className="h-12 w-32 rounded-xl" variant="shimmer" delay={900} />
            </div>
          </div>
        </div>
      </div>
    </div>
    </LoadingTimeout>
  );
}
