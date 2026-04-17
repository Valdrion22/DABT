/**
 * Camera access and lifecycle management
 */

import { useEffect, useRef, useState } from 'react';

export type CameraState =
  | 'idle'
  | 'requesting'
  | 'tap-to-start'
  | 'ready'
  | 'denied'
  | 'https-required'
  | 'not-supported'
  | 'error';

export interface CameraError {
  code: string;
  message: string;
}

export function useCamera() {
  const [state, setState] = useState<CameraState>('idle');
  const [error, setError] = useState<CameraError | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const isHttps =
    typeof window !== 'undefined' &&
    (window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost');

  const isSupported =
    typeof navigator !== 'undefined' &&
    typeof navigator.mediaDevices !== 'undefined' &&
    typeof navigator.mediaDevices.getUserMedia === 'function';

  const requestCamera = async () => {
    // Debug logging
    console.log('🎥 Camera Request Debug:', {
      isHttps,
      isSupported,
      hasNavigator: typeof navigator !== 'undefined',
      hasMediaDevices: typeof navigator !== 'undefined' && typeof navigator.mediaDevices !== 'undefined',
      hasGetUserMedia: typeof navigator !== 'undefined' && 
        typeof navigator.mediaDevices !== 'undefined' && 
        typeof navigator.mediaDevices.getUserMedia === 'function',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'N/A'
    });

    if (!isHttps) {
      console.error('❌ HTTPS required');
      setState('https-required');
      return;
    }

    if (!isSupported) {
      console.error('❌ Camera API not supported');
      setState('not-supported');
      return;
    }

    setState('requesting');
    console.log('📸 Requesting camera access...');

    try {
      let stream: MediaStream | null = null;
      
      // Try rear camera first (for mobile devices)
      try {
        console.log('🔄 Trying rear camera (environment)...');
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 1280 },
          },
        });
        console.log('✅ Rear camera found');
      } catch (rearError) {
        console.log('⚠️ Rear camera not found, trying any camera...');
        // Fallback to any available camera (for desktop/laptops)
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 1280 },
          },
        });
        console.log('✅ Front/default camera found');
      }

      if (!stream) {
        throw new Error('No camera stream available');
      }

      console.log('✅ Camera access granted');
      streamRef.current = stream;

      // Small delay to ensure video element is mounted (iOS fix)
      await new Promise(resolve => setTimeout(resolve, 100));

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Force video attributes for iOS
        videoRef.current.setAttribute('playsinline', '');
        videoRef.current.setAttribute('webkit-playsinline', '');
        videoRef.current.muted = true;
        
        // iOS Safari autoplay block detection
        try {
          await videoRef.current.play();
          console.log('✅ Video playing');
          setState('ready');
        } catch (playError) {
          console.log('⚠️ Autoplay blocked:', playError);
          if (
            playError instanceof Error &&
            playError.name === 'NotAllowedError'
          ) {
            setState('tap-to-start');
          } else {
            throw playError;
          }
        }
      } else {
        console.log('⚠️ Video element not ready, setting state to ready anyway');
        setState('ready');
      }
    } catch (err) {
      const error = err as Error;
      console.error('❌ Camera error:', error.name, error.message);
      
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        console.log('🚫 Permission denied by user or browser');
        setState('denied');
        setError({
          code: 'PERMISSION_DENIED',
          message: 'Camera access was denied',
        });
      } else if (error.name === 'NotFoundError') {
        console.log('📷 No camera device found');
        setState('not-supported');
        setError({
          code: 'NO_CAMERA',
          message: 'No camera device found',
        });
      } else if (error.name === 'NotReadableError' || error.name === 'AbortError') {
        console.log('⚠️ Camera is in use or hardware error');
        setState('error');
        setError({
          code: 'CAMERA_IN_USE',
          message: 'Camera is already in use or hardware error',
        });
      } else {
        console.log('⚠️ Unknown camera error');
        setState('error');
        setError({
          code: 'UNKNOWN',
          message: error.message || 'Failed to access camera',
        });
      }
    }
  };

  const startVideo = async () => {
    if (videoRef.current && state === 'tap-to-start') {
      try {
        await videoRef.current.play();
        setState('ready');
      } catch (err) {
        setState('error');
        setError({
          code: 'PLAYBACK_FAILED',
          message: 'Failed to start video',
        });
      }
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState('idle');
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return {
    state,
    error,
    videoRef,
    requestCamera,
    startVideo,
    stopCamera,
    isReady: state === 'ready',
  };
}
