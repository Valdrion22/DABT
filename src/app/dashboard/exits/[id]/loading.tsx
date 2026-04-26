export default function ExitDetailsLoading() {
  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20">
      <div className="mx-auto max-w-[1400px] p-4 md:p-6 lg:p-8 space-y-6">
        {/* Back Button Skeleton */}
        <div className="h-10 w-32 bg-gray-200 rounded-xl animate-pulse" />

        {/* Hero Header Skeleton */}
        <div className="rounded-[32px] bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-600 p-8 md:p-12">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-white/20 rounded-2xl animate-pulse" />
            <div className="space-y-2">
              <div className="h-4 w-32 bg-white/20 rounded animate-pulse" />
              <div className="h-8 w-64 bg-white/20 rounded animate-pulse" />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white/10 rounded-2xl p-4 border border-white/20">
                <div className="h-3 w-20 bg-white/20 rounded animate-pulse mb-2" />
                <div className="h-6 w-24 bg-white/20 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>

        {/* Content Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {[1, 2].map((i) => (
              <div key={i} className="rounded-3xl bg-white border-2 border-slate-200 overflow-hidden">
                <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
                  <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
                </div>
                <div className="p-6 space-y-4">
                  <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 w-5/6 bg-gray-200 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-1">
            <div className="rounded-3xl bg-white border-2 border-slate-200 overflow-hidden">
              <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
                <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
              </div>
              <div className="p-6 space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
                    <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
