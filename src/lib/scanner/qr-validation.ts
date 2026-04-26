/**
 * QR Code Validation
 * 
 * Validates QR codes and handles different error scenarios:
 * - Valid RASID format but student not found
 * - Non-RASID QR codes
 * - Expired cards
 * - Invalid HMAC (forged cards)
 */

export type QRValidationResult =
  | { valid: true; studentId: string; data: QRData }
  | { valid: false; error: QRError };

export type QRError =
  | 'unknown_student'
  | 'non_rasid_qr'
  | 'expired_card'
  | 'invalid_hmac'
  | 'invalid_format';

export interface QRData {
  format: 'rasid' | 'other';
  studentId?: string;
  schoolId?: number;
  epoch?: number;
  hmacTag?: number;
  rawData: string;
}

/**
 * Validate QR code data
 */
export async function validateQRCode(
  qrData: string,
  schoolId: number
): Promise<QRValidationResult> {
  // Parse QR data
  const parsed = parseQRData(qrData);

  // Check if it's a RASID QR code
  if (parsed.format !== 'rasid') {
    return {
      valid: false,
      error: 'non_rasid_qr',
    };
  }

  // Validate HMAC
  const hmacValid = await validateHMAC(parsed, schoolId);
  if (!hmacValid) {
    return {
      valid: false,
      error: 'invalid_hmac',
    };
  }

  // Check expiry
  if (isExpired(parsed)) {
    return {
      valid: false,
      error: 'expired_card',
    };
  }

  // Check if student exists
  const studentExists = await checkStudentExists(parsed.studentId!, schoolId);
  if (!studentExists) {
    return {
      valid: false,
      error: 'unknown_student',
    };
  }

  return {
    valid: true,
    studentId: parsed.studentId!,
    data: parsed,
  };
}

/**
 * Parse QR data
 */
function parseQRData(qrData: string): QRData {
  // Check if it's a RASID format
  if (qrData.startsWith('RASID-STU-')) {
    // Example: RASID-STU-12345-SCHOOL-1-EPOCH-10-HMAC-FF
    const parts = String(qrData).split('-');
    
    if (parts.length >= 8) {
      return {
        format: 'rasid',
        studentId: parts[2],
        schoolId: parseInt(parts[4]),
        epoch: parseInt(parts[6]),
        hmacTag: parseInt(parts[8], 16),
        rawData: qrData,
      };
    }
  }

  // Not a RASID QR code
  return {
    format: 'other',
    rawData: qrData,
  };
}

/**
 * Validate HMAC tag
 */
async function validateHMAC(data: QRData, schoolId: number): Promise<boolean> {
  if (!data.hmacTag || !data.studentId || !data.epoch) {
    return false;
  }

  // TODO: Implement actual HMAC validation
  // This would use the school's derived key and compute HMAC
  // For now, return true for development
  
  // const schoolKey = await deriveSchoolKey(masterKey, schoolId);
  // const expectedTag = await computeHMAC(data, schoolKey);
  // return timingSafeEqual(data.hmacTag, expectedTag);
  
  return true;
}

/**
 * Check if card is expired
 */
function isExpired(data: QRData): boolean {
  if (!data.epoch) {
    return false;
  }

  // TODO: Get current epoch from server
  const currentEpoch = 10; // Placeholder

  return data.epoch < currentEpoch;
}

/**
 * Check if student exists in school
 */
async function checkStudentExists(
  studentId: string,
  schoolId: number
): Promise<boolean> {
  // TODO: Query database to check if student exists
  // For now, return true for development
  
  // const student = await db.query(
  //   'SELECT id FROM students WHERE id = $1 AND school_id = $2',
  //   [studentId, schoolId]
  // );
  if (!student) return null;
  // return student.length > 0;
  
  return true;
}

/**
 * Get error message for QR validation error
 */
export function getQRErrorMessage(error: QRError, qrData?: string): string {
  switch (error) {
    case 'unknown_student':
      return `بطاقة غير معروفة — رقم ${qrData || 'غير معروف'}`;
    
    case 'non_rasid_qr':
      return 'رمز QR غير مدعوم';
    
    case 'expired_card':
      return 'بطاقة منتهية الصلاحية';
    
    case 'invalid_hmac':
      return 'بطاقة مزورة — HMAC غير صحيح';
    
    case 'invalid_format':
      return 'تنسيق QR غير صحيح';
    
    default:
      return 'خطأ في التحقق من البطاقة';
  }
}

/**
 * Get error type (for styling)
 */
export function getQRErrorType(error: QRError): 'error' | 'warning' {
  switch (error) {
    case 'non_rasid_qr':
      return 'warning';
    
    case 'unknown_student':
    case 'expired_card':
    case 'invalid_hmac':
    case 'invalid_format':
    default:
      return 'error';
  }
}

/**
 * Check if error should trigger security alert
 */
export function shouldLogSecurityAlert(error: QRError): boolean {
  return error === 'invalid_hmac';
}
