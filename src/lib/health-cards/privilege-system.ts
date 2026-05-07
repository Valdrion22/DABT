/**
 * Health Card Privilege System
 * 
 * Manages special privileges for students with health cards:
 * - Early dismissal (leave before regular time)
 * - Assembly queue priority (sit in specific row)
 * - Last period bathroom access
 * - Exit duration overrides (security limits)
 */

import { createClient } from '@/lib/supabase/server';
import type { TypedSupabaseClient } from '@/lib/supabase/server';

// ============================================
// Types
// ============================================

export interface HealthCardPrivileges {
  // Early dismissal
  earlyDismissalEnabled: boolean;
  earlyDismissalMinutesBefore: number;
  
  // Assembly queue
  assemblyQueuePriority: boolean;
  assemblyQueuePosition: 'first_row' | 'second_row' | 'third_row';
  
  // Last period bathroom
  lastPeriodBathroomEnabled: boolean;
  
  // Exit duration overrides
  defaultExitDurationOverride?: number;
  exitDurationSecurityFloor?: number;
}

export interface EarlyDismissalEligibility {
  isEligible: boolean;
  earlyDismissalTime: Date | null;
  minutesBefore: number;
  healthCardId: string | null;
}

export interface AssemblyQueuePriority {
  hasPriority: boolean;
  queuePosition: 'first_row' | 'second_row' | 'third_row' | null;
  healthCardId: string | null;
}

// ============================================
// Early Dismissal Functions
// ============================================

/**
 * Check if student is eligible for early dismissal
 */
export async function checkEarlyDismissalEligibility(
  studentId: number,
  currentTime: Date = new Date()
): Promise<EarlyDismissalEligibility> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .rpc('check_early_dismissal_eligibility', {
      p_student_id: studentId,
      p_current_time: currentTime.toISOString()
    });
  
  if (error || !data || data.length === 0) {
    return {
      isEligible: false,
      earlyDismissalTime: null,
      minutesBefore: 0,
      healthCardId: null
    };
  }
  
  const result = data[0];
  return {
    isEligible: result.is_eligible,
    earlyDismissalTime: result.early_dismissal_time ? new Date(result.early_dismissal_time) : null,
    minutesBefore: result.minutes_before,
    healthCardId: result.health_card_id
  };
}

/**
 * Auto-cancel late status if student arrives during early dismissal window
 * and is in queue before gates open
 */
export async function autoCancelLateIfEarlyDismissal(
  studentId: number,
  arrivalTime: Date,
  schoolId: string
): Promise<{ cancelled: boolean; reason?: string }> {
  const supabase = await createClient();
  
  // Check early dismissal eligibility
  const eligibility = await checkEarlyDismissalEligibility(studentId, arrivalTime);
  
  if (!eligibility.isEligible) {
    return { cancelled: false };
  }
  
  // Get school schedule to check if gates are open
  const { data: currentPeriod } = await supabase
    .rpc('get_current_period', {
      p_school_id: schoolId,
      p_current_time: arrivalTime.toISOString()
    });
  
  if (!currentPeriod || currentPeriod.length === 0) {
    return { cancelled: false };
  }
  
  const period = currentPeriod[0];
  const gatesOpenTime = new Date(period.start_time);
  
  // Check if student arrived before gates opened
  if (arrivalTime < gatesOpenTime) {
    // Cancel any late status recorded for first period
    const { error } = await supabase
      .from('attendance_records')
      .update({
        status: 'present',
        is_late: false,
        late_minutes: 0,
        notes: `Late status auto-cancelled: Student has early dismissal privilege and arrived before gates opened (${arrivalTime.toLocaleTimeString()})`
      })
      .eq('student_id', studentId)
      .eq('status', 'late')
      .gte('scanned_at', new Date().toISOString().split('T')[0]); // Today only
    
    if (error) {
      console.error('Failed to cancel late status:', error);
      return { cancelled: false };
    }
    
    return {
      cancelled: true,
      reason: 'Early dismissal privilege + arrived before gates opened'
    };
  }
  
  return { cancelled: false };
}

// ============================================
// Assembly Queue Functions
// ============================================

/**
 * Get student's assembly queue priority
 */
export async function getAssemblyQueuePriority(
  studentId: number
): Promise<AssemblyQueuePriority> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .rpc('get_assembly_queue_priority', {
      p_student_id: studentId
    });
  
  if (error || !data || data.length === 0) {
    return {
      hasPriority: false,
      queuePosition: null,
      healthCardId: null
    };
  }
  
  const result = data[0];
  return {
    hasPriority: result.has_priority,
    queuePosition: result.queue_position,
    healthCardId: result.health_card_id
  };
}

// ============================================
// Exit Duration Functions
// ============================================

/**
 * Get exit duration with health card overrides applied
 * 
 * Priority: health_card_override > requested_duration > default_duration
 * Security floor: Cannot go below this value
 */
