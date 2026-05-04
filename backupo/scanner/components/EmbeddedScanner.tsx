/**
 * Embedded Scanner Component
 * Reusable scanner that can be embedded in any page
 * Supports single/multi modes with configurable overlays
 */

'use client';

import { useEffect, useState, useCallback } from 'react';
import { Viewport } from './Viewport';
import { CornerMarkers } from './CornerMarkers';
import { CountHud } from './CountHud';
import { LowLightChip } from './LowLightChip';
import { TorchButton } from './TorchButton';
import { Instructions } from './Instructions';
import { Requesting } from '../states/Requesting';
import { TapToStart } from '../states/TapToStart';
import { PermissionDenied } from '../states/PermissionDenied';
import { HttpsRequired } from '../states/HttpsRequired';
import { NotSupported } from '../states/NotSupported';
import { useCamera } from '../hooks/useCamera';
import { useScanner } from '../hooks/useScanner';
import { useLowLight } from '../hooks/useLowLight';
import { useTorch } from '../hooks/useTorch';
import { useHaptics } from '../hooks/useHaptics';
import { announce } from '../lib/announce';
import type { ScanType } from '../lib/mode-config';
import '../tokens.css';

export interface EmbeddedScannerProps {
  mode: 'attendance' | 'behavior' | 'exit';
  scanType: ScanType;
  onScan: (data: string) => void;
  scannedIds?: Set<string>;
  totalCount?: number;
  presentCount?: number;
  locale?: 'en' | 'ar';
  instructions?: string;
  accentColor?: string;
  showCount?: boolean;
  showInstructions?: boolean;
  className?: string;
}

export function EmbeddedScanner({
  mode,
  scanType,
  onScan,
  scannedIds = new Set(),
  totalCount = 0,
  presentCount = 0,
  locale = 'en',
  instructions,
  accentColor = '#58CC02',
  showCount = true,
  showInstructions = true,
  className = '',
}: EmbeddedScannerProps) {
  const [detectedCorners, setDetectedCorners] = useState<any>(null);
  const [isDuplicate, setIsDuplicate] = useState(false);

  // Hooks
  const camera = useCamera();
  const haptics = useHaptics();
  const { isLowLight } = useLowLight(camera.videoRef.current);
  const torch = useTorch(camera.videoRef.current);

  const scanner = useScanner(
    camera.videoRef.current,
    scanType,
    useCallback(
      (data: string) => {
        // Check for duplicate
        if (scannedIds.has(data)) {
          setIsDuplicate(true);
          setTimeout(() => setIsDuplicate(false), 200);
          return;
        }

        // Call parent handler
        onScan(data);
        haptics.tick();

        // Show corner detection animation
        setDetectedCorners([
          { x: 20, y: 20 },
          { x: 80, y: 20 },
          { x: 80, y: 80 },
          { x: 20, y: 80 },
        ]);
        setTimeout(
          () => setDetectedCorners(null),
          scanType === 'multi' ? 300 : 1000
        );

        // Announce for accessibility
        if (totalCount > 0) {
          announce(`${presentCount + 1} of ${totalCount} scanned`, 500);
        }
      },
      [onScan, scannedIds, haptics, scanType, totalCount, presentCount]
    )
  );

  // Initialize camera on mount
  useEffect(() => {
    camera.requestCamera();
  }, []);

  // Start scanning when ready
  useEffect(() => {
    if (camera.isReady) {
      scanner.startScanning();
    }
    return () => {
      scanner.stopScanning();
    };
  }, [camera.isReady]);

  const torchVisible = torch.isSupported && (isLowLight || torch.isEnabled);
  const percentage = totalCount > 0 ? (presentCount / totalCount) * 100 : 0;

  return (
    <div className={`relative ${className}`} data-mode={mode} data-scan-type={scanType}>
      <Viewport
        videoRef={camera.videoRef}
        cameraState={camera.state}
        isDetecting={detectedCorners !== null}
      >
        {/* Camera states */}
        {camera.state === 'requesting' && <Requesting locale={locale} />}
        {camera.state === 'tap-to-start' && (
          <TapToStart locale={locale} onTap={camera.startVideo} />
        )}
        {camera.state === 'denied' && (
          <PermissionDenied
            locale={locale}
            onRetry={camera.requestCamera}
            onOpenSettings={() => {}}
          />
        )}
        {camera.state === 'https-required' && <HttpsRequired locale={locale} />}
        {camera.state === 'not-supported' && <NotSupported locale={locale} />}

        {/* Viewport overlays (when ready) */}
        {camera.isReady && (
          <>
            <CornerMarkers
              corners={detectedCorners}
              isDuplicate={isDuplicate}
              scanType={scanType}
            />
            {showCount && totalCount > 0 && (
              <CountHud
                current={presentCount}
                total={totalCount}
                percentage={percentage}
                locale={locale}
              />
            )}
            <LowLightChip isVisible={isLowLight} locale={locale} />
            <TorchButton
              isVisible={torchVisible}
              isEnabled={torch.isEnabled}
              onToggle={torch.toggle}
              locale={locale}
            />
          </>
        )}
      </Viewport>

      {/* Instructions */}
      {camera.isReady && showInstructions && instructions && (
        <Instructions text={instructions} locale={locale} />
      )}
    </div>
  );
}
