'use client';

/**
 * Dev Tools Initializer
 * Client component to initialize browser console dev tools
 */

import { useEffect } from 'react';
import { initCameraComposerGlobals } from '@/lib/dev-tools/camera-composer-manager';

export function DevToolsInitializer() {
  useEffect(() => {
    // Initialize camera composer globals
    initCameraComposerGlobals();
  }, []);

  return null;
}
