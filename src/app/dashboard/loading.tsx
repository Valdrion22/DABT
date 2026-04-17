/**
 * Dashboard Loading State
 * 
 * PERFORMANCE FIX 4: Suspense boundary skeleton
 * Shows immediately while dashboard data loads
 */

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      {/* Hero Section Skeleton */}
      <div className="mb-8 p-8 rounded-3xl bg-gradient-to-br from-purple-600 to-purple-800 animate-pulse">
        <div className="h-8 w-64 bg-white/20 rounded-lg mb-4" />
        <div className="h-4 w-96 bg-white/10 rounded-lg mb-8" />
        
        {/* Metrics Skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 rounded-2xl bg-white/10">
              <div className="h-4 w-16 bg-white/20 rounded mb-3" />
              <div className="h-8 w-20 bg-white/30 rounded mb-2" />
              <div className="h-3 w-24 bg-white/10 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="p-6 rounded-2xl bg-white animate-pulse">
            <div className="h-10 w-10 bg-gray-200 rounded-xl mb-4" />
            <div className="h-4 w-20 bg-gray-200 rounded" />
          </div>
        ))}
      </div>

      {/* Content Cards Skeleton */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-6 bg-white rounded-[22px] animate-pulse">
            <div className="h-4 w-24 bg-gray-200 rounded mb-4" />
            <div className="h-10 w-16 bg-gray-300 rounded mb-2" />
            <div className="h-3 w-32 bg-gray-200 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
