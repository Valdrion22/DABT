/**
 * Scanner Mode Permissions
 * Determines which modes are available based on teacher context
 * 
 * @server-only This module must only be used in Server Components
 */

'use server';

import { createClient } from '@/lib/supabase/server';

export interface ModePermissions {
  attendance: {
    available: boolean;
    reason?: string;
    currentClass?: {
      subject: string;
      grade: string;
      section: string;
      period: number;
    };
  };
  exit: {
    available: boolean;
    reason?: string;
  };
  behavior: {
    available: boolean;
    reason?: string;
    teachesClasses: boolean;
  };
}

export async function getTeacherModePermissions(
  teacherId: string
): Promise<ModePermissions> {
  const supabase = await createClient();
  const now = new Date();
  const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' });
  const currentTime = now.toTimeString().slice(0, 5); // HH:MM format

  // Check if teacher has a class RIGHT NOW
  const { data: currentSession } = await supabase
    .from('class_sessions')
    .select(`
      *,
      classes(name, grade, section)
    `)
    .eq('teacher_id', teacherId)
    .eq('day_of_week', currentDay as any)
    .lte('start_time', currentTime)
    .gte('end_time', currentTime)
    .single() as { data: any | null; error: any };

  // Check if teacher teaches ANY classes (for behavior)
  const { data: teacherClasses, count } = await supabase
    .from('class_sessions')
    .select('id', { count: 'exact', head: true })
    .eq('teacher_id', teacherId);

  const teachesAnyClasses = (count ?? 0) > 0;

  return {
    attendance: {
      available: !!currentSession,
      reason: currentSession
        ? undefined
        : 'No class in session right now',
      currentClass: currentSession
        ? {
            subject: currentSession.subject,
            grade: currentSession.classes?.grade || '',
            section: currentSession.classes?.section || '',
            period: currentSession.period_number,
          }
        : undefined,
    },
    exit: {
      available: true, // Always available - global for any student
    },
    behavior: {
      available: teachesAnyClasses,
      reason: teachesAnyClasses
        ? undefined
        : 'You must teach at least one class',
      teachesClasses: teachesAnyClasses,
    },
  };
}
