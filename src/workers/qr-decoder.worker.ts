/**
 * QR Decoder Web Worker
 * Offloads QR code decoding from main thread to prevent UI blocking
 */

import { BrowserQRCodeReader } from '@zxing/library';

const reader = new BrowserQRCodeReader();

interface DecodeRequest {
  imageData: ImageData;
  mode: 'single' | 'multi';
}

interface DecodeSuccess {
  success: true;
  result: {
    text: string;
    points: Array<{ x: number; y: number }>;
  };
}

interface DecodeError {
  success: false;
  error: string;
}

type DecodeResponse = DecodeSuccess | DecodeError;

self.onmessage = async (e: MessageEvent<DecodeRequest>) => {
  const { imageData, mode } = e.data;

  try {
    const result = await reader.decodeFromImageData(imageData);

    if (!result) {
      self.postMessage({
        success: false,
        error: 'No QR code found',
      } as DecodeError);
      return;
    }

    const text = result.getText();
    const resultPoints = result.getResultPoints();

    const points = resultPoints.map((p: any) => ({
      x: p.getX(),
      y: p.getY(),
    }));

    self.postMessage({
      success: true,
      result: { text, points },
    } as DecodeSuccess);
  } catch (error) {
    self.postMessage({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    } as DecodeError);
  }
};
