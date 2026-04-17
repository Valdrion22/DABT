'use client';

/**
 * Backwards-compatible component name.
 * Renders a Supabase status pill in development.
 */
import { useEffect, useState } from 'react';

export function MockDataIndicator() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(process.env.NODE_ENV !== 'production');
  }, []);
  if (!show) return null;
  return (
    <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-lg">
      Supabase Mode
    </div>
  );
}

export function ProductionWarningBanner() {
  return null;
}
