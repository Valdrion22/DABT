'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react';

/**
 * Dashboard Error Boundary
 *
 * Catches server component errors that would otherwise leave
 * loading.tsx skeletons spinning forever. This is the Next.js
 * file-convention error boundary — it catches errors from any
 * page.tsx or layout.tsx inside /dashboard.
 */
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error('[Dashboard Error]', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6" dir="rtl">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-red-100 p-8 text-center">
        <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-red-50 flex items-center justify-center">
          <AlertTriangle className="w-7 h-7 text-red-500" />
        </div>

        <h2 className="text-xl font-bold text-zinc-900 mb-2">
          حدث خطأ
        </h2>
        <p className="text-zinc-500 mb-6 text-sm">
          لم يتم تحميل الصفحة بشكل صحيح. يرجى المحاولة مرة أخرى.
        </p>

        <div className="flex gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors text-sm font-medium"
          >
            <RefreshCw className="w-4 h-4" />
            إعادة المحاولة
          </button>
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-5 py-2.5 bg-zinc-100 text-zinc-700 rounded-xl hover:bg-zinc-200 transition-colors text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            رجوع
          </button>
        </div>

        {process.env.NODE_ENV === 'development' && (
          <details className="mt-6 text-left" dir="ltr">
            <summary className="cursor-pointer text-xs text-zinc-400">
              Error details
            </summary>
            <pre className="mt-2 text-xs bg-zinc-50 p-3 rounded-lg overflow-auto max-h-32 text-zinc-600">
              {error.message}
              {error.stack && `\n\n${error.stack}`}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
}
