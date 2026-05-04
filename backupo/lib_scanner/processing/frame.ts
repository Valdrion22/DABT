/**
 * Frame Processing
 * Video frame optimization pipeline
 */

export interface Config {
  scale: number;
  roiScale: number;
  enhanceContrast: boolean;
  sharpen: boolean;
}

const DEFAULT: Config = {
  scale: 0.5,
  roiScale: 0.8,
  enhanceContrast: true,
  sharpen: false
};

export function processFrame(
  video: HTMLVideoElement,
  config: Partial<Config> = {}
): ImageData | null {
  const cfg = { ...DEFAULT, ...config };

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', {
    alpha: false,
    desynchronized: true,
    willReadFrequently: true
  });

  if (!ctx) return null;

  canvas.width = video.videoWidth * cfg.scale;
  canvas.height = video.videoHeight * cfg.scale;

  // ROI calculation
  const sx = video.videoWidth * (1 - cfg.roiScale) / 2;
  const sy = video.videoHeight * (1 - cfg.roiScale) / 2;
  const sw = video.videoWidth * cfg.roiScale;
  const sh = video.videoHeight * cfg.roiScale;

  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

  let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

  if (cfg.enhanceContrast) {
    imageData = enhanceContrast(imageData);
  }

  if (cfg.sharpen) {
    imageData = sharpen(imageData);
  }

  return imageData;
}

function enhanceContrast(imageData: ImageData): ImageData {
  const data = imageData.data;
  const factor = 1.2;

  for (let i = 0; i < data.length; i += 4) {
    const gray = (data[i] + data[i + 1] + data[i + 2]) / 3;
    const enhanced = ((gray - 128) * factor) + 128;
    const clamped = Math.max(0, Math.min(255, enhanced));

    data[i] = data[i + 1] = data[i + 2] = clamped;
  }

  return imageData;
}

function sharpen(imageData: ImageData): ImageData {
  const { width, height, data } = imageData;
  const output = new Uint8ClampedArray(data);

  const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const idx = ((y + ky) * width + (x + kx)) * 4 + c;
            const kernelIdx = (ky + 1) * 3 + (kx + 1);
            sum += data[idx] * kernel[kernelIdx];
          }
        }

        output[(y * width + x) * 4 + c] = Math.max(0, Math.min(255, sum));
      }
    }
  }

  return new ImageData(output, width, height);
}

export function getAdaptiveScale(fps: number): number {
  if (fps < 30) return 0.4;
  if (fps < 45) return 0.5;
  if (fps > 55) return 0.6;
  return 0.5;
}

export function estimateDistance(qrPixelSize: number): number {
  const STANDARD_QR_CM = 5;
  const FOCAL_LENGTH = 1000;

  const distance = (STANDARD_QR_CM * FOCAL_LENGTH) / (qrPixelSize * 100);
  return Math.min(Math.max(distance, 0.5), 15);
}
