export default function AttendanceLoading() {
  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20">
      <div className="mx-auto max-w-[1800px] p-4 md:p-6 lg:p-8 space-y-6">
        {/* Hero Skeleton */}
        <div className="rounded-[32px] bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-8 md:p-12 animate-pulse">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-white/20" />
            <div>
              <div className="h-3 w-32 bg-white/20 rounded-full mb-2" />
              <div className="h-8 w-48 bg-white/20 rounded-full" />
            </div>
          </div>
          <div className="h-4 w-96 max-w-full bg-white/10 rounded-full mb-8" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white/10 rounded-2xl p-4 border border-white/10">
                <div className="h-3 w-16 bg-white/15 rounded-full mb-3" />
                <div className="h-8 w-12 bg-white/15 rounded-full" />
              </div>
            ))}
          </div>
        </div>

        {/* Content Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="rounded-3xl bg-white border-2 border-slate-200 p-6 animate-pulse">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-slate-200" />
                <div>
                  <div className="h-5 w-32 bg-slate-200 rounded-full mb-2" />
                  <div className="h-3 w-24 bg-slate-100 rounded-full" />
                </div>
              </div>
              <div className="flex justify-center mb-8">
                <div className="w-48 h-48 rounded-full bg-slate-100" />
              </div>
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-20 bg-slate-100 rounded-2xl" />
                ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="rounded-3xl bg-white border-2 border-slate-200 overflow-hidden animate-pulse">
              <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-200" />
                  <div>
                    <div className="h-5 w-40 bg-slate-200 rounded-full mb-2" />
                    <div className="h-3 w-56 bg-slate-100 rounded-full" />
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 bg-slate-100 rounded-xl" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
