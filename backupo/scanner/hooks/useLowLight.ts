/**
 * Low-light detection from video stream
 */

import { useEffect, useState } from 'react';

export function useLowLight(
  videoElement: HTMLVideoElement | null,
  threshold = 50
) {
  const [isLowLight, setIsLowLight] = useState(false);
  const [luminance, setLuminance] = useState(100);

  useEffect(() => {
    if (!videoElement) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let intervalId: NodeJS.Timeout;
    let lowLightFrames = 0;
    const requiredFrames = 4; // 2 seconds at 500ms interval

    const checkLuminance = () => {
      if (videoElement.readyState !== videoElement.HAVE_ENOUGH_DATA) return;

      // Sample center region only (more efficient)
      const sampleSize = 100;
      canvas.width = sampleSize;
      canvas.height = sampleSize;

      const vw = videoElement.videoWidth;
      const vh = videoElement.videoHeight;
      const sx = (vw - sampleSize) / 2;
      const sy = (vh - sampleSize) / 2;

      ctx.drawImage(
        videoElement,
        sx,
        sy,
        sampleSize,
        sampleSize,
        0,
        0,
        sampleSize,
        sampleSize
      );

      const imageData = ctx.getImageData(0, 0, sampleSize, sampleSize);
      const data = imageData.data;

      let sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        // Calculate relative luminance
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        sum += 0.299 * r + 0.587 * g + 0.114 * b;
      }

      const avgLuminance = sum / (sampleSize * sampleSize);
      setLuminance(Math.round(avgLuminance));

      // Require sustained low light to prevent flicker
      if (avgLuminance < threshold) {
        lowLightFrames++;
        if (lowLightFrames >= requiredFrames) {
          setIsLowLight(true);
        }
      } else {
        lowLightFrames = 0;
        setIsLowLight(false);
      }
    };

    intervalId = setInterval(checkLuminance, 500);

    return () => {
      clearInterval(intervalId);
    };
  }, [videoElement, threshold]);

  return { isLowLight, luminance };
}
