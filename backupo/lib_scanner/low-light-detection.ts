/**
 * Low Light Detection
 * 
 * Detects low light conditions and auto-enables torch
 * Uses ImageCapture API to analyze frame luminance
 */

import { logger } from '@/lib/utils/logger';

/**
 * Check if torch is supported
 */
export function isTorchSupported(track: MediaStreamTrack): boolean {
  const capabilities = track.getCapabilities?.() as any;
  return capabilities?.torch === true;
}

/**
 * Enable/disable torch
 */
export async function setTorch(
  track: MediaStreamTrack,
  enabled: boolean
): Promise<boolean> {
  try {
    await track.applyConstraints({
      advanced: [{ torch: enabled } as any],
    });
    return true;
  } catch (error) {
    logger.warn('Failed to set torch', { error });
    return false;
  }
}

/**
 * Detect low light conditions
 * 
 * @param videoTrack - Video track from camera
 * @param threshold - Luminance threshold (0-255, default 50)
 * @returns true if low light detected
 */
export async function detectLowLight(
  videoTrack: MediaStreamTrack,
  threshold: number = 50
): Promise<boolean> {
  try {
    // Check if ImageCapture is supported
    if (!('ImageCapture' in window)) {
      logger.warn('ImageCapture API not supported');
      return false;
    }

    const imageCapture = new (window as any).ImageCapture(videoTrack);
    
    // Grab a frame
    const imageBitmap = await imageCapture.grabFrame();
    
    // Create canvas to analyze frame
    const canvas = document.createElement('canvas');
    canvas.width = imageBitmap.width;
    canvas.height = imageBitmap.height;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return false;
    }
    
    // Draw frame to canvas
    ctx.drawImage(imageBitmap, 0, 0);
    
    // Get image data
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    // Calculate average luminance
    const luminance = calculateAverageLuminance(imageData);
    
    // Clean up
    imageBitmap.close();
    
    return luminance < threshold;
  } catch (error) {
    logger.warn('Low light detection failed', { error });
    return false;
  }
}

/**
 * Calculate average luminance of image
 * 
 * Uses relative luminance formula:
 * Y = 0.2126 * R + 0.7152 * G + 0.0722 * B
 */
function calculateAverageLuminance(imageData: ImageData): number {
  const data = imageData.data;
  let totalLuminance = 0;
  const pixelCount = data.length / 4;
  
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Calculate relative luminance
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    totalLuminance += luminance;
  }
  
  return totalLuminance / pixelCount;
}

/**
 * Monitor light conditions and auto-enable torch
 * 
 * @param videoTrack - Video track from camera
 * @param onTorchChange - Callback when torch state changes
 * @param interval - Check interval in ms (default 2000)
 * @returns Cleanup function
 */
export function monitorLightConditions(
  videoTrack: MediaStreamTrack,
  onTorchChange: (enabled: boolean) => void,
  interval: number = 2000
): () => void {
  let torchEnabled = false;
  let monitoring = true;

  const check = async () => {
    if (!monitoring) return;

    const isLowLight = await detectLowLight(videoTrack);
    const torchSupported = isTorchSupported(videoTrack);

    if (torchSupported && isLowLight && !torchEnabled) {
      // Enable torch
      const success = await setTorch(videoTrack, true);
      if (success) {
        torchEnabled = true;
        onTorchChange(true);
      }
    } else if (torchSupported && !isLowLight && torchEnabled) {
      // Disable torch
      const success = await setTorch(videoTrack, false);
      if (success) {
        torchEnabled = false;
        onTorchChange(false);
      }
    }

    // Schedule next check
    if (monitoring) {
      setTimeout(check, interval);
    }
  };

  // Start monitoring
  check();

  // Return cleanup function
  return () => {
    monitoring = false;
    if (torchEnabled) {
      setTorch(videoTrack, false);
    }
  };
}

/**
 * Get torch state
 */
export function getTorchState(track: MediaStreamTrack): boolean {
  const settings = track.getSettings() as any;
  return settings.torch === true;
}
