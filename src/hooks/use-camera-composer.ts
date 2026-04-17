/**
 * useCameraComposer Hook
 * React hook for camera composer dev tool integration
 */

import { useState, useEffect } from 'react';
import { CameraComposerManager } from '@/lib/dev-tools/camera-composer-manager';

export function useCameraComposer() {
  const [state, setState] = useState(CameraComposerManager.getState());

  useEffect(() => {
    const unsubscribe = CameraComposerManager.subscribe(() => {
      setState(CameraComposerManager.getState());
    });

    return unsubscribe;
  }, []);

  return {
    isEnabled: state.isEnabled,
    isOpen: state.isOpen,
    open: () => CameraComposerManager.open(),
    close: () => CameraComposerManager.close(),
    toggle: () => CameraComposerManager.toggle()
  };
}
