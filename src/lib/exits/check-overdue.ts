/**
 * Client-side overdue exit checker
 * Runs when exits page loads - no cron needed
 */

import { createClient } from '@/lib/supabase/client';

interface OverdueExit {
  id: string;
  school_id: string;
  student_id: string;
  expected_return_at: string;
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

export async function checkOverdueExitsClient() {
  const supabase = createClient();
  
  try {
    // Get approved exits past expected return
    const { data: overdueExits, error } = await supabase
      .from('exit_requests')
      .select(`
        id,
        school_id,
        student_id,
        expected_return_at,
        overdue_level,
        students!inner(
          full_name_ar,
          full_name_en,
          has_special_permissions
        )
      `)
      .in('status', ['approved', 'overdue'])
      .lt('expected_return_at', new Date().toISOString());

    if (error || !overdueExits || overdueExits.length === 0) {
      return { success: true, count: 0 };
    }

    // Process each overdue exit
    const updates = [];
    
    for (const exit of overdueExits as unknown as OverdueExit[]) {
      const expectedReturn = new Date(exit.expected_return_at);
      const now = new Date();
      let minutesOverdue = Math.floor((now.getTime() - expectedReturn.getTime()) / 60000);
      
      // Check health card extra time
      if (exit.students.has_special_permissions) {
        const { data: healthCard } = await supabase
          .from('health_cards')
          .select('extra_time_minutes, allow_two_extra_bathroom_exits')
          .eq('student_id', exit.student_id)
          .eq('is_active', true)
          .single();
        
        if (healthCard) {
          const card = healthCard as HealthCard;
          const extraBuffer =
            (card.extra_time_minutes || 0) +
            (card.allow_two_extra_bathroom_exits ? 5 : 0);
          if (extraBuffer > 0) minutesOverdue -= extraBuffer;
          if (minutesOverdue < 0) continue;
        }
      }
      
      // Calculate overdue level
      let overdueLevel: 'yellow' | 'orange' | 'red' = 'yellow';
      if (minutesOverdue >= 15) overdueLevel = 'red';
      else if (minutesOverdue >= 10) overdueLevel = 'orange';
      else if (minutesOverdue < 5) continue;
      
      // Skip if level unchanged
      if (exit.overdue_level === overdueLevel) continue;
      
      // Update exit status
      updates.push(
        supabase
          .from('exit_requests')
          .update({
            status: 'overdue',
            overdue_level: overdueLevel,
          })
          .eq('id', exit.id)
      );
    }
    
    // Execute all updates
    await Promise.all(updates);

    return { success: true, count: updates.length };
  } catch (error) {

    console.error('Error checking overdue exits:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown' };
  }
}
