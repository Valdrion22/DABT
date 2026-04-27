/**
 * Exit Warning Escalation System
 * Handles late return warnings with escalation levels
 */

'use server';

import { createClient } from '@/lib/supabase/server';

export interface WarningLevel {
  level: 1 | 2 | 3;
  name_en: string;
  name_ar: string;
  color: 'yellow' | 'orange' | 'red';
  requiresAdminAttention: boolean;
  thresholdMinutes: number;
}

export const WARNING_LEVELS: WarningLevel[] = [
  {
    level: 1,
    name_en: 'Late Return Notice',
    name_ar: 'تنبيه تأخر عن العودة',
    color: 'yellow',
    requiresAdminAttention: false,
    thresholdMinutes: 5
  },
  {
    level: 2,
    name_en: 'Extended Delay Alert',
    name_ar: 'تنبيه تأخر ممتد',
    color: 'orange',
    requiresAdminAttention: true,
    thresholdMinutes: 10
  },
  {
    level: 3,
    name_en: 'Urgent Follow-up Required',
    name_ar: 'متابعة عاجلة مطلوبة',
    color: 'red',
    requiresAdminAttention: true,
    thresholdMinutes: 15
  }
];

/**
 * Determine warning level based on overdue minutes
 */
export function getWarningLevel(overdueMinutes: number): WarningLevel {
  if (overdueMinutes >= 15) {
    return WARNING_LEVELS[2]; // Red - Level 3
  } else if (overdueMinutes >= 10) {
    return WARNING_LEVELS[1]; // Orange - Level 2
  } else if (overdueMinutes >= 5) {
    return WARNING_LEVELS[0]; // Yellow - Level 1
  }
  
  // Not overdue yet
  return {
    level: 1,
    name_en: 'On Time',
    name_ar: 'في الوقت',
    color: 'yellow',
    requiresAdminAttention: false,
    thresholdMinutes: 0
  };
}

/**
 * Calculate overdue level string for DB
 */
export function calculateOverdueLevel(overdueMinutes: number): 'none' | 'yellow' | 'orange' | 'red' {
  if (overdueMinutes < 5) return 'none';
  if (overdueMinutes < 10) return 'yellow';
  if (overdueMinutes < 15) return 'orange';
  return 'red';
}

/**
 * Escalate late returns and create alerts
 * Should be called periodically (every 30-60 seconds)
 */
export async function escalateLateReturns(): Promise<{
  success: boolean;
  processed: number;
  escalated: number;
  alertsCreated: number;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const now = new Date();

    // Get all approved/overdue exits
    const { data: activeExits, error: fetchError } = await supabase
      .from('exit_requests')
      .select(`
        *,
        students (
          id,
          full_name_ar,
          full_name_en,
          grade,
          section
        )
      `)
      .in('status', ['approved', 'overdue'])
      .not('expected_return_at', 'is', null);

    if (fetchError) {
      console.error('Error fetching active exits:', fetchError);
      return {
        success: false,
        processed: 0,
        escalated: 0,
        alertsCreated: 0,
        error: fetchError.message
      };
    }

    if (!activeExits || activeExits.length === 0) {
      return {
        success: true,
        processed: 0,
        escalated: 0,
        alertsCreated: 0
      };
    }

    let escalated = 0;
    let alertsCreated = 0;

    // Process each exit
    for (const exit of activeExits) {
      const expectedReturn = new Date(exit.expected_return_at);
      const overdueMs = now.getTime() - expectedReturn.getTime();
      const overdueMinutes = Math.floor(overdueMs / 60000);

      // Skip if not overdue
      if (overdueMinutes <= 0) continue;

      // Determine warning level
      const warningLevel = getWarningLevel(overdueMinutes);
      const overdueLevel = calculateOverdueLevel(overdueMinutes);

      // Update exit status
      const { error: updateError } = await supabase
        .from('exit_requests')
        .update({
          status: 'overdue',
          overdue_level: overdueLevel
        })
        .eq('id', exit.id);

      if (updateError) {
        console.error(`Error updating exit ${exit.id}:`, updateError);
        continue;
      }

      escalated++;

      // Create alert if admin attention required
      if (warningLevel.requiresAdminAttention) {
        const student = exit.students;
        
        const { error: alertError } = await supabase
          .from('alert_log')
          .insert({
            school_id: exit.school_id,
            alert_type: 'exit_overdue',
            severity: warningLevel.level === 3 ? 'critical' : 'high',
            title: warningLevel.name_en,
            title_ar: warningLevel.name_ar,
            message: `Student ${student?.full_name_en || 'Unknown'} is ${overdueMinutes} minutes overdue from ${exit.destination_id}`,
            message_ar: `الطالب ${student?.full_name_ar || 'غير معروف'} متأخر ${overdueMinutes} دقيقة من ${exit.destination_id}`,
            student_id: exit.student_id,
            teacher_id: exit.requested_by,
            related_entity_type: 'exit_request',
            related_entity_id: exit.id,
            metadata: {
              overdueMinutes,
              destination: exit.destination_id,
              expectedReturn: exit.expected_return_at,
              warningLevel: warningLevel.level,
              grade: student?.grade,
              section: student?.section
            }
          });

        if (!alertError) {
          alertsCreated++;
        } else {
          console.error(`Error creating alert for exit ${exit.id}:`, alertError);
        }
      }
    }

    return {
      success: true,
      processed: activeExits.length,
      escalated,
      alertsCreated
    };
  } catch (error) {
    console.error('Unexpected error in escalateLateReturns:', error);
    return {
      success: false,
      processed: 0,
      escalated: 0,
      alertsCreated: 0,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Client-side version for polling
 * Calls the server action
 */
export async function checkAndEscalateOverdueExits(): Promise<void> {
  try {
    await escalateLateReturns();
  } catch (error) {
    console.error('Error checking overdue exits:', error);
  }
}
