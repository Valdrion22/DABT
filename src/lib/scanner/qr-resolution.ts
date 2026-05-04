/**
 * UNIVERSAL QR RESOLUTION SYSTEM
 * Single source of truth for parsing and resolving student QR codes
 * Supports multiple QR formats for backward compatibility
 */

import { createClient } from '@/lib/supabase/server';

export type QRResolutionResult = 
  | { ok: true; result: 'student_resolved'; student: ResolvedStudent; qrFormat: string }
  | { ok: false; result: 'invalid_qr'; message: string }
  | { ok: false; result: 'student_not_found'; message: string }
  | { ok: false; result: 'card_not_found'; message: string }
  | { ok: false; result: 'card_inactive'; message: string }
  | { ok: false; result: 'wrong_school'; message: string }
  | { ok: false; result: 'ambiguous_qr'; message: string }
  | { ok: false; result: 'error'; message: string };

export interface ResolvedStudent {
  id: number;
  uuid: string;
  name: string;
  nameAr: string;
  nameEn: string;
  grade: string;
  section: string;
  className: string;
  studentNumber?: string;
  photoUrl?: string;
  schoolId: string;
  cardToken?: string;
  isActive: boolean;
}

/**
 * Resolve student from QR code payload
 * Supports multiple formats:
 * 1. Plain card_token (from print-all)
 * 2. DABT:CARD:{uuid} (from student_cards)
 * 3. JSON with student data
 * 4. Legacy formats
 */