export async function getExitDurationWithHealthCard(
  studentId: number,
  destinationId: string,
  requestedDuration?: number
): Promise<number> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .rpc('get_exit_duration_with_health_card', {
      p_student_id: studentId,
      p_destination_id: destinationId,
      p_requested_duration: requestedDuration || null
    });
  
  if (error || data === null) {
    console.error('Failed to get exit duration:', error);
    return requestedDuration || 5; // Fallback to requested or 5 min
  }
  
  return data;
}

/**
 * Check if requested duration meets health card security floor
 */
export async function validateExitDuration(
  studentId: number,
  requestedDuration: number
): Promise<{ valid: boolean; minimumDuration?: number; reason?: string }> {
  const supabase = await createClient();
  
  const { data: healthCard } = await supabase
    .from('health_cards')
    .select('exit_duration_security_floor, default_exit_duration_override')
    .eq('student_id', studentId)
    .eq('is_active', true)
    .single();
  
  if (!healthCard) {
    return { valid: true };
  }
  
  const securityFloor = healthCard.exit_duration_security_floor;
  const defaultOverride = healthCard.default_exit_duration_override;
  
  // Check security floor
  if (securityFloor && requestedDuration < securityFloor) {
    return {
      valid: false,
      minimumDuration: securityFloor,
      reason: `Duration cannot be less than ${securityFloor} minutes (security limit)`
    };
  }
  
  // Check default override
  if (defaultOverride && requestedDuration < defaultOverride) {
    return {
      valid: false,
      minimumDuration: defaultOverride,
      reason: `Duration cannot be less than ${defaultOverride} minutes (health card requirement)`
    };
  }
  
  return { valid: true };
}

// ============================================
// Last Period Bathroom Functions
// ============================================

/**
 * Check if student can access bathroom during last period
 */
export async function checkLastPeriodBathroomAccess(
  studentId: string,
  currentPeriodNumber: number,
  schoolId: string
): Promise<boolean> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .rpc('check_last_period_bathroom_access', {
      p_student_id: studentId,
      p_current_period_number: currentPeriodNumber,
      p_school_id: schoolId
    });
  
  if (error || data === null) {
    return false;
  }
  
  return data;
}

// ============================================
// Health Card CRUD Functions
// ============================================

/**
 * Get student's active health card with privileges
 */
export async function getStudentHealthCard(studentId: number) {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('health_cards')
    .select('*')
    .eq('student_id', studentId)
    .eq('is_active', true)
    .single();
  
  if (error) {
    return null;
  }
  
  return data;
}

/**
 * Update health card privileges
 */
export async function updateHealthCardPrivileges(
  healthCardId: string,
  privileges: Partial<HealthCardPrivileges>
) {
  const supabase = await createClient();
  
  const updateData: any = {};
  
  if (privileges.earlyDismissalEnabled !== undefined) {
    updateData.early_dismissal_enabled = privileges.earlyDismissalEnabled;
  }
  if (privileges.earlyDismissalMinutesBefore !== undefined) {
    updateData.early_dismissal_minutes_before = privileges.earlyDismissalMinutesBefore;
  }
  if (privileges.assemblyQueuePriority !== undefined) {
    updateData.assembly_queue_priority = privileges.assemblyQueuePriority;
  }
  if (privileges.assemblyQueuePosition !== undefined) {
    updateData.assembly_queue_position = privileges.assemblyQueuePosition;
  }
  if (privileges.lastPeriodBathroomEnabled !== undefined) {
    updateData.last_period_bathroom_enabled = privileges.lastPeriodBathroomEnabled;
  }
  if (privileges.defaultExitDurationOverride !== undefined) {
    updateData.default_exit_duration_override = privileges.defaultExitDurationOverride;
  }
  if (privileges.exitDurationSecurityFloor !== undefined) {
    updateData.exit_duration_security_floor = privileges.exitDurationSecurityFloor;
  }
  
  const { data, error } = await supabase
    .from('health_cards')
    .update(updateData)
    .eq('id', healthCardId)
    .select()
    .single();
  
  if (error) {
    throw new Error(`Failed to update health card privileges: ${error.message}`);
  }
  
  return data;
}

// ============================================
// Utility Functions
// ============================================

/**
 * Get all privileges for a student (convenience function)
 */
export async function getStudentPrivileges(studentId: number): Promise<HealthCardPrivileges | null> {
  const healthCard = await getStudentHealthCard(studentId);
  
  if (!healthCard) {
    return null;
  }
  
  return {
    earlyDismissalEnabled: healthCard.early_dismissal_enabled || false,
    earlyDismissalMinutesBefore: healthCard.early_dismissal_minutes_before || 0,
    assemblyQueuePriority: healthCard.assembly_queue_priority || false,
    assemblyQueuePosition: healthCard.assembly_queue_position || 'second_row',
    lastPeriodBathroomEnabled: healthCard.last_period_bathroom_enabled || false,
    defaultExitDurationOverride: healthCard.default_exit_duration_override,
    exitDurationSecurityFloor: healthCard.exit_duration_security_floor
  };
}
