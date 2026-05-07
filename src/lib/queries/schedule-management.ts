/**
 * Schedule Management Queries
 * For Principal and Vice Principal timetable control
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { cache } from 'react';

export interface SchoolDayOverride {
  id: string;
  school_id: string;
  date: string;
  day_type: 'normal' | 'full_holiday' | 'short_day' | 'custom_end_time' | 'template';
  template_id: number | null;
  custom_end_time: string | null;
  reason: string | null;
  notes: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface TeacherScheduleOverride {
  id: string;
  school_id: string;
  date: string;
  original_teacher_id: string;
  original_period_id: number | null;
  original_subject: string | null;
  original_grade: string | null;
  original_section: string | null;
  new_teacher_id: string | null;
  new_period_id: number | null;
  new_subject: string | null;
  new_grade: string | null;
  new_section: string | null;
  change_type: 'move' | 'swap' | 'reassign' | 'cancel';
  reason: string | null;
  notes: string | null;
  created_by: string;
  created_at: string;
}

export interface TeacherScheduleView {
  teacher_id: string;
  teacher_name_ar: string;
  teacher_name_en: string;
  periods: {
    period_id: number;
    period_number: number;
    period_name: string;
    start_time: string;
    end_time: string;
    subject: string;
    grade: string;
    section: string;
    room: string | null;
    is_override: boolean;
  }[];
}

/**
 * Get school day override for a specific date
 */
export const getSchoolDayOverride = cache(async (schoolId: string, date: string): Promise<SchoolDayOverride | null> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('school_day_overrides' as any)
    .select('*')
    .eq('school_id', schoolId)
    .eq('date', date)
    .maybeSingle();

  if (error) {
    console.error('Error fetching school day override:', error);
    return null;
  }

  return data as SchoolDayOverride | null;
});

/**
 * Get all school day overrides for a date range
 */
export const getSchoolDayOverrides = cache(async (
  schoolId: string,
  startDate: string,
  endDate: string
): Promise<SchoolDayOverride[]> => {
  const supabase = await createClient();

  const { data, error } = await (supabase as any)
    .from('school_day_overrides')
    .select('*')
    .eq('school_id', schoolId)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date');

  if (error) {
    console.error('Error fetching school day overrides:', error);
    return [];
  }

  return (data as SchoolDayOverride[]) || [];
});

/**
 * Create school day override
 */
export async function createSchoolDayOverride(
  schoolId: string,
  userId: string,
  override: {
    date: string;
    day_type: string;
    template_id?: number;
    custom_end_time?: string;
    reason?: string;
    notes?: string;
  }
) {
  const supabase = await createClient();

  // Validate day_type
  const validDayTypes = ['normal', 'full_holiday', 'short_day', 'custom_end_time', 'template'];
  if (!validDayTypes.includes(override.day_type)) {
    throw new Error(`Invalid day_type: ${override.day_type}`);
  }

  // Validate template_id required when day_type is 'template'
  if (override.day_type === 'template' && !override.template_id) {
    throw new Error('template_id required when day_type is "template"');
  }

  // Validate custom_end_time required when day_type is 'custom_end_time'
  if (override.day_type === 'custom_end_time' && !override.custom_end_time) {
    throw new Error('custom_end_time required when day_type is "custom_end_time"');
  }

  const { data, error } = await (supabase as any)
    .from('school_day_overrides')
    .insert({
      school_id: schoolId,
      created_by: userId,
      ...override,
    })
    .select()
    .single();

  if (error) throw error;

  const typedData = data as SchoolDayOverride;

  // Log audit
  await (supabase as any).from('schedule_audit_log').insert({
    school_id: schoolId,
    changed_by: userId,
    change_date: override.date,
    change_type: 'day_override',
    entity_type: 'school_day_override',
    entity_id: typedData.id,
    new_value: override,
    reason: override.reason,
  });

  return typedData;
}

/**
 * Update school day override
 */
export async function updateSchoolDayOverride(
  overrideId: string,
  userId: string,
  updates: Partial<SchoolDayOverride>
) {
  const supabase = await createClient();

  // Get old value for audit
  const { data: oldData } = await (supabase as any)
    .from('school_day_overrides')
    .select('*')
    .eq('id', overrideId)
    .single();

  const { data, error } = await (supabase as any)
    .from('school_day_overrides')
    .update(updates)
    .eq('id', overrideId)
    .select()
    .single();

  if (error) throw error;

  // Log audit
  if (oldData) {
    await (supabase as any).from('schedule_audit_log').insert({
      school_id: (data as SchoolDayOverride).school_id,
      changed_by: userId,
      change_date: (data as SchoolDayOverride).date,
      change_type: 'day_override',
      entity_type: 'school_day_override',
      entity_id: overrideId,
      old_value: oldData,
      new_value: updates,
      reason: updates.reason,
    });
  }

  return data as SchoolDayOverride;
}

/**
 * Delete school day override
 */
export async function deleteSchoolDayOverride(overrideId: string, userId: string) {
  const supabase = await createClient();

  // Get data for audit
  const { data: oldData } = await (supabase as any)
    .from('school_day_overrides')
    .select('*')
    .eq('id', overrideId)
    .single();

  const { error } = await (supabase as any)
    .from('school_day_overrides')
    .delete()
    .eq('id', overrideId);

  if (error) throw error;

  // Log audit
  if (oldData) {
    const typedOldData = oldData as SchoolDayOverride;
    await (supabase as any).from('schedule_audit_log').insert({
      school_id: typedOldData.school_id,
      changed_by: userId,
      change_date: typedOldData.date,
      change_type: 'day_override',
      entity_type: 'school_day_override',
      entity_id: overrideId,
      old_value: oldData,
      reason: 'Deleted override',
    });
  }
}

