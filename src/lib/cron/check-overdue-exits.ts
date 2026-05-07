/**
 * Cron Job: Check Overdue Exits
 * Runs every 5 minutes to check for overdue exits and send notifications
 */

import { createServiceClient } from '@/lib/supabase/service';

interface OverdueExit {
  id: string;
  school_id: string;
  student_id: string;
  expected_return_at: string;
  expected_duration_minutes: number;
  requested_by: string;
  overdue_level?: string;
  students: {
    full_name_ar: string;
    full_name_en: string;
    has_special_permissions: boolean;
  };
}

interface HealthCard {
  extra_time_minutes: number;
  allow_two_extra_bathroom_exits?: boolean | null;
}

export async function checkOverdueExits() {
  const supabase = createServiceClient();
  
  try {
    // Get all approved exits that are past expected return time
    const { data: overdueExits, error } = await supabase
      .from('exit_requests')
      .select(`
        id,
        school_id,
        student_id,
        expected_return_at,
        expected_duration_minutes,
        requested_by,
        overdue_level,
        overdue_notification_sent_at,
        students!inner(
          full_name_ar,
          full_name_en,
          has_special_permissions
        )
      `)
      .in('status', ['approved', 'overdue'])
      .lt('expected_return_at', new Date().toISOString());

    if (error) {
      console.error('Error fetching overdue exits:', error);
      return { success: false, error: error.message };
    }

    if (!overdueExits || overdueExits.length === 0) {
      return { success: true, count: 0 };
    }

    // Process each overdue exit
    const notifications = [];
    
    for (const exit of overdueExits as unknown as OverdueExit[]) {
      const expectedReturn = new Date(exit.expected_return_at);
      const now = new Date();
      let minutesOverdue = Math.floor((now.getTime() - expectedReturn.getTime()) / 60000);
      
      // Check for health card extra time
      if (exit.students.has_special_permissions) {
        const { data: healthCard } = await supabase
          .from('health_cards')
          .select('extra_time_minutes, allow_two_extra_bathroom_exits')
          .eq('student_id', exit.student_id)
          .eq('is_active', true)
          .single();
        
        if (healthCard) {
          const card = healthCard as HealthCard;
          // Subtract extra time buffer
          minutesOverdue -= (card.extra_time_minutes || 0) + (card.allow_two_extra_bathroom_exits ? 5 : 0);
          
          // If still within buffer, skip this exit
          if (minutesOverdue < 0) {
            continue;
          }
        }
      }
      
      let overdueLevel: 'yellow' | 'orange' | 'red' = 'yellow';
      if (minutesOverdue >= 15) {
        overdueLevel = 'red';
      } else if (minutesOverdue >= 10) {
        overdueLevel = 'orange';
      } else if (minutesOverdue < 5) {
        // Not overdue yet
        continue;
      }
      
      // Only update if level changed or it's the first time
      if (exit.overdue_level === overdueLevel) {
        continue;
      }
      
      // Update exit status
      await supabase
        .from('exit_requests')
        .update({
          status: 'overdue',
          overdue_level: overdueLevel,
          overdue_notification_sent_at: now.toISOString(),
        })
        .eq('id', exit.id);
      
      // Create or update alert in alert_log
      const title = `Overdue Exit: ${exit.students.full_name_en || exit.students.full_name_ar}`;
      const message = `Student is ${minutesOverdue} minutes late.`;
      
      const { data: existingAlert } = await supabase
        .from('alert_log')
        .select('id')
        .eq('related_entity_id', exit.id)
        .eq('related_entity_type', 'exit')
        .single();
        
      if (existingAlert) {
        await supabase
          .from('alert_log')
          .update({
            severity: overdueLevel === 'red' ? 'critical' : overdueLevel === 'orange' ? 'high' : 'medium',
            message,
            is_read: false,
          })
          .eq('id', existingAlert.id);
      } else {
        await supabase
          .from('alert_log')
          .insert({
            school_id: exit.school_id,
            alert_type: 'exit',
            severity: overdueLevel === 'red' ? 'critical' : overdueLevel === 'orange' ? 'high' : 'medium',
            title,
            message,
            student_id: exit.student_id,
            teacher_id: exit.requested_by,
            related_entity_type: 'exit',
            related_entity_id: exit.id,
            is_read: false,
            is_resolved: false,
          });
      }
      
      // Create notification (you can integrate with your notification system)
      notifications.push({
        exitId: exit.id,
        studentName: exit.students.full_name_ar || exit.students.full_name_en,
        minutesOverdue,
        overdueLevel,
        teacherId: exit.requested_by,
      });
      
      console.log(`[OVERDUE ${overdueLevel.toUpperCase()}] Student ${exit.students.full_name_ar} - ${minutesOverdue} min late`);
    }

    return {
      success: true,
      count: notifications.length,
      notifications,
    };
  } catch (error) {

    console.error('Unexpected error in checkOverdueExits:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// API route handler
export async function GET() {
  const result = await checkOverdueExits();
  
  return Response.json(result);
}
