import { Skeleton } from '@/components/loading/skeletons';

export default function ScannerLoading() {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Camera preview skeleton */}
        <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-slate-800">
          <Skeleton className="w-full h-full bg-slate-700" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Skeleton className="w-32 h-32 rounded-full bg-slate-600" />
          </div>
        </div>
        
        {/* Controls skeleton */}
        <div className="flex justify-center gap-4">
          <Skeleton className="w-16 h-16 rounded-full bg-slate-700" />
          <Skeleton className="w-16 h-16 rounded-full bg-slate-700" />
        </div>
        
        {/* Status text skeleton */}
        <div className="text-center space-y-2">
          <Skeleton className="h-6 w-48 mx-auto bg-slate-700" />
          <Skeleton className="h-4 w-64 mx-auto bg-slate-700" />
        </div>
      </div>
    </div>
  );
}
