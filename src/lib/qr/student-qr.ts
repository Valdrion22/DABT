/**
 * Student QR Code Generation
 * Generates QR code data for student identification cards
 */

import { logger } from '@/lib/utils/logger';

export interface StudentQRData {
  personId: number;
  studentId: number;
  schoolId: string; // UUID
  cardType: 'standard' | 'pulse';
  timestamp: string;
}

/**
 * Generate QR code data for a student
 * @param student - Student information
 * @returns QR code data string
 */
export function generateStudentQrData(student: {
  person_id: number;
  id: number;
  school_id: string; // UUID
  card_type?: 'standard' | 'pulse';
}): string {
  const data: StudentQRData = {
    personId: student.person_id,
    studentId: student.id,
    schoolId: student.school_id,
    cardType: student.card_type || 'standard',
    timestamp: new Date().toISOString(),
  };

  // Return JSON string for QR code
  return JSON.stringify(data);
}

/**
 * Parse QR code data back to student information
 * @param qrData - QR code data string
 * @returns Parsed student data
 */
export function parseStudentQrData(qrData: string): StudentQRData | null {
  try {
    const data = JSON.parse(qrData);
    
    // Validate required fields
    if (
      typeof data.personId === 'number' &&
      typeof data.studentId === 'number' &&
      typeof data.schoolId === 'string'
    ) {
      return data as StudentQRData;
    }
    
    return null;
  } catch (error) {
    logger.error('Failed to parse QR data:', error);
    return null;
  }
}
