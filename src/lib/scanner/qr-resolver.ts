/**
 * QR Code Resolution System
 * Single source of truth for parsing and resolving student QR codes
 * 
 * Supports format: STUDENT:{id}
 */

import { createClient } from '@/lib/supabase/server';

export interface QRResolutionResult {
  ok: boolean;
  result:
    | 'student_resolved'
    | 'invalid_qr'
    | 'student_not_found'
    | 'student_inactive'
    | 'wrong_school'
    | 'error';
  message: string;
  student?: {
    id: number;
    uuid: string;
    name: string;
    nameAr: string;
    grade: string;
    section: string;
    className: string;
    photoUrl?: string;
    studentNumber?: string;
    schoolId: string;
  };
  qrFormat?: string;
}

/**
 * Parse QR payload and extract student ID
 */
function parseStudentQR(rawPayload: string): number | null {
  const trimmed = rawPayload.trim();
  
  // Format: STUDENT:123
  if (trimmed.startsWith('STUDENT:')) {
    const idStr = trimmed.replace('STUDENT:', '');
    const id = parseInt(idStr, 10);
    return isNaN(id) ? null : id;
  }
  
  // Try direct number
  const directId = parseInt(trimmed, 10);
  if (!isNaN(directId) && directId > 0) {
    return directId;
  }
  
  return null;
}

/**
 * Resolve student from QR code payload
 * 
 * @param rawPayload - Raw QR code string
 * @param expectedSchoolId - School ID to validate against
 */
export async function resolveStudentFromCardQr(
  rawPayload: string,
  expectedSchoolId: string
): Promise<QRResolutionResult> {
  try {
    // Parse QR
    const studentId = parseStudentQR(rawPayload);
    
    if (!studentId) {
      return {
        ok: false,
        result: 'invalid_qr',
        message: 'Invalid QR format. Expected: STUDENT:{id}',
        qrFormat: rawPayload.substring(0, 50),
      };
    }
    
    // Query student from database
    const supabase = await createClient();
    const { data: student, error } = await supabase
      .from('students')
      .select('id, uuid, full_name_en, full_name_ar, grade, section, photo_url, student_id_number, school_id, is_active, is_deleted, card_token')
      .eq('id', studentId)
      .single();
    
    if (error || !student) {
      return {
        ok: false,
        result: 'student_not_found',
        message: 'Student not found in database',
      };
    }
    
    // Check if student is deleted or inactive
    if (student.is_deleted || !student.is_active) {
      return {
        ok: false,
        result: 'student_inactive',
        message: 'Student card is inactive',
      };
    }
    
    // Verify school
    if (student.school_id !== expectedSchoolId) {
      return {
        ok: false,
        result: 'wrong_school',
        message: 'Student belongs to a different school',
      };
    }
    
    // Success
    return {
      ok: true,
      result: 'student_resolved',
      message: 'Student resolved successfully',
      student: {
        id: student.id,
        uuid: student.uuid!,
        name: student.full_name_en,
        nameAr: student.full_name_ar,
        grade: student.grade,
        section: student.section,
        className: `${student.grade} / ${student.section}`,
        photoUrl: student.photo_url ?? undefined,
        studentNumber: student.student_id_number ?? undefined,
        schoolId: student.school_id,
      },
      qrFormat: 'STUDENT:{id}',
    };
  } catch (error) {
    console.error('QR resolution error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
