'use client';

import { useState, useEffect, ReactNode } from 'react';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';

/**
 * LoadingTimeout — safety net for loading.tsx skeletons.
 *
 * If a page's server component hangs (auth timeout, DB error, network issue),
 * the Next.js loading.tsx skeleton would spin forever because there's no
 * natural exit. This wrapper adds a client-side timeout that replaces the
 * skeleton with a recovery UI after `timeout` ms.
 *
 * How it works with Next.js:
 * - loading.tsx renders immediately during navigation/refresh
 * - Once the page server component resolves, Next.js swaps loading.tsx out
 * - If it NEVER resolves, this timeout kicks in and shows a retry button
 */
export function LoadingTimeout({
  children,
  timeout = 12000,
}: {
  children: ReactNode;
  timeout?: number;
}) {
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), timeout);
    return () => clearTimeout(timer);
  }, [timeout]);

  if (!timedOut) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[50vh] flex items-center justify-center p-6" dir="rtl">
      <div className="max-w-sm w-full text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-full bg-amber-50 flex items-center justify-center">
          <WifiOff className="w-6 h-6 text-amber-500" />
        </div>
        <h3 className="text-lg font-semibold text-zinc-800">
          التحميل يستغرق وقتاً طويلاً
        </h3>
        <p className="text-sm text-zinc-500">
          قد تكون هناك مشكلة في الاتصال. يرجى المحاولة مرة أخرى.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors text-sm font-medium"
        >
          <RefreshCw className="w-4 h-4" />
          إعادة تحميل الصفحة
        </button>
      </div>
    </div>
  );
}
