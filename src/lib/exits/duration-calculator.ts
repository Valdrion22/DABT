/**
 * Exit Duration Calculator
 * Calculates allowed exit duration based on destination, health cards, and policies
 */

'use server';

import { createClient } from '@/lib/supabase/server';

export interface DurationCalculationInput {
  studentId: number;
  schoolId: string;
  destinationId: string;
  teacherId?: string;
  currentTime?: Date;
}

export interface DurationCalculationResult {
  allowedMinutes: number;
  minimumMinutes: number;
  reason: string;
  source: 'default' | 'health_card_permanent' | 'health_card_temporary' | 'exit_card';
  canTeacherReduce: boolean;
  healthCardApplied: boolean;
  exitCardApplied: boolean;
  warnings: string[];
  requiresScanReturn: boolean;
}

interface HealthCard {
  id: string;
  condition_type: string;
  min_exit_duration_minutes: number | null;
  max_exits_per_day: number | null;
  requires_scan_return: boolean;
  allow_assembly_entry: boolean;
  allow_recess_entry: boolean;
  extra_time_minutes: number;
}

interface CurrentPeriod {
  period_type: string | null;
  period_name: string | null;
}

// Default durations by destination type
const DEFAULT_DURATIONS: Record<string, number> = {
  restroom: 5,
  bathroom: 5,
  clinic: 15,
  office: 15,
  library: 20,
  cafeteria: 15,
  other: 10,
};

async function getActiveHealthCard(supabase: any, studentId: number): Promise<HealthCard | null> {
  const { data, error } = await supabase
    .from('health_cards')
    .select(`
      id,
      condition_type,
      min_exit_duration_minutes,
      max_exits_per_day,
      requires_scan_return,
      allow_assembly_entry,
      allow_recess_entry,
      extra_time_minutes
    `)
    .eq('student_id', studentId)
    .eq('is_active', true)
    .maybeSingle();

  if (error) {
    console.error('Error fetching health card:', error);
    return null;
  }

  return data;
}

async function getCurrentPeriodInfo(supabase: any, schoolId: string): Promise<CurrentPeriod | null> {
  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 8); // HH:MM:SS
  const dayOfWeek = now.getDay();

  const { data, error } = await supabase
    .from('schedule_templates')
    .select('period_type, period_name')
    .eq('school_id', schoolId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true)
    .lte('start_time', currentTime)
    .gte('end_time', currentTime)
    .maybeSingle();

  if (error) {
    console.error('Error fetching current period:', error);
    return null;
  }

  return data;
}

async function getStudentExitCountForToday(
  supabase: any,
  schoolId: string,
  studentId: number
): Promise<number> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  const { count, error } = await supabase
    .from('exit_requests')
    .select('*', { count: 'exact', head: true })
    .eq('school_id', schoolId)
    .eq('student_id', studentId)
    .gte('requested_at', startOfDay.toISOString())
    .lt('requested_at', endOfDay.toISOString())
    .neq('status', 'cancelled');

  if (error) {
    console.error('Error counting exits:', error);
    return 0;
  }

  return count || 0;
}

function getDefaultDuration(destinationId: string): number {
  // Try exact match first
  if (DEFAULT_DURATIONS[destinationId]) {
    return DEFAULT_DURATIONS[destinationId];
  }

  // Try partial match (e.g., "restroom_boys" matches "restroom")
  for (const [key, duration] of Object.entries(DEFAULT_DURATIONS)) {
    if (destinationId.toLowerCase().includes(key)) {
      return duration;
    }
  }

  // Default fallback
  return 15;
}

/**
 * Calculate allowed exit duration with health card rules
 */
export async function calculateExitAllowedDuration(
  input: DurationCalculationInput
): Promise<DurationCalculationResult> {
  const { studentId, schoolId, destinationId } = input;
  const supabase = await createClient();

  // Get default duration for destination
  let allowedMinutes = getDefaultDuration(destinationId);
  let minimumMinutes = allowedMinutes;
  let source: DurationCalculationResult['source'] = 'default';
  let canTeacherReduce = true;
  let healthCardApplied = false;
  let requiresScanReturn = true;
  const warnings: string[] = [];

  try {
    // Check for active health card
    const healthCard = await getActiveHealthCard(supabase, studentId);

    if (healthCard) {
      healthCardApplied = true;

      // Apply minimum duration from health card
      if (healthCard.min_exit_duration_minutes && healthCard.min_exit_duration_minutes > allowedMinutes) {
        allowedMinutes = healthCard.min_exit_duration_minutes;
        minimumMinutes = healthCard.min_exit_duration_minutes;
        canTeacherReduce = false;
        
        source = healthCard.condition_type === 'temporary' 
          ? 'health_card_temporary' 
          : 'health_card_permanent';

        warnings.push(
          `Health card requires minimum ${minimumMinutes} minutes for this destination`
        );
      }

      // Override scan requirement if health card specifies
      requiresScanReturn = healthCard.requires_scan_return;

      // Check max exits per day
      if (healthCard.max_exits_per_day && healthCard.max_exits_per_day > 0) {
        const todayCount = await getStudentExitCountForToday(supabase, schoolId, studentId);
        
        if (todayCount >= healthCard.max_exits_per_day) {
          throw new Error(
            `Student has reached daily exit limit (${healthCard.max_exits_per_day})`
          );
        }

        if (todayCount >= healthCard.max_exits_per_day - 1) {
          warnings.push(
            `This is the student's last allowed exit today (${todayCount + 1}/${healthCard.max_exits_per_day})`
          );
        }
      }

      // Check period restrictions
      const currentPeriod = await getCurrentPeriodInfo(supabase, schoolId);
      
      if (currentPeriod) {
        const periodType = currentPeriod.period_type;

        if (periodType === 'assembly' && !healthCard.allow_assembly_entry) {
          throw new Error(
            'Student cannot exit during assembly per health card policy'
          );
        }

        if ((periodType === 'break' || periodType === 'recess') && !healthCard.allow_recess_entry) {
          throw new Error(
            'Student cannot exit during recess per health card policy'
          );
        }
      }
    }

    return {
      allowedMinutes,
      minimumMinutes,
      reason: `${source} - ${destinationId}`,
      source,
      canTeacherReduce,
      healthCardApplied,
      exitCardApplied: false,
      warnings,
      requiresScanReturn
    };
  } catch (error) {
    // Re-throw validation errors
    if (error instanceof Error) {
      throw error;
    }

    // Log unexpected errors but return default
    console.error('Unexpected error in calculateExitAllowedDuration:', error);
    
    return {
      allowedMinutes,
      minimumMinutes,
      reason: `default - ${destinationId}`,
      source: 'default',
      canTeacherReduce: true,
      healthCardApplied: false,
      exitCardApplied: false,
      warnings: [],
      requiresScanReturn: true
    };
  }
}
