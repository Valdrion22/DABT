/**
 * Scanner Page Loading State
 * 
 * Apple-inspired dark mode loading with smooth animations
 */

import { Skeleton } from '@/components/ui/skeleton';
import { LoadingTimeout } from '@/components/ui/loading-timeout';

export default function ScannerLoading() {
  return (
    <LoadingTimeout>
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Camera preview skeleton with breathing animation */}
        <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-slate-800 animate-slideUp">
          <Skeleton className="w-full h-full bg-slate-700" variant="pulse" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Skeleton className="w-32 h-32 rounded-full bg-slate-600 animate-breathe" variant="pulse" />
          </div>
          {/* Scanning line effect */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-1 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent animate-wave" />
          </div>
        </div>
        
        {/* Controls skeleton with staggered entrance */}
        <div className="flex justify-center gap-4">
          <Skeleton 
            className="w-16 h-16 rounded-full bg-slate-700 animate-slideUp" 
            variant="pulse" 
            delay={100}
          />
          <Skeleton 
            className="w-16 h-16 rounded-full bg-slate-700 animate-slideUp" 
            variant="pulse" 
            delay={150}
          />
        </div>
        
        {/* Status text skeleton with shimmer */}
        <div className="text-center space-y-2">
          <Skeleton 
            className="h-6 w-48 mx-auto bg-slate-700 animate-slideUp" 
            variant="shimmer" 
            delay={200}
          />
          <Skeleton 
            className="h-4 w-64 mx-auto bg-slate-700 animate-slideUp" 
            variant="shimmer" 
            delay={250}
          />
        </div>
      </div>
    </div>
    </LoadingTimeout>
  );
}

