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

type ParsedQR =
  | { type: 'student_id'; studentId: number }
  | { type: 'card_id'; cardId: string }
  | null;

/**
 * Parse QR payload and extract either student ID or card ID.
 */
function parseStudentQR(rawPayload: string): ParsedQR {
  const trimmed = rawPayload.trim();

  // Canonical card format: DABT:CARD:{uuid}
  if (trimmed.startsWith('DABT:CARD:')) {
    const cardId = trimmed.replace('DABT:CARD:', '');
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(cardId)) return null;
    return { type: 'card_id', cardId };
  }

  // Token format: STUDENT:{id} or STUDENT:{id}:{token}
  if (trimmed.startsWith('STUDENT:')) {
    const idStr = trimmed.replace('STUDENT:', '').split(':')[0];
    const id = parseInt(idStr, 10);
    return !isNaN(id) && id > 0 ? { type: 'student_id', studentId: id } : null;
  }

  // Direct numeric fallback
  if (/^\d+$/.test(trimmed)) {
    const directId = parseInt(trimmed, 10);
    return directId > 0 ? { type: 'student_id', studentId: directId } : null;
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
    const parsed = parseStudentQR(rawPayload);

    if (!parsed) {
      return {
        ok: false,
        result: 'invalid_qr',
        message: 'Invalid QR format. Expected: STUDENT:{id} or DABT:CARD:{uuid}',
        qrFormat: rawPayload.substring(0, 50),
      };
    }

    // Query student from database
    const supabase = await createClient();

    let student: any = null;

    if (parsed.type === 'student_id') {
      const { data, error } = await supabase
        .from('students')
        .select(
          'id, uuid, full_name_en, full_name_ar, grade, section, photo_url, student_id_number, school_id, is_active, is_deleted, card_token'
        )
        .eq('id', parsed.studentId)
        .single();

      if (error || !data) {
        return {
          ok: false,
          result: 'student_not_found',
          message: 'Student not found in database',
        };
      }
      student = data;
    } else {
      const { data: card, error } = await supabase
        .from('student_cards')
        .select(
          `
            id,
            status,
            expires_at,
            students!inner (
              id,
              uuid,
              full_name_en,
              full_name_ar,
              grade,
              section,
              photo_url,
              student_id_number,
              school_id,
              is_active,
              is_deleted
            )
          `
        )
        .eq('id', parsed.cardId)
        .single();

      if (error || !card || !(card as any).students) {
        return {
          ok: false,
          result: 'student_not_found',
          message: 'Student card not found in database',
        };
      }

      if ((card as any).status !== 'active') {
        return {
          ok: false,
          result: 'student_inactive',
          message: 'Student card is inactive',
        };
      }

      if ((card as any).expires_at && new Date((card as any).expires_at) < new Date()) {
        return {
          ok: false,
          result: 'student_inactive',
          message: 'Student card is expired',
        };
      }

      student = (card as any).students;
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
      qrFormat: parsed.type === 'card_id' ? 'DABT:CARD:{uuid}' : 'STUDENT:{id}',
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
