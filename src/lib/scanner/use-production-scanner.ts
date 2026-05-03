/**
 * Production QR Scanner Hook
 * Simplified wrapper for hallway scanner
 */

import { useEffect, useRef, useState } from 'react';
import { decodeQR } from '@/lib/scanner';

export function useProductionQRScanner(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  enabled: boolean,
  onScan: (data: string) => void,
  mode: 'single' | 'multi' = 'single'
) {
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastScanRef = useRef<string>('');
  const lastScanTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    (async () => {
      try {
        setCameraReady(false);
        setCameraError(null);

        // Wait for video element
        const waitForVideoElement = async (): Promise<HTMLVideoElement> => {
          const startedAt = Date.now();
          while (!videoRef.current) {
            if (cancelled) throw new Error('Scanner cancelled');
            if (Date.now() - startedAt > 5000) {
              throw new Error('Video element not ready');
            }
            await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
          }
          return videoRef.current;
        };

        const videoElement = await waitForVideoElement();

        // Request camera
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: 'environment' },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            }
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1920 }, height: { ideal: 1080 } }
          });
        }

        if (cancelled) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;
        videoElement.srcObject = stream;
        videoElement.setAttribute('playsinline', '');
        videoElement.muted = true;

        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Video load timeout')), 10000);
          videoElement.onloadedmetadata = () => {
            clearTimeout(timeout);
            videoElement.play().then(() => resolve()).catch(reject);
          };
        });

        if (cancelled) return;

        // Scanning loop
        const scanFrame = async () => {
          if (cancelled || !videoRef.current || videoRef.current.readyState !== videoRef.current.HAVE_ENOUGH_DATA) {
            animationFrameRef.current = requestAnimationFrame(scanFrame);
            return;
          }

          try {
            const result = await decodeQR(videoRef.current, {
              mode: 'single',
              priority: 'balanced',
            });

            if (result && result.studentId && !cancelled) {
              const now = Date.now();
              const debounceMs = 1000;
              
              if (result.studentId !== lastScanRef.current || now - lastScanTimeRef.current >= debounceMs) {
                lastScanRef.current = result.studentId;
                lastScanTimeRef.current = now;
                onScan(result.studentId);
              }
            }
          } catch {
            // Ignore decode errors
          }

          if (!cancelled) {
            animationFrameRef.current = requestAnimationFrame(scanFrame);
          }
        };

        animationFrameRef.current = requestAnimationFrame(scanFrame);

        if (!cancelled) {
          setCameraReady(true);
        }
      } catch (err: any) {
        if (!cancelled) {
          setCameraError(
            err?.name === 'NotAllowedError'
              ? 'Camera permission denied'
              : err?.name === 'NotFoundError'
              ? 'No camera found'
              : err?.message || 'Camera error'
          );
        }
      }
    })();

    return () => {
      cancelled = true;
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      
      setCameraReady(false);
      setCameraError(null);
    };
  }, [enabled, videoRef, onScan, mode]);

  return { cameraReady, cameraError };
}
