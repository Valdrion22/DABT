'use client';

import { useEffect } from 'react';
import { initViewportFix } from '@/lib/utils/viewport-fix';

/**
 * ViewportFix Component
 * 
 * Initializes the mobile viewport height fix on mount.
 * This component should be placed in the root layout.
 */
export function ViewportFix() {
  useEffect(() => {
    const cleanup = initViewportFix();
    return cleanup;
  }, []);

  return null;
}
