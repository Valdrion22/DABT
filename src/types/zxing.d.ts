/**
 * Type declarations for @zxing/library
 * Provides TypeScript support for ZXing QR code library
 */

declare module '@zxing/library' {
  export class BrowserQRCodeReader {
    constructor();
    decodeFromVideoElement(video: HTMLVideoElement): Promise<Result>;
    decodeFromImageData(imageData: ImageData): Promise<Result>;
    reset(): void;
  }

  export class Result {
    getText(): string;
    getResultPoints(): ResultPoint[];
    getBarcodeFormat(): BarcodeFormat;
    getTimestamp(): number;
  }

  export interface ResultPoint {
    getX(): number;
    getY(): number;
  }

  export enum BarcodeFormat {
    QR_CODE = 'QR_CODE',
    DATA_MATRIX = 'DATA_MATRIX',
    // Add other formats as needed
  }
}
