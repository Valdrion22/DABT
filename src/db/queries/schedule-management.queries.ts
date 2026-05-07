/**
 * Schedule Management Queries
 * For Principal and Vice Principal timetable control
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export interface SchoolDayOverride {
  id: string;
  school_id: string;
  date: string;
  day_type: 'normal' | 'full_holiday' | 'short_day' | 'custom_end_time' | 'template';
  template_id: string | null;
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
  original_period_id: string | null;
  original_subject: string | null;
  original_grade: string | null;
  original_section: string | null;
  new_teacher_id: string | null;
  new_period_id: string | null;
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
    period_id: string;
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
export async function getSchoolDayOverride(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; date: string }
): Promise<SchoolDayOverride | null> {
  const { data, error } = await (supabase
    .from('school_day_overrides') as any)
    .select('*')
    .eq('school_id', params.schoolId)
    .eq('date', params.date)
    .maybeSingle();

  if (error) {
    console.error('Error fetching school day override:', error);
    return null;
  }

  return data as SchoolDayOverride | null;
}

/**
 * Get all school day overrides for a date range
 */
export async function getSchoolDayOverrides(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; startDate: string; endDate: string }
): Promise<SchoolDayOverride[]> {
  const { data, error } = await (supabase
    .from('school_day_overrides') as any)
    .select('*')
    .eq('school_id', params.schoolId)
    .gte('date', params.startDate)
    .lte('date', params.endDate)
    .order('date');

  if (error) {
    console.error('Error fetching school day overrides:', error);
    return [];
  }

  return (data as SchoolDayOverride[]) || [];
}

/**
 * Create school day override
 */
export async function createSchoolDayOverride(
  supabase: SupabaseClient<Database>,
  params: {
    schoolId: string;
    userId: string;
    override: {
      date: string;
      day_type: string;
      template_id?: string;
      custom_end_time?: string;
      reason?: string;
      notes?: string;
    };
  }
) {
  // Validate day_type
  const validDayTypes = ['normal', 'full_holiday', 'short_day', 'custom_end_time', 'template'];
  if (!validDayTypes.includes(params.override.day_type)) {
    throw new Error(`Invalid day_type: ${params.override.day_type}`);
  }

  // Validate template_id required when day_type is 'template'
  if (params.override.day_type === 'template' && !params.override.template_id) {
    throw new Error('template_id required when day_type is "template"');
  }

  // Validate custom_end_time required when day_type is 'custom_end_time'
  if (params.override.day_type === 'custom_end_time' && !params.override.custom_end_time) {
    throw new Error('custom_end_time required when day_type is "custom_end_time"');
  }

  const { data, error } = await (supabase
    .from('school_day_overrides') as any)
    .insert({
      school_id: params.schoolId,
      created_by: params.userId,
      ...params.override,
    })
    .select()
    .single();

  if (error) throw error;

  const typedData = data as SchoolDayOverride;

  // Log audit
  await (supabase
    .from('schedule_audit_log') as any)
    .insert({
      school_id: params.schoolId,
      changed_by: params.userId,
      change_date: params.override.date,
      change_type: 'day_override',
      entity_type: 'school_day_override',
      entity_id: typedData.id,
      new_value: params.override,
      reason: params.override.reason,
    });

  return typedData;
}

/**
 * Update school day override
 */
export async function updateSchoolDayOverride(
  supabase: SupabaseClient<Database>,
  params: {
    overrideId: string;
    userId: string;
    updates: Partial<SchoolDayOverride>;
  }
) {
  // Get old value for audit
  const { data: oldData } = await (supabase
    .from('school_day_overrides') as any)
    .select('*')
    .eq('id', params.overrideId)
    .single();

  const { data, error } = await (supabase
    .from('school_day_overrides') as any)
    .update(params.updates)
    .eq('id', params.overrideId)
    .select()
    .single();

  if (error) throw error;

  // Log audit
  if (oldData) {
    await (supabase
      .from('schedule_audit_log') as any)
      .insert({
        school_id: (data as SchoolDayOverride).school_id,
        changed_by: params.userId,
        change_date: (data as SchoolDayOverride).date,
        change_type: 'day_override',
        entity_type: 'school_day_override',
        entity_id: params.overrideId,
        old_value: oldData,
        new_value: params.updates,
        reason: params.updates.reason,
      });
  }

  return data as SchoolDayOverride;
}

/**
 * Delete school day override
 */
export async function deleteSchoolDayOverride(
  supabase: SupabaseClient<Database>,
  params: { overrideId: string; userId: string }
) {
  // Get data for audit
  const { data: oldData } = await (supabase
    .from('school_day_overrides') as any)
    .select('*')
    .eq('id', params.overrideId)
    .single();

  const { error } = await (supabase
    .from('school_day_overrides') as any)
    .delete()
    .eq('id', params.overrideId);

  if (error) throw error;

  // Log audit
  if (oldData) {
    const typedOldData = oldData as SchoolDayOverride;
    await (supabase
      .from('schedule_audit_log') as any)
      .insert({
        school_id: typedOldData.school_id,
        changed_by: params.userId,
        change_date: typedOldData.date,
        change_type: 'day_override',
        entity_type: 'school_day_override',
        entity_id: params.overrideId,
        old_value: oldData,
        reason: 'Deleted override',
      });
  }
}

/**
 * Get teacher schedule for a specific date
 */
