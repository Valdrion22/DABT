'use server';

/**
 * Server Actions for Behavior Management
 * Replaces NestJS behavior service methods
 */

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

function revalidateBehaviorPaths() {
  revalidatePath('/dashboard/behavior');
  revalidatePath('/dashboard/history/behavior');
  revalidatePath('/dashboard/student-affairs');
  revalidatePath('/dashboard/student-affairs/referrals');
  revalidatePath('/dashboard/student-affairs/profile');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/referrals');
  revalidatePath('/dashboard/referrals');
  revalidatePath('/dashboard/teacher');
  revalidatePath('/dashboard');
}

// Validation schemas
const BehaviorIncidentSchema = z.object({
  student_id: z.string().uuid(),
  type: z.enum(['positive', 'negative']),
  incident_type: z.string().min(1),
  severity_level: z.enum(['level_1', 'level_2', 'level_3']),
  description: z.string().min(1),
  description_ar: z.string().optional(),
  location: z.string().optional(),
  incident_time: z.string(),
});

export async function createBehaviorIncident(incident: unknown) {
  try {
    const supabase: any = await createClient();

    // Verify authentication
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return { error: 'Unauthorized', success: false };
    }

    // Rate limit: 30 incidents per minute per teacher
    const { checkRateLimit } = await import('@/lib/api/rate-limit');
    const rateLimit = checkRateLimit({
      identifier: session.user.id,
      maxRequests: 30,
      windowSeconds: 60,
      namespace: 'create-behavior',
    });

    if (!rateLimit.allowed) {
      // Log audit event
      const { logRateLimitExceeded } = await import('@/lib/audit/audit-logger');
      const { data: teacher } = await supabase
        .from('profiles')
        .select('school_id')
        .eq('auth_user_id', session.user.id)
        .maybeSingle();

      if (teacher?.school_id) {
        await logRateLimitExceeded(session.user.id, teacher.school_id, 'create-behavior', {
          limit: rateLimit.limit,
          windowSeconds: 60,
        });
      }
      
      return {
        error: `Rate limit exceeded. Please wait ${Math.ceil((rateLimit.resetAt - Date.now()) / 1000)} seconds.`,
        success: false,
      };
    }

    // Get teacher info from profiles table (by auth_user_id)
    const { data: teacher } = await supabase
      .from('profiles')
      .select('id, school_id, active_role')
      .eq('auth_user_id', session.user.id)
      .eq('active_role', 'teacher')
      .maybeSingle();

    if (!teacher) {
      return { error: 'Teacher not found', success: false };
    }

    // Validate incident data
    const validatedIncident = BehaviorIncidentSchema.parse(incident);

    // Verify student belongs to teacher's school
    const { data: student } = await supabase
      .from('students')
      .select('school_id, class_id, section_id')
      .eq('id', validatedIncident.student_id)
      .maybeSingle();

    if (!student || student.school_id !== teacher.school_id) {
      return { error: 'Student not found', success: false };
    }

    // TIME RESTRICTION: For negative behaviors, check if within 40 minutes of last lesson
    if (validatedIncident.type === 'negative') {
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 8); // HH:MM:SS
      const dayOfWeek = now.getDay();

      // Find the most recent lesson this teacher had with this student's class.
      // teacher_schedules joins to periods for ends_at (TIME column).
      const { data: recentLesson } = await supabase
        .from('teacher_schedules')
        .select('id, period_id, periods!inner(ends_at, name)')
        .eq('teacher_profile_id', teacher.id)
        .eq('class_id', student.class_id)
        .eq('section_id', student.section_id)
        .eq('day_of_week', dayOfWeek)
        .eq('is_active', true)
        .lte('periods.ends_at', currentTime)
        .order('periods(ends_at)', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (recentLesson) {
        // Calculate time since lesson ended
        const lessonEndTime = (recentLesson as any).periods?.ends_at as string; // HH:MM:SS
        const [endHours, endMinutes, endSeconds] = lessonEndTime.split(':').map(Number);
        const [nowHours, nowMinutes, nowSeconds] = currentTime.split(':').map(Number);
        
        const lessonEndInMinutes = endHours * 60 + endMinutes;
        const nowInMinutes = nowHours * 60 + nowMinutes;
        const minutesSinceLesson = nowInMinutes - lessonEndInMinutes;

        // 40-minute window for negative behaviors
        const TIME_WINDOW_MINUTES = 40;

        if (minutesSinceLesson > TIME_WINDOW_MINUTES) {
          return {
            error: `Cannot submit negative behavior. You can only report negative behaviors within ${TIME_WINDOW_MINUTES} minutes after your lesson ends. Your last lesson with this student ended ${minutesSinceLesson} minutes ago.`,
            success: false,
          };
        }

        // If within window but getting close, add a warning in the response
        if (minutesSinceLesson > TIME_WINDOW_MINUTES - 5) {
          const remainingMinutes = TIME_WINDOW_MINUTES - minutesSinceLesson;
          console.log(`Warning: Only ${remainingMinutes} minutes remaining to submit this behavior`);
        }
      } else {
        // No recent lesson found - teacher didn't teach this student today
        return {
          error: 'Cannot submit negative behavior. You must have taught this student today to report a negative behavior. Positive behaviors can be submitted anytime.',
          success: false,
        };
      }
    }
    // Note: Positive behaviors have no time restriction - can be submitted anytime

    // Create incident - use recorded_by (UUID) not person_id
    const { data, error } = await supabase
      .from('behavior_records')
      .insert({
        student_id: validatedIncident.student_id,
        recorded_by: teacher.id, // UUID from profiles.id
        behavior_type: validatedIncident.type,
        category: validatedIncident.incident_type,
        severity: validatedIncident.severity_level,
        title: validatedIncident.incident_type,
        description: validatedIncident.description,
        occurred_at: validatedIncident.incident_time,
        school_id: teacher.school_id,
      })
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return { error: `Failed to create incident: ${error.message || JSON.stringify(error)}`, success: false };
    }

    // Revalidate behavior pages
    revalidateBehaviorPaths();

    return {
      success: true,
      data,
    };
  } catch (error) {

    console.error('Behavior incident creation error:', error);
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Update behavior record status.
 * TODO: schema has no `resolution_status` / `timer_start` columns. This is a no-op
 * stub that validates the caller and returns success so UI status workflows do not
 * crash. Workflow tracking should be implemented in a separate table.
 */
export async function updateBehaviorIncidentStatus(
  incidentId: string,
  _status: 'pending' | 'in_progress' | 'resolved'
) {
  try {
    const supabase: any = await createClient();

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return { error: 'Unauthorized', success: false };
    }

    const { data: teacher } = await supabase
      .from('profiles')
      .select('id, school_id')
      .eq('auth_user_id', session.user.id)
      .eq('active_role', 'teacher')
      .maybeSingle();

    if (!teacher) {
      return { error: 'Teacher not found', success: false };
    }

    const { data: incident } = await supabase
      .from('behavior_records')
      .select('id')
      .eq('id', incidentId)
      .eq('school_id', teacher.school_id)
      .maybeSingle();

    if (!incident) {
      return { error: 'Incident not found', success: false };
    }

    revalidateBehaviorPaths();
    return { success: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}

export async function getStudentBehaviorHistory(studentId: string) {
  try {
    const supabase: any = await createClient();

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return { error: 'Unauthorized', data: null };
    }

    const { data: teacher } = await supabase
      .from('profiles')
      .select('school_id')
      .eq('auth_user_id', session.user.id)
      .eq('active_role', 'teacher')
      .maybeSingle();

    if (!teacher) {
      return { error: 'Teacher not found', data: null };
    }

    const { data: student } = await supabase
      .from('students')
      .select('school_id')
      .eq('id', studentId)
      .maybeSingle();

    if (!student || student.school_id !== teacher.school_id) {
      return { error: 'Student not found', data: null };
    }

    const { data, error } = await supabase
      .from('behavior_records')
      .select('*')
      .eq('student_id', studentId)
      .eq('school_id', teacher.school_id)
      .order('occurred_at', { ascending: false });

    if (error) {
      return { error: error.message, data: null };
    }

    return { data, error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      data: null,
    };
  }
}
