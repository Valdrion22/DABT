/**
 * QR Code Decoder Core
 * Production-grade decoding engine
 */

import { BrowserQRCodeReader } from '@zxing/library';
import type { QRDecodeResult } from '../types';

let reader: BrowserQRCodeReader | null = null;

export function getReader(): BrowserQRCodeReader {
  if (!reader) {
    reader = new BrowserQRCodeReader();
  }
  return reader;
}

export async function decode(
  imageData: ImageData,
  timeoutMs: number = 8
): Promise<{ text: string; points: Array<{ x: number; y: number }> } | null> {
  try {
    const result = await Promise.race([
      getReader().decodeFromImageData(imageData),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs))
    ]);

    if (!result) return null;

    const text = result.getText();
    const points = result.getResultPoints().map((p: any) => ({
      x: p.getX(),
      y: p.getY()
    }));

    return { text, points };
  } catch {
    return null;
  }
}

export function reset(): void {
  reader = null;
}
