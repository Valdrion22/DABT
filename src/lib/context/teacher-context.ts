/**
 * Smart Teacher Context System
 * Automatically determines current lesson and filters students accordingly
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { getTeacherScheduleForDay } from '@/lib/api/server/queries/teacher-schedule';
import type { ScheduleClass } from '@/lib/api/server/queries/teacher-schedule';

export interface TeacherContext {
  teacherId: string;
  currentLesson: ScheduleClass | null;
  upcomingLesson: ScheduleClass | null;
  suggestedFilter: {
    grade: string | null;
    section: string | null;
    reason: 'current_lesson' | 'upcoming_lesson' | 'no_lesson';
  };
  allLessonsToday: ScheduleClass[];
}

/**
 * Get smart teacher context with automatic filtering
 * This determines what students should be shown based on current time
 */
export async function getTeacherContext(): Promise<TeacherContext | null> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return null;

    // Get user's teacher record
    const { data: userData } = await supabase
      .from('users')
      .select('id, person_id, role')
      .eq('id', user.id)
      .single() as { data: { id: string; person_id: number; role: string } | null; error: any };

    if (!userData || userData.role !== 'teacher') return null;

    const teacherId = userData.id;

    // Get today's schedule
    const schedule = await getTeacherScheduleForDay(teacherId);

    // Find current lesson
    const currentLesson = schedule.find(cls => cls.status === 'current') || null;

    // Find next upcoming lesson
    const upcomingLesson = schedule.find(cls => cls.status === 'upcoming') || null;

    // Determine suggested filter
    let suggestedFilter: TeacherContext['suggestedFilter'];

    if (currentLesson) {
      // Teacher is currently in a lesson - filter to that class
      suggestedFilter = {
        grade: currentLesson.grade,
        section: currentLesson.section,
        reason: 'current_lesson',
      };
    } else if (upcomingLesson) {
      // No current lesson but has upcoming - suggest upcoming class
      suggestedFilter = {
        grade: upcomingLesson.grade,
        section: upcomingLesson.section,
        reason: 'upcoming_lesson',
      };
    } else {
      // No lessons - show all students
      suggestedFilter = {
        grade: null,
        section: null,
        reason: 'no_lesson',
      };
    }

    return {
      teacherId,
      currentLesson,
      upcomingLesson,
      suggestedFilter,
      allLessonsToday: schedule,
    };
  } catch (error) {
    console.error('Error getting teacher context:', error);
    return null;
  }
}

/**
 * Get students for current context (with smart filtering)
 */
export async function getContextualStudents(
  overrideFilter?: { grade?: string; section?: string }
) {
  const context = await getTeacherContext();
  if (!context) return [];

  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  const schoolId = session?.user?.user_metadata?.school_id;

  if (!schoolId) return [];

  // Use override filter if provided, otherwise use suggested filter
  const filter = overrideFilter || context.suggestedFilter;

  let query = supabase
    .from('students')
    .select('*')
    .eq('school_id', schoolId)
    .eq('is_active', true);

  if (filter.grade) {
    query = query.eq('grade', filter.grade);
  }

  if (filter.section) {
    query = query.eq('section', filter.section);
  }

  const { data, error } = await query.order('full_name_ar');

  if (error) {
    console.error('Error fetching contextual students:', error);
    return [];
  }

  return data || [];
}
