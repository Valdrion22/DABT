'use server';

import { randomBytes } from 'crypto';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import {
  STUDENT_AFFAIRS_ROLES,
  type StudentAffairsRole,
} from '@/lib/api/server/queries/student-affairs';

interface UserCtx {
  userId: string;
  schoolId: string;
  role: string;
}

async function requireAccess(): Promise<
  { ok: true; ctx: UserCtx } | { ok: false; error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'UNAUTHORIZED' };

  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role')
    .eq('auth_user_id', user.id)
    .single();
  if (!userData) return { ok: false, error: 'UNAUTHORIZED' };
  if (!STUDENT_AFFAIRS_ROLES.includes(userData.role as StudentAffairsRole)) {
    return { ok: false, error: 'FORBIDDEN' };
  }
  return {
    ok: true,
    ctx: { userId: user.id, schoolId: userData.school_id, role: userData.role },
  };
}

/* -------------------------------------------------------------- */
/*  Card generation (NEW SYSTEM - student_cards table)            */
/* -------------------------------------------------------------- */

/**
 * Generate student_cards with DABT:CARD:{uuid} format
 * Replaces the old card_token system
 */
export async function generateStudentCards(studentIds: number[]) {
  if (!Array.isArray(studentIds) || studentIds.length === 0) {
    return { success: false, error: 'INVALID_INPUT' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'UNAUTHORIZED' };

  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role')
    .eq('auth_user_id', user.id)
    .single();
  if (!userData) return { success: false, error: 'UNAUTHORIZED' };

  const role = userData.role as string;
  const schoolId = userData.school_id;

  // Check permissions
  if (!STUDENT_AFFAIRS_ROLES.includes(role as StudentAffairsRole)) {
    return { success: false, error: 'FORBIDDEN' };
  }

  // Validate students belong to school
  const { data: students, error: studentsError } = await supabase
    .from('students')
    .select('id')
    .eq('school_id', schoolId)
    .in('id', studentIds)
    .eq('is_active', true)
    .eq('is_deleted', false);

  if (studentsError || !students || students.length === 0) {
    return { success: false, error: 'NO_VALID_STUDENTS' };
  }

  const validStudentIds = students.map(s => s.id);
  const issuedAt = new Date().toISOString();
  const cards: Array<{ studentId: number; cardId: string; qrData: string }> = [];

  // Generate cards for each student
  for (const studentId of validStudentIds) {
    try {
      // Check if active card already exists
      const { data: existingCard } = await supabase
        .from('student_cards')
        .select('id')
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .eq('status', 'active')
        .single();

      if (existingCard) {
        // Use existing card
        cards.push({
          studentId,
          cardId: existingCard.id,
          qrData: `DABT:CARD:${existingCard.id}`
        });
        continue;
      }

      // Create new card
      const { data: newCard, error: cardError } = await supabase
        .from('student_cards')
        .insert({
          school_id: schoolId,
          student_id: studentId,
          status: 'active',
          issued_by: user.id,
          issued_at: issuedAt
        })
        .select('id')
        .single();

      if (cardError || !newCard) {
        console.error(`Failed to create card for student ${studentId}:`, cardError);
        continue;
      }

      cards.push({
        studentId,
        cardId: newCard.id,
        qrData: `DABT:CARD:${newCard.id}`
      });

    } catch (error) {


      console.error(`Error processing student ${studentId}:`, error);
    }
  }

  revalidateCardPaths();

  return {
    success: true,
    generated: cards.length,
    failed: validStudentIds.length - cards.length,
    cards
  };
}

/* -------------------------------------------------------------- */
/*  Card token generation (OLD SYSTEM - DEPRECATED)               */
/* -------------------------------------------------------------- */

export async function generateCardTokens(studentIds: number[]) {
  if (!Array.isArray(studentIds) || studentIds.length === 0) {
    return { success: false, error: 'INVALID_INPUT' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'UNAUTHORIZED' };

  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role')
    .eq('auth_user_id', user.id)
    .single();
  if (!userData) return { success: false, error: 'UNAUTHORIZED' };

  const role = userData.role as string;
  const schoolId = userData.school_id;

  // Teachers may only print cards for students in their own classes.
  if (role === 'teacher' || role === 'yard_supervisor') {
    const { data: classes } = await supabase
      .from('classes')
      .select('id')
      .eq('school_id', schoolId)
      .eq('started_by', user.id)
      .eq('is_active', true);
    const classIds = (classes ?? []).map((c) => c.id);
    if (classIds.length === 0) return { success: false, error: 'NO_CLASSES' };

    const { data: validStudents } = await supabase
      .from('students')
      .select('id')
      .eq('school_id', schoolId)
      .in('class_id', classIds)
      .in('id', studentIds);
    const validIds = new Set((validStudents ?? []).map((s) => s.id));
    const allowed = studentIds.every((id) => validIds.has(id));
    if (!allowed) return { success: false, error: 'FORBIDDEN' };
  } else if (!STUDENT_AFFAIRS_ROLES.includes(role as StudentAffairsRole)) {
    return { success: false, error: 'FORBIDDEN' };
  }

  const access = { ctx: { userId: user.id, schoolId, role } as UserCtx };
  const issuedAt = new Date().toISOString();
  const tokens = studentIds.map((id) => ({
    student_id: id,
    card_token: `STUDENT:${id}:${randomBytes(8).toString('hex')}`,
    card_issued_at: issuedAt,
  }));

  const updates = await Promise.all(
    tokens.map(async ({ student_id, card_token, card_issued_at }) => {
      const { error } = await supabase
        .from('students')
        .update({ card_token, card_issued_at })
        .eq('id', student_id)
        .eq('school_id', access.ctx.schoolId);
      return { student_id, card_token, success: !error };
    })
  );

  revalidateCardPaths();

  return {
    success: true,
    generated: updates.filter((u) => u.success).length,
    failed: updates.filter((u) => !u.success).length,
    tokens: updates.map((u) => ({ student_id: u.student_id, card_token: u.card_token })),
  };
}

function revalidateCardPaths() {
  revalidatePath('/dashboard/cards');
  revalidatePath('/dashboard/print-all');
  revalidatePath('/dashboard/print-student');
  revalidatePath('/dashboard/student-affairs');
  revalidatePath('/dashboard/student-affairs/cards');
  revalidatePath('/dashboard/student-affairs/print-all');
  revalidatePath('/dashboard/student-affairs/print-student');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/cards');
  revalidatePath('/dashboard/teacher');
  revalidatePath('/dashboard/teacher/cards');
  revalidatePath('/dashboard');
}

export async function logCardPrint(studentIds: number[]) {
  const access = await requireAccess();
  if (!access.ok) return { success: false, error: access.error };

  const supabase = await createClient();
  const printedAt = new Date().toISOString();
  // Single batched update (replaces N round-trips)
  const { error } = await supabase
    .from('students')
    .update({ card_printed_at: printedAt })
    .in('id', studentIds)
    .eq('school_id', access.ctx.schoolId);

  if (error) return { success: false, error: error.message };

  revalidateCardPaths();
  return { success: true };
}

/* -------------------------------------------------------------- */
/*  Health cards                                                   */
/* -------------------------------------------------------------- */

export interface HealthCardCreateInput {
  student_id: string;
  template_key?: string | null;
  condition_type?: string | null;
  condition_details?: string | null;
  duration_type: 'temporary' | 'permanent' | 'yearly';
  /**
   * Practical wizard type (Permanent / Temporary / Annual).
   * Stored in `health_cards.card_type` (additive field).
   */
  card_type?: 'permanent' | 'temporary' | 'annual' | null;
  /**
   * Practical validity dates (used for temporary cards; stored as DATE + mapped to ISO timestamps).
   */
  start_date?: string | null; // YYYY-MM-DD
  end_date?: string | null; // YYYY-MM-DD
  academic_year_id?: string | null;

  expires_at?: string | null;
  allow_early_dismissal: boolean;
  allow_assembly_entry: boolean;
  allow_recess_entry: boolean;
  extra_time_minutes: number;
  min_exit_duration_minutes?: number | null;
  max_exits_per_day?: number | null;
  requires_scan_return: boolean;
  visibility_level?: string;
  notes?: string | null;

  // Privacy split (additive fields)
  internal_note?: string | null;
  teacher_visible_note?: string | null;
  emergency_instruction?: string | null;

  // Practical permission toggles (additive fields)
  allow_multiple_exits_without_misuse_flag?: boolean;
  allow_bathroom_any_time?: boolean;
  allow_two_extra_bathroom_exits?: boolean;
  allow_early_building_entry?: boolean;
  allow_leave_5_min_before_recess?: boolean;
  allow_leave_5_min_before_school_end?: boolean;

  // Duplicate-active behavior
  existing_active_handling?: 'block' | 'replace';
}

export async function createHealthCard(input: HealthCardCreateInput) {
  const access = await requireAccess();
  if (!access.ok) return { success: false, error: access.error };

  const supabase = await createClient();

  const normalizedCardType =
    input.card_type ??
    (input.duration_type === 'yearly'
      ? 'annual'
      : input.duration_type === 'temporary'
      ? 'temporary'
      : 'permanent');

  // Safety: temporary cards must have an explicit date range
  if (normalizedCardType === 'temporary' || input.duration_type === 'temporary') {
    if (!input.start_date || !input.end_date) {
      return { success: false, error: 'TEMPORARY_DATES_REQUIRED' };
    }
    if (input.end_date < input.start_date) {
      return { success: false, error: 'TEMPORARY_END_BEFORE_START' };
    }
  }

  // Prevent duplicate active cards unless user explicitly replaces
  const { data: activeCards, error: activeErr } = await supabase
    .from('health_cards')
    .select('id')
    .eq('school_id', access.ctx.schoolId)
    .eq('student_id', input.student_id)
    .eq('is_active', true)
    .limit(1);

  if (activeErr) return { success: false, error: activeErr.message };

  const hasActive = (activeCards ?? []).length > 0;
  const handling = input.existing_active_handling ?? (hasActive ? 'block' : 'replace');

  if (hasActive && handling === 'block') {
    return { success: false, error: 'ACTIVE_CARD_EXISTS' };
  }

  if (hasActive && handling === 'replace') {
    const { error: archiveErr } = await supabase
      .from('health_cards')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('school_id', access.ctx.schoolId)
      .eq('student_id', input.student_id)
      .eq('is_active', true);
    if (archiveErr) return { success: false, error: archiveErr.message };
  }

  const validFromISO = input.start_date
    ? new Date(`${input.start_date}T00:00:00.000Z`).toISOString()
    : new Date().toISOString();
  const expiresISO = input.end_date
    ? new Date(`${input.end_date}T23:59:59.999Z`).toISOString()
    : input.expires_at ?? null;

  // Annual cards: bind to current academic year if not provided
  let academicYearId = input.academic_year_id ?? null;
  let annualStartDate = input.start_date ?? null;
  let annualEndDate = input.end_date ?? null;
  if (normalizedCardType === 'annual') {
    if (!academicYearId) {
      const { data: currentYear } = await supabase
        .from('academic_years')
        .select('id, start_date, end_date')
        .eq('school_id', access.ctx.schoolId)
        .eq('is_current', true)
        .eq('is_active', true)
        .order('start_date', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (currentYear) {
        academicYearId = currentYear.id as string;
        annualStartDate = String(currentYear.start_date);
        annualEndDate = String(currentYear.end_date);
      }
    }
  }

  const finalStartDate =
    normalizedCardType === 'annual' ? annualStartDate : input.start_date ?? null;
  const finalEndDate =
    normalizedCardType === 'annual' ? annualEndDate : input.end_date ?? null;
  const finalValidFromISO = finalStartDate
    ? new Date(`${finalStartDate}T00:00:00.000Z`).toISOString()
    : validFromISO;
  const finalExpiresISO = finalEndDate
    ? new Date(`${finalEndDate}T23:59:59.999Z`).toISOString()
    : expiresISO;

  const { data, error } = await supabase
    .from('health_cards')
    .insert({
      school_id: access.ctx.schoolId,
      student_id: input.student_id,
      template_key: input.template_key ?? null,
      condition_type: input.condition_type ?? input.template_key ?? 'other',
      condition_details: input.condition_details ?? null,
      duration_type:
        normalizedCardType === 'annual'
          ? 'yearly'
          : normalizedCardType === 'temporary'
          ? 'temporary'
          : 'permanent',
      card_type: normalizedCardType,
      start_date: finalStartDate,
      end_date: finalEndDate,
      academic_year_id: academicYearId,
      valid_from: finalValidFromISO,
      expires_at: finalExpiresISO,
      allow_early_dismissal: input.allow_early_dismissal,
      allow_assembly_entry: input.allow_assembly_entry,
      allow_recess_entry: input.allow_recess_entry,
      extra_time_minutes: input.extra_time_minutes,
      min_exit_duration_minutes: input.min_exit_duration_minutes ?? null,
      max_exits_per_day: input.max_exits_per_day ?? null,
      requires_scan_return: input.requires_scan_return,
      visibility_level: input.visibility_level ?? 'permissions_only',
      notes: input.notes ?? null,
      internal_note: input.internal_note ?? null,
      teacher_visible_note: input.teacher_visible_note ?? null,
      emergency_instruction: input.emergency_instruction ?? null,
      allow_multiple_exits_without_misuse_flag:
        input.allow_multiple_exits_without_misuse_flag ?? false,
      allow_bathroom_any_time: input.allow_bathroom_any_time ?? false,
      allow_two_extra_bathroom_exits:
        input.allow_two_extra_bathroom_exits ?? false,
      allow_early_building_entry: input.allow_early_building_entry ?? false,
      allow_leave_5_min_before_recess:
        input.allow_leave_5_min_before_recess ?? false,
      allow_leave_5_min_before_school_end:
        input.allow_leave_5_min_before_school_end ?? false,
      issued_by: access.ctx.userId,
      issued_at: new Date().toISOString(),
      is_active: true,
    })
    .select()
    .single();

  if (error) return { success: false, error: error.message };

  revalidateHealthCardPaths();
  return { success: true, data };
}

function revalidateHealthCardPaths() {
  revalidatePath('/dashboard/health-cards');
  revalidatePath('/dashboard/student-affairs');
  revalidatePath('/dashboard/student-affairs/health-cards');
  revalidatePath('/dashboard/student-affairs/profile');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/health-cards');
  revalidatePath('/dashboard/teacher');
  revalidatePath('/dashboard');
}

export async function deactivateHealthCard(id: string) {
  const access = await requireAccess();
  if (!access.ok) return { success: false, error: access.error };

  const supabase = await createClient();
  const { error } = await supabase
    .from('health_cards')
    .update({ is_active: false })
    .eq('id', id)
    .eq('school_id', access.ctx.schoolId);

  if (error) return { success: false, error: error.message };
  revalidateHealthCardPaths();
  return { success: true };
}
