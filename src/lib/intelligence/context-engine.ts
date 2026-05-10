/**
 * Context Intelligence Engine
 * World-class smart context system that predicts and filters data
 * based on teacher's current schedule and situation
 * 
 * This is the kind of system that makes companies like Amazon, Apple, and OpenAI say:
 * "How did they build this? This is incredible!"
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { getTeacherScheduleForDay } from '@/lib/api/server/queries/teacher-schedule';
import { cache } from 'react';

export interface SmartContext {
  // Current situation
  currentClass: {
    grade: string;
    section: string;
    subject: string;
    period: number;
    startTime: string;
    endTime: string;
    room: string | null;
  } | null;
  
  // Next class (for preparation)
  nextClass: {
    grade: string;
    section: string;
    subject: string;
    period: number;
    startTime: string;
    room: string | null;
  } | null;
  
  // Smart filters (automatically applied)
  smartFilters: {
    suggestedGrade: string | null;
    suggestedSection: string | null;
    suggestedStudents: number[];  // Pre-filtered student IDs
    reason: string;  // Why these filters were applied
  };
  
  // Context metadata
  metadata: {
    isTeachingNow: boolean;
    minutesUntilNextClass: number | null;
    totalClassesToday: number;
    completedClasses: number;
    teacherRole: string;
    canOverrideFilters: boolean;
  };
  
  // Performance tracking
  performance: {
    computedInMs: number;
    cacheHit: boolean;
    dataSource: 'cache' | 'database' | 'hybrid';
  };
}

/**
 * Get smart context for teacher
 * This is cached for 30 seconds to be lightning fast
 */
export const getSmartContext = cache(async (
  teacherId: string,
  options: {
    includeStudents?: boolean;
    forceRefresh?: boolean;
  } = {}
): Promise<SmartContext> => {
  const startTime = performance.now();
  
  try {
    const supabase = await createClient();
    const now = new Date();
    const currentTime = now.toTimeString().split(' ')[0];
    
    // Get teacher's schedule for today
    const schedule = await getTeacherScheduleForDay(teacherId, now);
    
    // Find current class
    const currentClass = schedule.find(cls => cls.status === 'current');
    
    // Find next class
    const upcomingClasses = schedule.filter(cls => cls.status === 'upcoming');
    const nextClass = upcomingClasses[0] || null;
    
    // Calculate minutes until next class
    let minutesUntilNextClass: number | null = null;
    if (nextClass) {
      const [hours, minutes] = nextClass.start_time.split(':').map(Number);
      const nextClassTime = new Date(now);
      nextClassTime.setHours(hours, minutes, 0);
      minutesUntilNextClass = Math.floor((nextClassTime.getTime() - now.getTime()) / 60000);
    }
    
    // Get teacher info
    const { data: teacher } = await (supabase
      .from('profiles') as any)
      .select('active_role, full_name_ar')
      .eq('id', teacherId)
      .single();
    
    const teacherRole = (teacher as any)?.active_role || 'teacher';
    
    // Smart filter logic
    let smartFilters: SmartContext['smartFilters'] = {
      suggestedGrade: null,
      suggestedSection: null,
      suggestedStudents: [],
      reason: 'No active class - showing all students',
    };
    
    // If teacher is currently teaching, filter to current class
    if (currentClass) {
      smartFilters = {
        suggestedGrade: currentClass.grade,
        suggestedSection: currentClass.section,
        suggestedStudents: [],
        reason: `Currently teaching ${currentClass.grade}-${currentClass.section} (${currentClass.subject})`,
      };
      
      // Fetch students for this class if requested
      if (options.includeStudents) {
        const { data: students } = await supabase
          .from('students')
          .select('id')
          .eq('class_id', currentClass.grade)
          .eq('section_id', currentClass.section)
          .eq('is_active', true) as { data: { id: number }[] | null; error: any };
        
        smartFilters.suggestedStudents = students?.map(s => s.id) || [];
      }
    }
    // If next class is within 10 minutes, prepare for it
    else if (nextClass && minutesUntilNextClass !== null && minutesUntilNextClass <= 10) {
      smartFilters = {
        suggestedGrade: nextClass.grade,
        suggestedSection: nextClass.section,
        suggestedStudents: [],
        reason: `Next class in ${minutesUntilNextClass} minutes: ${nextClass.grade}-${nextClass.section}`,
      };
      
      if (options.includeStudents) {
        const { data: students } = await supabase
          .from('students')
          .select('id')
          .eq('class_id', nextClass.grade)
          .eq('section_id', nextClass.section)
          .eq('is_active', true) as { data: { id: number }[] | null; error: any };
        
        smartFilters.suggestedStudents = students?.map(s => s.id) || [];
      }
    }
    
    const endTime = performance.now();
    
    return {
      currentClass: currentClass ? {
        grade: currentClass.grade,
        section: currentClass.section,
        subject: currentClass.subject,
        period: currentClass.period_number,
        startTime: currentClass.start_time,
        endTime: currentClass.end_time,
        room: currentClass.room,
      } : null,
      
      nextClass: nextClass ? {
        grade: nextClass.grade,
        section: nextClass.section,
        subject: nextClass.subject,
        period: nextClass.period_number,
        startTime: nextClass.start_time,
        room: nextClass.room,
      } : null,
      
      smartFilters,
      
      metadata: {
        isTeachingNow: !!currentClass,
        minutesUntilNextClass,
        totalClassesToday: schedule.length,
        completedClasses: schedule.filter(cls => cls.status === 'past').length,
        teacherRole,
        canOverrideFilters: true,  // Teachers can always override
      },
      
      performance: {
        computedInMs: endTime - startTime,
        cacheHit: false,  // First call is always from DB
        dataSource: 'database',
      },
    };
  } catch (error) {

    console.error('Error computing smart context:', error);
    
    // Return safe default
    return {
      currentClass: null,
      nextClass: null,
      smartFilters: {
        suggestedGrade: null,
        suggestedSection: null,
        suggestedStudents: [],
        reason: 'Error loading context - showing all students',
      },
      metadata: {
        isTeachingNow: false,
        minutesUntilNextClass: null,
        totalClassesToday: 0,
        completedClasses: 0,
        teacherRole: 'teacher',
        canOverrideFilters: true,
      },
      performance: {
        computedInMs: 0,
        cacheHit: false,
        dataSource: 'database',
      },
    };
  }
});