export async function resolveStudentFromCardQR(
  rawPayload: string,
  schoolId: string
): Promise<QRResolutionResult> {
  try {
    const supabase = await createClient();
    const normalized = rawPayload.trim();

    if (!normalized) {
      return {
        ok: false,
        result: 'invalid_qr',
        message: 'QR code is empty'
      };
    }

    // Format 1: DABT:CARD:{uuid} (student_cards table)
    if (normalized.startsWith('DABT:CARD:')) {
      const cardId = normalized.replace('DABT:CARD:', '');
      
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(cardId)) {
        return {
          ok: false,
          result: 'invalid_qr',
          message: 'Invalid card ID format'
        };
      }

      // Look up in student_cards table (use any to bypass type issues)
      const { data: card, error: cardError } = await (supabase as any)
        .from('student_cards')
        .select('id, student_id, status, school_id')
        .eq('id', cardId)
        .eq('school_id', schoolId)
        .single();

      if (cardError || !card) {
        return {
          ok: false,
          result: 'card_not_found',
          message: 'Card not found or belongs to different school'
        };
      }

      if (card.status !== 'active') {
        return {
          ok: false,
          result: 'card_inactive',
          message: `Card is ${card.status}`
        };
      }

      // Now get the student
      const { data: student, error: studentError } = await (supabase as any)
        .from('students')
        .select('*')
        .eq('id', card.student_id)
        .eq('school_id', schoolId)
        .eq('is_active', true)
        .eq('is_deleted', false)
        .single();

      if (studentError || !student) {
        return {
          ok: false,
          result: 'student_not_found',
          message: 'Student is inactive or deleted'
        };
      }

      return {
        ok: true,
        result: 'student_resolved',
        qrFormat: 'DABT:CARD',
        student: {
          id: student.id,
          uuid: student.uuid,
          name: student.full_name_ar,
          nameAr: student.full_name_ar,
          nameEn: student.full_name_en || student.full_name_ar,
          grade: student.grade,
          section: student.section,
          className: `${student.section} - ${student.grade}`,
          studentNumber: student.student_id_number || undefined,
          photoUrl: student.photo_url || undefined,
          schoolId: student.school_id,
          cardToken: student.card_token || undefined,
          isActive: student.is_active
        }
      };
    }

    // Format 2: STUDENT:{id} format (direct student ID lookup)
    if (normalized.startsWith('STUDENT:')) {
      const idStr = normalized.replace('STUDENT:', '').split(':')[0];
      const studentId = parseInt(idStr, 10);
      
      if (!isNaN(studentId) && studentId > 0) {
        const { data: studentById, error: idError } = await (supabase as any)
          .from('students')
          .select('*')
          .eq('id', studentId)
          .eq('school_id', schoolId)
          .eq('is_active', true)
          .eq('is_deleted', false)
          .single();

        if (studentById && !idError) {
          return {
            ok: true,
            result: 'student_resolved',
            qrFormat: 'STUDENT:id',
            student: {
              id: studentById.id,
              uuid: studentById.uuid,
              name: studentById.full_name_ar,
              nameAr: studentById.full_name_ar,
              nameEn: studentById.full_name_en || studentById.full_name_ar,
              grade: studentById.grade,
              section: studentById.section,
              className: `${studentById.section} - ${studentById.grade}`,
              studentNumber: studentById.student_id_number || undefined,
              photoUrl: studentById.photo_url || undefined,
              schoolId: studentById.school_id,
              cardToken: studentById.card_token || undefined,
              isActive: studentById.is_active
            }
          };
        }
      }
    }

    // Format 3: Plain card_token (from print-all)
    // This is the most common format currently in use
    const { data: studentByToken, error: tokenError } = await (supabase as any)
        .from('students')
      .select('*')
      .eq('card_token', normalized)
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .eq('is_deleted', false)
      .single();

    if (studentByToken && !tokenError) {
      return {
        ok: true,
        result: 'student_resolved',
        qrFormat: 'card_token',
        student: {
          id: studentByToken.id,
          uuid: studentByToken.uuid,
          name: studentByToken.full_name_ar,
          nameAr: studentByToken.full_name_ar,
          nameEn: studentByToken.full_name_en || studentByToken.full_name_ar,
          grade: studentByToken.grade,
          section: studentByToken.section,
          className: `${studentByToken.section} - ${studentByToken.grade}`,
          studentNumber: studentByToken.student_id_number || undefined,
          photoUrl: studentByToken.photo_url || undefined,
          schoolId: studentByToken.school_id,
          cardToken: studentByToken.card_token || undefined,
          isActive: studentByToken.is_active
        }
      };
    }

    // Format 4: JSON payload (legacy)
    try {
      const parsed = JSON.parse(normalized);
      
      if (parsed.studentId || parsed.personId || parsed.id) {
        const studentId = parsed.studentId || parsed.personId || parsed.id;
        
        const { data: studentById, error: idError } = await (supabase as any)
          .from('students')
          .select('*')
          .eq('id', studentId)
          .eq('school_id', schoolId)
          .eq('is_active', true)
          .eq('is_deleted', false)
          .single();

        if (studentById && !idError) {
          return {
            ok: true,
            result: 'student_resolved',
            qrFormat: 'json',
            student: {
              id: studentById.id,
              uuid: studentById.uuid,
              name: studentById.full_name_ar,
              nameAr: studentById.full_name_ar,
              nameEn: studentById.full_name_en || studentById.full_name_ar,
              grade: studentById.grade,
              section: studentById.section,
              className: `${studentById.section} - ${studentById.grade}`,
              studentNumber: studentById.student_id_number || undefined,
              photoUrl: studentById.photo_url || undefined,
              schoolId: studentById.school_id,
              cardToken: studentById.card_token || undefined,
              isActive: studentById.is_active
            }
          };
        }
      }
    } catch {
      // Not JSON, continue to other formats
    }

    // Format 5: Try as student UUID
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(normalized)) {
      const { data: studentByUuid, error: uuidError } = await (supabase as any)
        .from('students')
        .select('*')
        .eq('uuid', normalized)
        .eq('school_id', schoolId)
        .eq('is_active', true)
        .eq('is_deleted', false)
        .single();

      if (studentByUuid && !uuidError) {
        return {
          ok: true,
          result: 'student_resolved',
          qrFormat: 'uuid',
          student: {
            id: studentByUuid.id,
            uuid: studentByUuid.uuid,
            name: studentByUuid.full_name_ar,
            nameAr: studentByUuid.full_name_ar,
            nameEn: studentByUuid.full_name_en || studentByUuid.full_name_ar,
            grade: studentByUuid.grade,
            section: studentByUuid.section,
            className: `${studentByUuid.section} - ${studentByUuid.grade}`,
            studentNumber: studentByUuid.student_id_number || undefined,
            photoUrl: studentByUuid.photo_url || undefined,
            schoolId: studentByUuid.school_id,
            cardToken: studentByUuid.card_token || undefined,
            isActive: studentByUuid.is_active
          }
        };
      }
    }

    // Format 6: Try as student_id_number
    const { data: studentByNumber, error: numberError } = await (supabase as any)
      .from('students')
      .select('*')
      .eq('student_id_number', normalized)
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .eq('is_deleted', false)
      .single();

    if (studentByNumber && !numberError) {
      return {
        ok: true,
        result: 'student_resolved',
        qrFormat: 'student_number',
        student: {
          id: studentByNumber.id,
          uuid: studentByNumber.uuid,
          name: studentByNumber.full_name_ar,
          nameAr: studentByNumber.full_name_ar,
          nameEn: studentByNumber.full_name_en || studentByNumber.full_name_ar,
          grade: studentByNumber.grade,
          section: studentByNumber.section,
          className: `${studentByNumber.section} - ${studentByNumber.grade}`,
          studentNumber: studentByNumber.student_id_number || undefined,
          photoUrl: studentByNumber.photo_url || undefined,
          schoolId: studentByNumber.school_id,
          cardToken: studentByNumber.card_token || undefined,
          isActive: studentByNumber.is_active
        }
      };
    }

    // No match found
    return {
      ok: false,
      result: 'student_not_found',
      message: 'No student found matching this QR code'
    };

  } catch (error) {
    console.error('QR resolution error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Validate QR format without database lookup
 */
export function validateQRFormat(rawPayload: string): {
  valid: boolean;
  format?: string;
  error?: string;
} {
  const normalized = rawPayload.trim();

  if (!normalized) {
    return { valid: false, error: 'Empty QR code' };
  }

  // DABT:CARD format
  if (normalized.startsWith('DABT:CARD:')) {
    const cardId = normalized.replace('DABT:CARD:', '');
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(cardId)) {
      return { valid: true, format: 'DABT:CARD' };
    }
    return { valid: false, error: 'Invalid card ID format' };
  }

  // JSON format
  try {
    const parsed = JSON.parse(normalized);
    if (parsed.studentId || parsed.personId || parsed.id) {
      return { valid: true, format: 'json' };
    }
  } catch {
    // Not JSON
  }

  // UUID format
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (uuidRegex.test(normalized)) {
    return { valid: true, format: 'uuid' };
  }

  // STUDENT:{id} format
  if (normalized.startsWith('STUDENT:')) {
    const idStr = normalized.replace('STUDENT:', '').split(':')[0];
    const studentId = parseInt(idStr, 10);
    if (!isNaN(studentId) && studentId > 0) {
      return { valid: true, format: 'STUDENT:id' };
    }
  }

  // Assume it's a card_token or student_number (need DB lookup to confirm)
  return { valid: true, format: 'token_or_number' };
}
