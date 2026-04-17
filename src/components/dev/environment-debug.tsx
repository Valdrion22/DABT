'use client';

import { useEffect, useState } from 'react';

/**
 * Environment Debug Component
 * Shows current environment configuration
 * Only visible in development mode
 */
export function EnvironmentDebug() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient || process.env.NODE_ENV === 'production') {
    return null;
  }

  const envVars = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'configured' : undefined,
    NODE_ENV: process.env.NODE_ENV,
  };

  return (
    <div className="fixed bottom-4 right-4 z-[9999] max-w-sm">
      <details className="bg-slate-900 text-white rounded-lg shadow-2xl border border-slate-700">
        <summary className="px-4 py-2 cursor-pointer hover:bg-slate-800 rounded-t-lg font-mono text-xs flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          ENV DEBUG
        </summary>
        <div className="p-4 space-y-2 text-xs font-mono border-t border-slate-700">
          <div className="flex items-center gap-2 mb-3">
            <span className="font-bold">Data Mode:</span>
            <span className="px-2 py-1 rounded bg-green-600">SUPABASE</span>
          </div>
          
          <div className="space-y-1 text-slate-300">
            {Object.entries(envVars).map(([key, value]) => (
              <div key={key} className="flex flex-col gap-1">
                <span className="text-slate-500">{key}:</span>
                <span className="text-white break-all pl-2">
                  {value || <span className="text-red-400">undefined</span>}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3 pt-3 border-t border-slate-700">
            <p className="text-slate-400 text-[10px]">
              <>✅ Using Supabase configuration.</>
            </p>
          </div>
        </div>
      </details>
    </div>
  );
}
