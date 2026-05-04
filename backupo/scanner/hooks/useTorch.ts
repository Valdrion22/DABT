/**
 * Torch (flashlight) control
 */

import { useEffect, useState } from 'react';

export function useTorch(videoElement: HTMLVideoElement | null) {
  const [isSupported, setIsSupported] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    if (!videoElement || !videoElement.srcObject) return;

    const stream = videoElement.srcObject as MediaStream;
    const track = stream.getVideoTracks()[0];

    if (!track) return;

    const capabilities = track.getCapabilities?.() as any;
    const supported = capabilities?.torch === true;
    setIsSupported(supported);

    return () => {
      if (isEnabled && track) {
        track.applyConstraints({ advanced: [{ torch: false }] as any }).catch(() => {});
      }
    };
  }, [videoElement]);

  const toggle = async () => {
    if (!videoElement || !videoElement.srcObject || !isSupported) return;

    const stream = videoElement.srcObject as MediaStream;
    const track = stream.getVideoTracks()[0];

    if (!track) return;

    try {
      const newState = !isEnabled;
      await track.applyConstraints({
        advanced: [{ torch: newState }] as any,
      });
      setIsEnabled(newState);
    } catch (error) {
      console.warn('Failed to toggle torch:', error);
    }
  };

  return {
    isSupported,
    isEnabled,
    toggle,
  };
}