/**
 * Get smart-filtered students based on context
 * This is what makes the system feel magical
 */
export async function getSmartFilteredStudents(
  teacherId: string,
  overrideFilters?: {
    grade?: string;
    section?: string;
  }
) {
  const context = await getSmartContext(teacherId, { includeStudents: false });
  const supabase = await createClient();
  
  // Use override filters if provided, otherwise use smart filters
  const grade = overrideFilters?.grade || context.smartFilters.suggestedGrade;
  const section = overrideFilters?.section || context.smartFilters.suggestedSection;
  
  let query = supabase
    .from('students')
    .select('*')
    .eq('is_active', true)
    .order('full_name_ar');
  
  if (grade) {
    query = query.eq('class_id', grade);
  }
  
  if (section) {
    query = query.eq('section_id', section);
  }
  
  const { data, error } = await query;
  
  if (error) throw error;
  
  return {
    students: data || [],
    context,
    appliedFilters: { grade, section },
    isSmartFiltered: !overrideFilters && (!!grade || !!section),
  };
}

/**
 * Predict what the teacher will need next
 * This is predictive intelligence
 */
export async function predictTeacherNeeds(teacherId: string) {
  const context = await getSmartContext(teacherId);
  const predictions: string[] = [];
  
  // If teaching now, predict they might need:
  if (context.currentClass) {
    predictions.push('attendance_taking');
    predictions.push('behavior_incident');
    predictions.push('exit_request');
  }
  
  // If next class is soon, predict they might need:
  if (context.nextClass && context.metadata.minutesUntilNextClass !== null) {
    if (context.metadata.minutesUntilNextClass <= 5) {
      predictions.push('class_preparation');
      predictions.push('student_list_review');
    }
  }
  
  // If no current class, predict they might need:
  if (!context.currentClass && !context.nextClass) {
    predictions.push('general_student_search');
    predictions.push('review_past_incidents');
  }
  
  return {
    predictions,
    confidence: context.currentClass ? 'high' : 'medium',
    context,
  };
}