export async function getTeacherScheduleForDate(
  supabase: SupabaseClient<Database>,
  params: { teacherId: string; date: string; dayOfWeek: number }
): Promise<TeacherScheduleView['periods']> {
  // Use the helper function if it exists
  const { data, error } = await (supabase as any).rpc('get_teacher_effective_schedule', {
    p_teacher_id: params.teacherId,
    p_date: params.date,
    p_day_of_week: params.dayOfWeek,
  });

  if (error) {
    console.error('Error fetching teacher schedule:', error);
    return [];
  }

  return (data || []) as TeacherScheduleView['periods'];
}

/**
 * Get multiple teachers' schedules for comparison
 */
export async function getMultipleTeacherSchedules(
  supabase: SupabaseClient<Database>,
  params: { teacherIds: string[]; date: string; dayOfWeek: number }
): Promise<TeacherScheduleView[]> {
  const schedules = await Promise.all(
    params.teacherIds.map(async (teacherId) => {
      const { data: teacher } = await (supabase
        .from('profiles') as any)
        .select('id, full_name_ar, full_name_en')
        .eq('id', teacherId)
        .single();

      const periods = await getTeacherScheduleForDate(supabase, {
        teacherId,
        date: params.date,
        dayOfWeek: params.dayOfWeek,
      });

      return {
        teacher_id: teacherId,
        teacher_name_ar: teacher?.full_name_ar || '',
        teacher_name_en: teacher?.full_name_en || '',
        periods,
      };
    })
  );

  return schedules;
}

/**
 * Create teacher schedule override (move/swap/reassign)
 */
export async function createTeacherScheduleOverride(
  supabase: SupabaseClient<Database>,
  params: {
    schoolId: string;
    userId: string;
    override: {
      date: string;
      original_teacher_id: string;
      original_period_id?: string;
      original_class_session_id?: string;
      original_subject?: string;
      original_grade?: string;
      original_section?: string;
      new_teacher_id?: string;
      new_period_id?: string;
      new_class_session_id?: string;
      new_subject?: string;
      new_grade?: string;
      new_section?: string;
      change_type: 'move' | 'swap' | 'reassign' | 'cancel';
      reason?: string;
      notes?: string;
    };
  }
) {
  // Check for conflicts
  const conflicts = await detectScheduleConflicts(supabase, {
    schoolId: params.schoolId,
    date: params.override.date,
    assignment: {
      teacher_id: params.override.new_teacher_id,
      period_id: params.override.new_period_id,
      grade: params.override.new_grade,
      section: params.override.new_section,
    },
  });

  if (conflicts.length > 0) {
    throw new Error(`Schedule conflicts detected: ${conflicts.join(', ')}`);
  }

  const { data, error } = await (supabase
    .from('teacher_schedule_overrides') as any)
    .insert({
      school_id: params.schoolId,
      created_by: params.userId,
      ...params.override,
    })
    .select()
    .single();

  if (error) throw error;

  const typedData = data as TeacherScheduleOverride;

  // Log audit
  await (supabase
    .from('schedule_audit_log') as any)
    .insert({
      school_id: params.schoolId,
      changed_by: params.userId,
      change_date: params.override.date,
      change_type: `period_${params.override.change_type}`,
      entity_type: 'teacher_schedule_override',
      entity_id: typedData.id,
      new_value: params.override,
      affected_entities: {
        original_teacher: params.override.original_teacher_id,
        new_teacher: params.override.new_teacher_id,
        period: params.override.new_period_id,
      },
      reason: params.override.reason,
    });

  return typedData;
}

/**
 * Detect schedule conflicts
 */
async function detectScheduleConflicts(
  supabase: SupabaseClient<Database>,
  params: {
    schoolId: string;
    date: string;
    assignment: {
      teacher_id?: string;
      period_id?: string;
      grade?: string;
      section?: string;
    };
  }
): Promise<string[]> {
  const conflicts: string[] = [];

  // Check teacher double-booking
  if (params.assignment.teacher_id && params.assignment.period_id) {
    const { data: existingAssignment } = await (supabase
      .from('teacher_schedule_overrides') as any)
      .select('*')
      .eq('school_id', params.schoolId)
      .eq('date', params.date)
      .eq('new_teacher_id', params.assignment.teacher_id)
      .eq('new_period_id', params.assignment.period_id)
      .maybeSingle();

    if (existingAssignment) {
      conflicts.push('Teacher already assigned to another class in this period');
    }
  }

  // Check class double-booking
  if (params.assignment.grade && params.assignment.section && params.assignment.period_id) {
    const { data: existingClass } = await (supabase
      .from('teacher_schedule_overrides') as any)
      .select('*')
      .eq('school_id', params.schoolId)
      .eq('date', params.date)
      .eq('new_grade', params.assignment.grade)
      .eq('new_section', params.assignment.section)
      .eq('new_period_id', params.assignment.period_id)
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
export async function getScheduleAuditLog(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; startDate: string; endDate: string }
) {
  const { data, error } = await (supabase
    .from('schedule_audit_log') as any)
    .select(`
      *,
      profiles!schedule_audit_log_changed_by_fkey(
        full_name_ar,
        full_name_en,
        active_role
      )
    `)
    .eq('school_id', params.schoolId)
    .gte('change_date', params.startDate)
    .lte('change_date', params.endDate)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching schedule audit log:', error);
    return [];
  }

  return data || [];
}

/**
 * Get system schedule templates
 */
export async function getSystemScheduleTemplates(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string }
) {
  const { data, error } = await (supabase
    .from('day_templates') as any)
    .select('*')
    .eq('school_id', params.schoolId)
    .eq('is_system_template', true)
    .eq('is_active', true)
    .order('template_name');

  if (error) {
    console.error('Error fetching system templates:', error);
    return [];
  }

  return data || [];
}
