/**
 * Student Exit Context
 * Provides context about student before creating exit
 */

'use server';

import { createClient } from '@/lib/supabase/server';

export interface StudentExitContext {
  student: any;
  healthCards: any[];
  todayExits: any[];
  activeExit: any | null;
  behaviorNotes: any[];
  warnings: Warning[];
}

export interface Warning {
  level: 'error' | 'warning' | 'info';
  message: string;
  messageAr?: string;
  destination?: string;
  metadata?: Record<string, any>;
}

/**
 * Get comprehensive context about student before exit
 */
export async function getStudentExitContext(
  studentId: number,
  schoolId: string
): Promise<StudentExitContext> {
  const supabase = await createClient();

  // Start of today
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  // 7 days ago for behavior notes
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  try {
    // Fetch all data in parallel
    const [studentResult, healthCardsResult, todayExitsResult, activeExitResult, behaviorResult] = 
      await Promise.all([
        // Student info
        supabase
          .from('students')
          .select('*')
          .eq('id', studentId)
          .eq('school_id', schoolId)
          .single(),

        // Active health cards
        supabase
          .from('health_cards')
          .select('*')
          .eq('student_id', studentId)
          .eq('is_active', true),

        // Today's exits
        supabase
          .from('exit_requests')
          .select(`
            *,
            exit_destinations (name_en, name_ar)
          `)
          .eq('student_id', studentId)
          .eq('school_id', schoolId)
          .gte('requested_at', startOfToday.toISOString())
          .order('requested_at', { ascending: false }),

        // Active exit (currently out)
        supabase
          .from('exit_requests')
          .select(`
            *,
            exit_destinations (name_en, name_ar)
          `)
          .eq('student_id', studentId)
          .eq('school_id', schoolId)
          .in('status', ['approved', 'overdue'])
          .maybeSingle(),

        // Recent behavior incidents
        supabase
          .from('behavior_incidents')
          .select('*')
          .eq('student_id', studentId)
          .eq('school_id', schoolId)
          .gte('incident_time', sevenDaysAgo.toISOString())
          .order('incident_time', { ascending: false })
          .limit(3)
      ]);

    const student = studentResult.data;
    const healthCards = healthCardsResult.data || [];
    const todayExits = todayExitsResult.data || [];
    const activeExit = activeExitResult.data;
    const behaviorNotes = behaviorResult.data || [];

    // Generate warnings
    const warnings = generateWarnings(student, activeExit, todayExits, healthCards, behaviorNotes);

    return {
      student,
      healthCards,
      todayExits,
      activeExit,
      behaviorNotes,
      warnings
    };
  } catch (error) {

    console.error('Error fetching student exit context:', error);
    throw error;
  }
}

/**
 * Generate contextual warnings for teacher
 */
function generateWarnings(
  student: any,
  activeExit: any,
  todayExits: any[],
  healthCards: any[],
  behaviorNotes: any[]
): Warning[] {
  const warnings: Warning[] = [];

  // CRITICAL: Student currently outside
  if (activeExit) {
    const destination = activeExit.exit_destinations?.name_en || activeExit.destination_id;
    const expectedReturn = new Date(activeExit.expected_return_at);
    const now = new Date();
    const isOverdue = now > expectedReturn;

    warnings.push({
      level: 'error',
      message: `Student is currently outside (${destination})`,
      messageAr: `الطالب خارج حالياً (${destination})`,
      destination,
      metadata: {
        exitId: activeExit.id,
        requestedAt: activeExit.requested_at,
        expectedReturn: activeExit.expected_return_at,
        isOverdue,
        status: activeExit.status
      }
    });
  }

  // WARNING: Multiple exits today
  if (todayExits.length >= 3) {
    warnings.push({
      level: 'warning',
      message: `Student has exited ${todayExits.length} times today`,
      messageAr: `خرج الطالب ${todayExits.length} مرات اليوم`,
      metadata: {
        exitCount: todayExits.length,
        destinations: todayExits.map(e => e.destination_id)
      }
    });
  }

  // INFO: Health card active
  if (healthCards.length > 0) {
    const card = healthCards[0];
    const teacherPracticalFlags = [
      card.allow_multiple_exits_without_misuse_flag && 'multiple exits allowed',
      card.allow_bathroom_any_time && 'bathroom any time',
      card.allow_two_extra_bathroom_exits && 'two extra bathroom exits',
      card.allow_early_building_entry && 'early building entry',
      card.allow_leave_5_min_before_recess && 'leave 5 min before recess',
      card.allow_leave_5_min_before_school_end && 'leave 5 min before school end',
    ].filter(Boolean);
    warnings.push({
      level: 'info',
      message: `Health card active: ${card.condition_type}`,
      messageAr: `بطاقة صحية نشطة: ${card.condition_type}`,
      metadata: {
        conditionType: card.condition_type,
        minDuration: card.min_exit_duration_minutes,
        maxExitsPerDay: card.max_exits_per_day,
        requiresScan: card.requires_scan_return,
        practicalPermissions: teacherPracticalFlags,
        teacherVisibleNote: card.teacher_visible_note || null,
      }
    });

    // Check if approaching max exits
    const effectiveMax = card.max_exits_per_day
      ? card.max_exits_per_day + (card.allow_two_extra_bathroom_exits ? 2 : 0)
      : card.max_exits_per_day;
    if (
      effectiveMax &&
      !card.allow_multiple_exits_without_misuse_flag &&
      todayExits.length >= effectiveMax - 1
    ) {
      warnings.push({
        level: 'warning',
        message: `Approaching daily exit limit (${todayExits.length}/${effectiveMax})`,
        messageAr: `اقتراب من الحد اليومي للخروج (${todayExits.length}/${effectiveMax})`
      });
    }
  }

  // INFO: Student was late today
  if (student?.attendance_status === 'late') {
    warnings.push({
      level: 'info',
      message: 'Student was late today',
      messageAr: 'الطالب تأخر اليوم'
    });
  }

  // INFO: Recent behavior incidents
  if (behaviorNotes.length > 0) {
    const negativeIncidents = behaviorNotes.filter(b => b.type === 'negative');
    if (negativeIncidents.length > 0) {
      warnings.push({
        level: 'info',
        message: `${negativeIncidents.length} recent behavior incident(s)`,
        messageAr: `${negativeIncidents.length} حادثة سلوك حديثة`,
        metadata: {
          incidents: negativeIncidents.map(i => ({
            type: i.violation_type,
            severity: i.severity_level,
            time: i.incident_time
          }))
        }
      });
    }
  }

  // WARNING: Frequent bathroom exits
  const bathroomExits = todayExits.filter(e => 
    e.destination_id?.toLowerCase().includes('bathroom') || 
    e.destination_id?.toLowerCase().includes('restroom')
  );
  
  if (bathroomExits.length >= 3) {
    warnings.push({
      level: 'warning',
      message: `Student has used bathroom ${bathroomExits.length} times today`,
      messageAr: `استخدم الطالب الحمام ${bathroomExits.length} مرات اليوم`,
      metadata: {
        bathroomExitCount: bathroomExits.length
      }
    });
  }

  return warnings;
}
