export default function AbsencesLoading() {
  return (
    <div className="w-full space-y-8 max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8 min-h-screen bg-slate-50">
      {/* Header Skeleton */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 animate-pulse">
        <div className="h-8 bg-slate-200 rounded-lg w-64 mb-3"></div>
        <div className="h-4 bg-slate-200 rounded-lg w-96"></div>
      </div>
      
      {/* Metrics Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 animate-pulse">
            <div className="h-12 w-12 bg-slate-200 rounded-2xl mb-4"></div>
            <div className="h-10 bg-slate-200 rounded-lg w-20 mb-2"></div>
            <div className="h-4 bg-slate-200 rounded-lg w-32"></div>
          </div>
        ))}
      </div>
      
      {/* Content Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 animate-pulse">
          <div className="h-6 bg-slate-200 rounded-lg w-48 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-xl"></div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 animate-pulse">
          <div className="h-6 bg-slate-200 rounded-lg w-48 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
