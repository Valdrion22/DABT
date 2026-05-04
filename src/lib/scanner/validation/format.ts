/**
 * Format Validation
 * QR code format detection and validation
 */

export interface ValidationResult {
  isValid: boolean;
  errorType?: 'invalid' | 'expired' | 'unknown' | 'forged' | 'format';
  message?: string;
  confidence: number;
}

const ERROR_PATTERNS = [
  { pattern: 'INVALID-QR-CODE', type: 'invalid', message: 'رمز QR غير صحيح' },
  { pattern: 'EXPIRED-CARD', type: 'expired', message: 'بطاقة منتهية الصلاحية' },
  { pattern: 'UNKNOWN-STUDENT', type: 'unknown', message: 'طالب غير معروف' },
  { pattern: 'FORGED-HMAC', type: 'forged', message: 'بطاقة مزورة' }
] as const;

export function validate(data: string): ValidationResult {
  if (!data || typeof data !== 'string') {
    return {
      isValid: false,
      errorType: 'invalid',
      message: 'Empty or invalid data',
      confidence: 0
    };
  }

  // Check for error codes
  for (const error of ERROR_PATTERNS) {
    if (data.includes(error.pattern)) {
      return {
        isValid: false,
        errorType: error.type,
        message: error.message,
        confidence: 0
      };
    }
  }

  // Validate format
  const formatResult = validateFormat(data);
  if (!formatResult.isValid) {
    return formatResult;
  }

  return {
    isValid: true,
    confidence: calculateConfidence(data)
  };
}

function validateFormat(data: string): ValidationResult {
  // JSON format
  try {
    const parsed = JSON.parse(data);
    if (parsed.person_id || parsed.studentId) {
      return { isValid: true, confidence: 0.95 };
    }
  } catch {
    // Not JSON
  }

  // STUDENT: format — handles both STUDENT:{id} and STUDENT:{id}:{token}
  if (data.startsWith('STUDENT:')) {
    const rest = data.replace('STUDENT:', '');
    const idPart = rest.split(':')[0];
    if (/^\d+$/.test(idPart)) {
      return { isValid: true, confidence: 0.95 };
    }
  }

  // CARD- format (new)
  if (data.startsWith('CARD-')) {
    return { isValid: true, confidence: 0.9 };
  }

  // RASID format
  if (data.startsWith('RASID-')) {
    const parts = String(data).split('-');
    if (parts.length >= 3) {
      return { isValid: true, confidence: 0.9 };
    }
  }

  // UUID format
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data)) {
    return { isValid: true, confidence: 0.85 };
  }

  // Numeric ID
  if (/^\d+$/.test(data) && data.length >= 4 && data.length <= 12) {
    return { isValid: true, confidence: 0.8 };
  }

  return {
    isValid: false,
    errorType: 'format',
    message: 'Unknown QR format',
    confidence: 0
  };
}

function calculateConfidence(data: string): number {
  let confidence = 0.5;

  if (data.length >= 10 && data.length <= 100) confidence += 0.2;
  if (data.startsWith('RASID-') || data.startsWith('{')) confidence += 0.2;
  if (data.includes('-') || data.includes('_')) confidence += 0.1;

  return Math.min(confidence, 1.0);
}

export function extractStudentId(data: string): string | null {
  if (!data) return null;

  // Canonical student card QR format: DABT:CARD:{card_id}
  // Return the card UUID so callers can match it to an active student card.
  if (data.startsWith('DABT:CARD:')) {
    return data.replace('DABT:CARD:', '').trim();
  }

  // STUDENT: format — handles both STUDENT:{id} and STUDENT:{id}:{token}
  if (data.startsWith('STUDENT:')) {
    const rest = data.replace('STUDENT:', '');
    return rest.split(':')[0];
  }

  // CARD- format (new)
  if (data.startsWith('CARD-')) {
    // Parse CARD-{hash}-{school}-{grade}-{section}-{number}
    // For now, extract from database by card_token
    // Return the full token for DB lookup
    return data;
  }

  // JSON format
  try {
    const parsed = JSON.parse(data);
    if (parsed.person_id) return String(parsed.person_id);
    if (parsed.studentId) return String(parsed.studentId);
    if (parsed.id) return String(parsed.id);
  } catch {
    // Not JSON
  }

  // RASID format
  if (data.startsWith('RASID-STU-')) {
    return data.replace('RASID-STU-', '');
  }

  // UUID or numeric
  if (/^[0-9a-f-]+$/i.test(data) || /^\d+$/.test(data)) {
    return data;
  }

  return null;
}

export function isDuplicate(id: string, seen: Set<string>): boolean {
  return seen.has(id);
}
