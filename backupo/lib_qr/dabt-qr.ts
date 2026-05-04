/**
 * DABT QR Code System
 * Canonical format: DABT:CARD:{card_id}
 * 
 * Single source of truth for QR generation and parsing
 */

import QRCode from 'qrcode';

// ─── QR Format ──────────────────────────────────────────────────────────────

export const QR_PREFIX = 'DABT:CARD:';

/**
 * Generate QR data string for student card
 */
export function generateCardQRData(cardId: string): string {
  return `${QR_PREFIX}${cardId}`;
}

/**
 * Parse QR data string to extract card ID
 * Returns null if invalid format
 */
export function parseCardQRData(qrData: string): string | null {
  const normalized = qrData.trim();
  
  if (!normalized.startsWith(QR_PREFIX)) {
    return null;
  }
  
  const cardId = normalized.replace(QR_PREFIX, '');
  
  // Validate UUID format
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(cardId)) {
    return null;
  }
  
  return cardId;
}

/**
 * Validate QR data format
 */
export function isValidCardQR(qrData: string): boolean {
  return parseCardQRData(qrData) !== null;
}

// ─── QR Code Generation ─────────────────────────────────────────────────────

export interface QRCodeOptions {
  size?: number;
  margin?: number;
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  darkColor?: string;
  lightColor?: string;
}

/**
 * Generate QR code as data URL (for web display)
 */
export async function generateQRDataURL(
  cardId: string,
  options: QRCodeOptions = {}
): Promise<string> {
  const qrData = generateCardQRData(cardId);
  
  const {
    size = 200,
    margin = 1,
    errorCorrectionLevel = 'M',
    darkColor = '#1e1b4b',
    lightColor = '#ffffff'
  } = options;
  
  try {
    return await QRCode.toDataURL(qrData, {
      width: size,
      margin,
      errorCorrectionLevel,
      color: {
        dark: darkColor,
        light: lightColor
      }
    });
  } catch (error) {
    console.error('QR generation error:', error);
    throw new Error('Failed to generate QR code');
  }
}

/**
 * Generate QR code as SVG string (for print)
 */
export async function generateQRSVG(
  cardId: string,
  options: QRCodeOptions = {}
): Promise<string> {
  const qrData = generateCardQRData(cardId);
  
  const {
    margin = 1,
    errorCorrectionLevel = 'M',
    darkColor = '#1e1b4b',
    lightColor = '#ffffff'
  } = options;
  
  try {
    return await QRCode.toString(qrData, {
      type: 'svg',
      margin,
      errorCorrectionLevel,
      color: {
        dark: darkColor,
        light: lightColor
      }
    });
  } catch (error) {
    console.error('QR SVG generation error:', error);
    throw new Error('Failed to generate QR SVG');
  }
}

/**
 * Generate QR code as buffer (for server-side processing)
 */
export async function generateQRBuffer(
  cardId: string,
  options: QRCodeOptions = {}
): Promise<Buffer> {
  const qrData = generateCardQRData(cardId);
  
  const {
    size = 200,
    margin = 1,
    errorCorrectionLevel = 'M'
  } = options;
  
  try {
    return await QRCode.toBuffer(qrData, {
      width: size,
      margin,
      errorCorrectionLevel
    });
  } catch (error) {
    console.error('QR buffer generation error:', error);
    throw new Error('Failed to generate QR buffer');
  }
}

// ─── Validation ─────────────────────────────────────────────────────────────

export interface QRValidationResult {
  valid: boolean;
  cardId?: string;
  error?: string;
}

/**
 * Validate and parse QR data
 */
export function validateQRData(qrData: string): QRValidationResult {
  if (!qrData || typeof qrData !== 'string') {
    return {
      valid: false,
      error: 'Empty or invalid QR data'
    };
  }
  
  const cardId = parseCardQRData(qrData);
  
  if (!cardId) {
    return {
      valid: false,
      error: 'Invalid QR format. Expected: DABT:CARD:{uuid}'
    };
  }
  
  return {
    valid: true,
    cardId
  };
}