/**
 * Get teacher schedule for a specific date
 */
export const getTeacherScheduleForDate = cache(async (
  teacherId: string,
  date: string,
  dayOfWeek: number
): Promise<TeacherScheduleView['periods']> => {
  const supabase = await createClient();

  // Use the helper function
  const { data, error } = await (supabase as any).rpc('get_teacher_effective_schedule', {
    p_teacher_id: teacherId,
    p_date: date,
    p_day_of_week: dayOfWeek,
  });

  if (error) {
    console.error('Error fetching teacher schedule:', error);
    return [];
  }

  return (data || []) as TeacherScheduleView['periods'];
});

/**
 * Get multiple teachers' schedules for comparison
 */
export const getMultipleTeacherSchedules = cache(async (
  teacherIds: string[],
  date: string,
  dayOfWeek: number
): Promise<TeacherScheduleView[]> => {
  const supabase = await createClient();

  const schedules = await Promise.all(
    teacherIds.map(async (teacherId) => {
      const { data: teacher } = await supabase
        .from('profiles')
        .select('id, full_name_ar, full_name_en')
        .eq('id', teacherId)
        .single();

      const periods = await getTeacherScheduleForDate(teacherId, date, dayOfWeek);

      return {
        teacher_id: teacherId,
        teacher_name_ar: teacher?.full_name_ar || '',
        teacher_name_en: teacher?.full_name_en || '',
        periods,
      };
    })
  );

  return schedules;
});

/**
 * Create teacher schedule override (move/swap/reassign)
 */
export async function createTeacherScheduleOverride(
  schoolId: string,
  userId: string,
  override: {
    date: string;
    original_teacher_id: string;
    original_period_id?: number;
    original_class_session_id?: number;
    original_subject?: string;
    original_grade?: string;
    original_section?: string;
    new_teacher_id?: string;
    new_period_id?: number;
    new_class_session_id?: number;
    new_subject?: string;
    new_grade?: string;
    new_section?: string;
    change_type: 'move' | 'swap' | 'reassign' | 'cancel';
    reason?: string;
    notes?: string;
  }
) {
  const supabase = await createClient();

  // Check for conflicts
  const conflicts = await detectScheduleConflicts(schoolId, override.date, {
    teacher_id: override.new_teacher_id,
    period_id: override.new_period_id,
    grade: override.new_grade,
    section: override.new_section,
  });

  if (conflicts.length > 0) {
    throw new Error(`Schedule conflicts detected: ${conflicts.join(', ')}`);
  }

  const { data, error } = await (supabase as any)
    .from('teacher_schedule_overrides')
    .insert({
      school_id: schoolId,
      created_by: userId,
      ...override,
    })
    .select()
    .single();

  if (error) throw error;

  const typedData = data as TeacherScheduleOverride;

  // Log audit
  await (supabase as any).from('schedule_audit_log').insert({
    school_id: schoolId,
    changed_by: userId,
    change_date: override.date,
    change_type: `period_${override.change_type}`,
    entity_type: 'teacher_schedule_override',
    entity_id: typedData.id,
    new_value: override,
    affected_entities: {
      original_teacher: override.original_teacher_id,
      new_teacher: override.new_teacher_id,
      period: override.new_period_id,
    },
    reason: override.reason,
  });

  return typedData;
}

/**
 * Detect schedule conflicts
 */
async function detectScheduleConflicts(
  schoolId: string,
  date: string,
  assignment: {
    teacher_id?: string;
    period_id?: number;
    grade?: string;
    section?: string;
  }
): Promise<string[]> {
  const supabase = await createClient();
  const conflicts: string[] = [];

  // Check teacher double-booking
  if (assignment.teacher_id && assignment.period_id) {
    const { data: existingAssignment } = await (supabase as any)
      .from('teacher_schedule_overrides')
      .select('*')
      .eq('school_id', schoolId)
      .eq('date', date)
      .eq('new_teacher_id', assignment.teacher_id)
      .eq('new_period_id', assignment.period_id)
      .maybeSingle();

    if (existingAssignment) {
      conflicts.push('Teacher already assigned to another class in this period');
    }
  }

  // Check class double-booking
  if (assignment.grade && assignment.section && assignment.period_id) {
    const { data: existingClass } = await (supabase as any)
      .from('teacher_schedule_overrides')
      .select('*')
      .eq('school_id', schoolId)
      .eq('date', date)
      .eq('new_grade', assignment.grade)
      .eq('new_section', assignment.section)
      .eq('new_period_id', assignment.period_id)
      .maybeSingle();

    if (existingClass) {
      conflicts.push('Class already has a teacher assigned for this period');
    }
  }

  return conflicts;
}

/**
 * Get schedule audit log
 */
export const getScheduleAuditLog = cache(async (
  schoolId: string,
  startDate: string,
  endDate: string
) => {
  const supabase = await createClient();

  const { data, error } = await (supabase as any)
    .from('schedule_audit_log')
    .select(`
      *,
      users!schedule_audit_log_changed_by_fkey(
        full_name_ar,
        full_name_en,
        role
      )
    `)
    .eq('school_id', schoolId)
    .gte('change_date', startDate)
    .lte('change_date', endDate)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching schedule audit log:', error);
    return [];
  }

  return data || [];
});

/**
 * Get system schedule templates
 */
export const getSystemScheduleTemplates = cache(async (schoolId: string) => {
  const supabase = await createClient();

  const { data, error } = await (supabase as any)
    .from('day_templates') /* TODO: Review if periods table is needed */
    .select('*')
    .eq('school_id', schoolId)
    .eq('is_system_template', true)
    .eq('is_active', true)
    .order('template_name');

  if (error) {
    console.error('Error fetching system templates:', error);
    return [];
  }

  return data || [];
});
