'use client';

/**
 * Universal Scanner Component
 * World-class QR scanner with glassmorphism design
 * Used by all 6 scanner types
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { Camera, X, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';

export interface ScanResult {
  qrPayload: string;
  timestamp: Date;
}

export interface UniversalScannerProps {
  onScan: (result: ScanResult) => void | Promise<void>;
  onClose?: () => void;
  isProcessing?: boolean;
  pauseAfterScan?: boolean;
  title?: string;
  titleAr?: string;
  subtitle?: string;
  subtitleAr?: string;
  showCloseButton?: boolean;
  className?: string;
}

export function UniversalScanner({
  onScan,
  onClose,
  isProcessing = false,
  pauseAfterScan = true,
  title = 'Scan Student Card',
  titleAr = 'امسح بطاقة الطالب',
  subtitle,
  subtitleAr,
  showCloseButton = true,
  className = '',
}: UniversalScannerProps) {
  const [cameraPermission, setCameraPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [lastScan, setLastScan] = useState<string | null>(null);
  
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerElementId = useRef(`qr-scanner-${Math.random().toString(36).substr(2, 9)}`);

  // Play success sound
  const playSuccessSound = useCallback(() => {
    try {
      const audio = new Audio('/sounds/scan-success.mp3');
      audio.volume = 0.5;
      audio.play().catch(() => {
        // Ignore audio play errors (user interaction required)
      });
    } catch (err) {
      // Ignore audio errors
    }
  }, []);

  // Trigger haptic feedback
  const triggerHaptic = useCallback(() => {
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
  }, []);

  // Initialize scanner
  const initializeScanner = useCallback(async () => {
    try {
      setError(null);
      
      // Check camera permission
      if (navigator.permissions) {
        const permission = await navigator.permissions.query({ name: 'camera' as PermissionName });
        setCameraPermission(permission.state);
        
        if (permission.state === 'denied') {
          setError('Camera permission denied. Please enable camera access in your browser settings.');
          return;
        }
      }

      // Create scanner instance
      const scanner = new Html5Qrcode(scannerElementId.current);
      scannerRef.current = scanner;

      // Start scanning with rear camera
      await scanner.start(
        { facingMode: 'environment' }, // Use rear camera
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        async (decodedText: string) => {
          // Prevent duplicate scans
          if (decodedText === lastScan) {
            return;
          }

          setLastScan(decodedText);

          // Pause scanner if configured
          if (pauseAfterScan) {
            setIsPaused(true);
            await scanner.pause(true);
          }

          // Play success sound
          playSuccessSound();

          // Trigger haptic feedback
          triggerHaptic();

          // Call onScan callback
          await onScan({
            qrPayload: decodedText,
            timestamp: new Date(),
          });

          // Reset after 2 seconds if paused
          if (pauseAfterScan) {
            setTimeout(() => {
              setLastScan(null);
              setIsPaused(false);
              scanner.resume();
            }, 2000);
          }
        },
        (errorMessage: string) => {
          // Ignore common scanning errors (no QR code in frame)
          if (!errorMessage.includes('NotFoundException')) {
            console.warn('QR scan error:', errorMessage);
          }
        }
      );

      setIsScanning(true);
      setCameraPermission('granted');
    } catch (err) {
      console.error('Scanner initialization error:', err);
      setError('Failed to start camera. Please check permissions and try again.');
      setCameraPermission('denied');
    }
  }, [onScan, pauseAfterScan, lastScan, playSuccessSound, triggerHaptic]);

  // Cleanup scanner
  const cleanupScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
      } catch (err) {
        console.error('Scanner cleanup error:', err);
      }
      scannerRef.current = null;
    }
    setIsScanning(false);
  }, []);

  // Initialize on mount
  useEffect(() => {
    initializeScanner();
    return () => {
      cleanupScanner();
    };
  }, [initializeScanner, cleanupScanner]);

  // Handle close
  const handleClose = () => {
    cleanupScanner();
    onClose?.();
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm ${className}`}>
      {/* Scanner Container */}
      <div className="relative w-full max-w-lg mx-4">
        {/* Glassmorphism Card */}
        <div className="relative overflow-hidden rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl">
          {/* Header */}
          <div className="relative z-10 p-6 text-center">
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-white mb-1">{title}</h2>
                <p className="text-lg text-white/80 font-arabic">{titleAr}</p>
              </div>
              {showCloseButton && (
                <button
                  onClick={handleClose}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                  aria-label="Close scanner"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              )}
            </div>
            
            {(subtitle || subtitleAr) && (
              <div className="text-sm text-white/70">
                <p>{subtitle}</p>
                <p className="font-arabic">{subtitleAr}</p>
              </div>
            )}
          </div>

          {/* Scanner Area */}
          <div className="relative px-6 pb-6">
            <div className="relative rounded-2xl overflow-hidden bg-black/30 backdrop-blur-sm">
              {/* QR Scanner Element */}
              <div id={scannerElementId.current} className="w-full" />

              {/* Scanning Overlay */}
              {isScanning && !isPaused && !error && (
                <div className="absolute inset-0 pointer-events-none">
                  {/* Scanning Line Animation */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-64 h-64 border-2 border-white/50 rounded-2xl">
                      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent animate-scan" />
                    </div>
                  </div>
                  
                  {/* Corner Markers */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64">
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-lg" />
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-lg" />
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-lg" />
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-lg" />
                  </div>
                </div>
              )}

              {/* Processing Overlay */}
              {(isProcessing || isPaused) && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                  <div className="text-center">
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-12 h-12 text-white animate-spin mx-auto mb-3" />
                        <p className="text-white font-medium">Processing...</p>
                        <p className="text-white/80 font-arabic">جاري المعالجة...</p>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto mb-3" />
                        <p className="text-white font-medium">Scanned!</p>
                        <p className="text-white/80 font-arabic">تم المسح!</p>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Error Overlay */}
              {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm p-6">
                  <div className="text-center">
                    <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                    <p className="text-white font-medium mb-2">Camera Error</p>
                    <p className="text-white/80 text-sm mb-4">{error}</p>
                    <button
                      onClick={initializeScanner}
                      className="px-6 py-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              )}

              {/* Camera Permission Prompt */}
              {cameraPermission === 'prompt' && !isScanning && !error && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm p-6">
                  <div className="text-center">
                    <Camera className="w-12 h-12 text-white/80 mx-auto mb-3" />
                    <p className="text-white font-medium mb-2">Camera Access Required</p>
                    <p className="text-white/80 text-sm mb-4">Please allow camera access to scan QR codes</p>
                    <button
                      onClick={initializeScanner}
                      className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-colors"
                    >
                      Enable Camera
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Instructions */}
            {isScanning && !isPaused && !error && (
              <div className="mt-4 text-center">
                <p className="text-white/90 text-sm">Position the QR code within the frame</p>
                <p className="text-white/70 text-sm font-arabic">ضع رمز الاستجابة السريعة داخل الإطار</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        @keyframes scan {
          0% {
            transform: translateY(0);
          }
          100% {
            transform: translateY(256px);
          }
        }
        .animate-scan {
          animation: scan 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
