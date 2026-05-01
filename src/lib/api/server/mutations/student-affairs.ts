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
    .from('users')
    .select('school_id, role')
    .eq('id', user.id)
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
/*  Card token generation                                          */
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
    .from('users')
    .select('school_id, role')
    .eq('id', user.id)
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
      .eq('teacher_id', user.id)
      .eq('active', true);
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
  revalidatePath('/dashboard/principal');
  revalidatePath('/dashboard/principal/cards');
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
  student_id: number;
  template_key?: string | null;
  condition_type?: string | null;
  condition_details?: string | null;
  duration_type: 'temporary' | 'permanent' | 'yearly';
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
}

export async function createHealthCard(input: HealthCardCreateInput) {
  const access = await requireAccess();
  if (!access.ok) return { success: false, error: access.error };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('health_cards')
    .insert({
      school_id: access.ctx.schoolId,
      student_id: input.student_id,
      template_key: input.template_key ?? null,
      condition_type: input.condition_type ?? input.template_key ?? 'other',
      condition_details: input.condition_details ?? null,
      duration_type: input.duration_type,
      valid_from: new Date().toISOString(),
      expires_at: input.expires_at ?? null,
      allow_early_dismissal: input.allow_early_dismissal,
      allow_assembly_entry: input.allow_assembly_entry,
      allow_recess_entry: input.allow_recess_entry,
      extra_time_minutes: input.extra_time_minutes,
      min_exit_duration_minutes: input.min_exit_duration_minutes ?? null,
      max_exits_per_day: input.max_exits_per_day ?? null,
      requires_scan_return: input.requires_scan_return,
      visibility_level: input.visibility_level ?? 'permissions_only',
      notes: input.notes ?? null,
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
  revalidatePath('/dashboard/principal');
  revalidatePath('/dashboard/principal/health-cards');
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
