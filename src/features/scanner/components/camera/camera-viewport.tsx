'use client';

/**
 * Camera Viewport Component - Production Ready
 * Robust camera handling with proper lifecycle management
 * Optimized for iOS Safari and Android Chrome
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { CameraViewportProps, Point } from '@/lib/scanner/types';
import { decodeQR, batchDecodeQR } from '@/lib/scanner';
import { CameraOverlay, CameraPermissions } from './';

type CameraState = 'requesting' | 'denied' | 'loading' | 'ready' | 'error';

export default function CameraViewport({
  onQRDetected,
  isScanning,
  mode,
  onCameraError
}: CameraViewportProps & { onCameraError?: () => void }) {
  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanLoopRef = useRef<number | null>(null);
  const isPlayingRef = useRef(false);
  const isMountedRef = useRef(true);
  const batchScanningRef = useRef(false);

  // State
  const [cameraState, setCameraState] = useState<CameraState>('requesting');
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [detectedCorners, setDetectedCorners] = useState<Point[]>([]);
  const [isLowLight, setIsLowLight] = useState(false);
  const [needsUserInteraction, setNeedsUserInteraction] = useState(false);

  /**
   * Safe video play - prevents "already playing" errors
   */
  const safePlayVideo = useCallback(async (video: HTMLVideoElement): Promise<boolean> => {
    if (!video || !video.srcObject) {
      return false;
    }

    // Check if already playing - use multiple indicators
    const isAlreadyPlaying = !video.paused && 
                            video.readyState >= 2 && 
                            !video.ended &&
                            video.currentTime > 0;

    if (isAlreadyPlaying) {
      isPlayingRef.current = true;
      return true;
    }

    // Don't try to play if already in progress
    if (isPlayingRef.current && !video.paused) {
      return true;
    }

    try {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        await playPromise;
        isPlayingRef.current = true;
        return true;
      }
      return false;
    } catch (error: any) {
      if (error.name === 'NotAllowedError') {
        setNeedsUserInteraction(true);
        return false;
      } else if (error.name === 'AbortError') {
        // Play was aborted, likely because pause() was called
        return false;
      } else if (error.message?.includes('already playing') || error.message?.includes('play() request was interrupted')) {
        // Video is already playing or play was interrupted
        isPlayingRef.current = true;
        return true;
      }
      return false;
    }
  }, []);

  /**
   * Initialize camera stream
   */
  const initializeCamera = useCallback(async () => {
    if (!isMountedRef.current) return;

    try {
      setCameraState('loading');

      // Browser compatibility checks
      if (typeof window === 'undefined') {
        throw new Error('Not in browser environment');
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        const isHTTPS = window.location.protocol === 'https:';
        const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
        
        if (!isHTTPS && !isLocalhost) {
          throw new Error('Camera requires HTTPS. Run: npm run dev:https');
        }
        throw new Error('Camera API not supported in this browser');
      }

      // Request camera with optimal settings
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1920, max: 1920 },
          height: { ideal: 1080, max: 1080 },
          frameRate: { ideal: 30, max: 30 }
        }
      });

      if (!isMountedRef.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }

      streamRef.current = stream;

      // Attach stream to video element
      if (videoRef.current) {
        const video = videoRef.current;
        video.srcObject = stream;

        // Wait for metadata to load
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Metadata load timeout')), 5000);
          
          video.onloadedmetadata = () => {
            clearTimeout(timeout);
            resolve();
          };

          video.onerror = () => {
            clearTimeout(timeout);
            reject(new Error('Video element error'));
          };
        });

        // Try to play - if it fails, show tap to start
        const playSuccess = await safePlayVideo(video);
        
        if (!playSuccess) {
          setNeedsUserInteraction(true);
        }
      }

      if (isMountedRef.current) {
        setCameraState('ready');
      }
    } catch (error: any) {
      console.error('Camera initialization failed:', error.message);
      
      if (!isMountedRef.current) return;

      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setCameraState('denied');
      } else {
        setCameraState('error');
      }

      // Notify parent after delay
      if (onCameraError) {
        setTimeout(() => onCameraError(), 2000);
      }
    }
  }, [safePlayVideo, onCameraError]);

  /**
   * Manual play handler for user interaction
   */
  const handleManualPlay = useCallback(async () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const success = await safePlayVideo(video);
    
    if (success) {
      setNeedsUserInteraction(false);
    }
  }, [safePlayVideo]);

  /**
   * Detect low light conditions
   */
  const detectLowLight = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !isMountedRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx || video.videoWidth === 0 || video.videoHeight === 0) return;

    try {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let totalLuminance = 0;

      for (let i = 0; i < imageData.data.length; i += 4) {
        const r = imageData.data[i];
        const g = imageData.data[i + 1];
        const b = imageData.data[i + 2];
        totalLuminance += 0.299 * r + 0.587 * g + 0.114 * b;
      }

      const avgLuminance = totalLuminance / (imageData.data.length / 4);
      setIsLowLight(avgLuminance < 50);
    } catch (error) {
      // Silently ignore low-light detection errors
    }
  }, []);

  /**
   * QR scanning loop - Enhanced with batch scanning
   */
  const scanForQR = useCallback(async () => {
    if (!isMountedRef.current || !isScanning || !videoRef.current || cameraState !== 'ready') {
      return;
    }

    const video = videoRef.current;

    // Ensure video is playing before scanning
    if (video.paused || video.readyState < 2) {
      await safePlayVideo(video);
      
      // Schedule next scan
      if (isMountedRef.current && isScanning) {
        scanLoopRef.current = requestAnimationFrame(scanForQR);
      }
      return;
    }

    try {
      // Use batch scanning in multi mode for better performance
      if (mode === 'multi' && !batchScanningRef.current) {
        batchScanningRef.current = true;
        
        // Batch scan for multiple QR codes
        const results = await batchDecodeQR(video, 60, {
          mode: 'multi',
          priority: 'ultra',
        });
        
        if (results.length > 0 && isMountedRef.current) {
          // Process all detected QR codes
          results.forEach((result: any) => {
            if (result.isValid && result.studentId) {
              onQRDetected(result.data, result.corners);
              
              // Show corners briefly
              setDetectedCorners(result.corners);
              setTimeout(() => {
                if (isMountedRef.current) {
                  setDetectedCorners([]);
                }
              }, 300);
            }
          });
        }
        
        batchScanningRef.current = false;
      } else if (mode === 'single') {
        // Single scan mode - optimized for one QR at a time
        const result = await decodeQR(video, {
          mode: 'single',
          priority: 'balanced',
        });
        
        if (result && result.isValid && isMountedRef.current) {
          setDetectedCorners(result.corners);
          onQRDetected(result.data, result.corners);
          
          // Keep corners visible in single mode
          setTimeout(() => {
            if (isMountedRef.current) {
              setDetectedCorners([]);
            }
          }, 1000);
        } else if (detectedCorners.length > 0 && isMountedRef.current) {
          // Clear corners if no QR found
          setDetectedCorners([]);
        }
      }
    } catch (error) {
      // No QR found - clear corners
      if (detectedCorners.length > 0 && isMountedRef.current) {
        setDetectedCorners([]);
      }
    }

    // Continue scanning
    if (isMountedRef.current && isScanning) {
      scanLoopRef.current = requestAnimationFrame(scanForQR);
    }
  }, [isScanning, cameraState, onQRDetected, mode, detectedCorners, safePlayVideo]);

  /**
   * Toggle torch/flashlight
   */
  const toggleTorch = useCallback(async () => {
    if (!streamRef.current) return;

    const track = streamRef.current.getVideoTracks()[0];
    const capabilities = track.getCapabilities() as any;

    if (capabilities.torch) {
      try {
        await track.applyConstraints({
          advanced: [{ torch: !torchEnabled } as any]
        });
        setTorchEnabled(!torchEnabled);
      } catch (error) {
        console.error('Torch toggle error:', error);
      }
    }
  }, [torchEnabled]);

  /**
   * Initialize camera on mount
   */
  useEffect(() => {
    isMountedRef.current = true;
    initializeCamera();

    return () => {
      isMountedRef.current = false;
      
      // Stop scan loop
      if (scanLoopRef.current) {
        cancelAnimationFrame(scanLoopRef.current);
        scanLoopRef.current = null;
      }

      // Stop camera stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }

      // Clear video
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }

      isPlayingRef.current = false;
    };
  }, [initializeCamera]);

  /**
   * Handle mode changes - ensure video keeps playing
   */
  useEffect(() => {
    if (cameraState !== 'ready' || !videoRef.current) return;
    
    // Small delay to let any ongoing operations complete
    const timer = setTimeout(() => {
      if (!isMountedRef.current || !videoRef.current) return;
      
      const currentVideo = videoRef.current;
      
      // Check video state
      if (currentVideo.paused && currentVideo.srcObject) {
        safePlayVideo(currentVideo);
      } else if (!currentVideo.srcObject && streamRef.current) {
        currentVideo.srcObject = streamRef.current;
        safePlayVideo(currentVideo);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [mode, cameraState, safePlayVideo]);

  /**
   * Start/stop scanning based on state
   */
  useEffect(() => {
    if (isScanning && cameraState === 'ready') {
      // Stop existing loop
      if (scanLoopRef.current) {
        cancelAnimationFrame(scanLoopRef.current);
        scanLoopRef.current = null;
      }

      // Start scanning with small delay to ensure video is ready
      const startDelay = setTimeout(() => {
        if (isMountedRef.current && isScanning && cameraState === 'ready') {
          scanForQR();
        }
      }, 150);

      return () => {
        clearTimeout(startDelay);
        if (scanLoopRef.current) {
          cancelAnimationFrame(scanLoopRef.current);
          scanLoopRef.current = null;
        }
      };
    } else {
      // Stop scanning
      if (scanLoopRef.current) {
        cancelAnimationFrame(scanLoopRef.current);
        scanLoopRef.current = null;
      }
    }
  }, [isScanning, cameraState, mode, scanForQR]);

  /**
   * Low light detection interval
   */
  useEffect(() => {
    if (cameraState !== 'ready') return;

    const interval = setInterval(detectLowLight, 2000);
    return () => clearInterval(interval);
  }, [cameraState, detectLowLight]);

  // Show permission/error states
  if (cameraState !== 'ready') {
    return (
      <CameraPermissions
        state={cameraState}
        onRetry={initializeCamera}
      />
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-black" onClick={handleManualPlay}>
      {/* Video element - NO autoPlay to prevent browser conflicts */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: 'scaleX(-1)' }} // Mirror camera for natural view
        playsInline
        muted
        webkit-playsinline="true"
        onPlay={() => {
          isPlayingRef.current = true;
          setNeedsUserInteraction(false);
        }}
        onPause={() => {
          isPlayingRef.current = false;
          
          // Only auto-resume if we have an active stream and camera is ready
          if (streamRef.current?.active && cameraState === 'ready' && isMountedRef.current) {
            // Delay to avoid race conditions
            setTimeout(() => {
              if (videoRef.current?.paused && isMountedRef.current && streamRef.current?.active) {
                safePlayVideo(videoRef.current);
              }
            }, 150);
          }
        }}
        onError={(e) => {
          console.error('❌ Video error:', e);
        }}
      />

      {/* Hidden canvas for low-light detection */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Tap to start overlay */}
      {needsUserInteraction && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="text-center px-6">
            <div className="mb-4 mx-auto w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center">
              <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-white text-lg font-semibold mb-2">Tap to Start Camera</p>
            <p className="text-white/70 text-sm">Camera is ready, tap anywhere to begin scanning</p>
          </div>
        </div>
      )}

      {/* Camera overlay */}
      <CameraOverlay
        corners={detectedCorners}
        mode={mode}
        isScanning={isScanning}
      />

      {/* Torch button */}
      {isLowLight && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleTorch();
          }}
          className={`absolute top-4 right-4 z-20 p-3 rounded-full backdrop-blur-md transition-colors ${
            torchEnabled
              ? 'bg-yellow-500/30 text-yellow-300'
              : 'bg-white/20 text-white'
          }`}
          aria-label={torchEnabled ? 'Turn off torch' : 'Turn on torch'}
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
            />
          </svg>
        </button>
      )}

      {/* Low light indicator */}
      {isLowLight && !torchEnabled && (
        <div className="absolute top-4 left-4 z-20 px-4 py-2 rounded-full bg-yellow-500/20 backdrop-blur-md text-yellow-300 text-sm font-medium">
          إضاءة منخفضة - اضغط على المصباح
        </div>
      )}
    </div>
  );
}
