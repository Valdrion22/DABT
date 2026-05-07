/**
 * Exit Duration Calculator
 * Calculates allowed exit duration based on destination, health cards, and policies
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { 
  getExitDurationWithHealthCard, 
  validateExitDuration,
  checkLastPeriodBathroomAccess 
} from '@/lib/health-cards/privilege-system';

export interface DurationCalculationInput {
  studentId: string;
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
  card_type?: 'permanent' | 'temporary' | 'annual' | null;
  duration_type?: 'temporary' | 'permanent' | 'yearly' | null;
  min_exit_duration_minutes: number | null;
  max_exits_per_day: number | null;
  requires_scan_return: boolean;
  allow_assembly_entry: boolean;
  allow_recess_entry: boolean;
  extra_time_minutes: number;
  allow_multiple_exits_without_misuse_flag?: boolean | null;
  allow_bathroom_any_time?: boolean | null;
  allow_two_extra_bathroom_exits?: boolean | null;
  allow_early_building_entry?: boolean | null;
  allow_leave_5_min_before_recess?: boolean | null;
  allow_leave_5_min_before_school_end?: boolean | null;
  // New privilege fields
  early_dismissal_enabled: boolean | null;
  early_dismissal_minutes_before: number | null;
  assembly_queue_priority: boolean | null;
  assembly_queue_position: string | null;
  last_period_bathroom_enabled: boolean | null;
  default_exit_duration_override: number | null;
  exit_duration_security_floor: number | null;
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

async function getActiveHealthCard(supabase: any, studentId: string): Promise<HealthCard | null> {
  const { data, error } = await supabase
    .from('health_cards')
    .select(`
      id,
      condition_type,
      card_type,
      duration_type,
      min_exit_duration_minutes,
      max_exits_per_day,
      requires_scan_return,
      allow_assembly_entry,
      allow_recess_entry,
      extra_time_minutes,
      allow_multiple_exits_without_misuse_flag,
      allow_bathroom_any_time,
      allow_two_extra_bathroom_exits,
      allow_early_building_entry,
      allow_leave_5_min_before_recess,
      allow_leave_5_min_before_school_end,
      early_dismissal_enabled,
      early_dismissal_minutes_before,
      assembly_queue_priority,
      assembly_queue_position,
      last_period_bathroom_enabled,
      default_exit_duration_override,
      exit_duration_security_floor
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

async function getCurrentPeriodInfo(supabase: any, schoolId: string): Promise<CurrentPeriod & { period_number?: number } | null> {
  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 8); // HH:MM:SS
  const dayOfWeek = now.getDay();

  const { data, error } = await supabase
    .from('day_templates') /* TODO: Review if periods table is needed */
    .select('period_type, period_name, period_number')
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
  studentId: string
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
      const isTemporary =
        healthCard.card_type === 'temporary' ||
        healthCard.duration_type === 'temporary';
      const allowsBathroomAnyTime = !!healthCard.allow_bathroom_any_time;
      const allowsTwoExtraBathroomExits = !!healthCard.allow_two_extra_bathroom_exits;
      const ignoreMisuseLimit = !!healthCard.allow_multiple_exits_without_misuse_flag;
      const allowAssembly =
        !!healthCard.allow_early_building_entry || !!healthCard.allow_assembly_entry;
      const allowRecessLeave =
        !!healthCard.allow_leave_5_min_before_recess || !!healthCard.allow_recess_entry;

      // NEW: Apply default_exit_duration_override (raises minimum, cannot be reduced)
      if (healthCard.default_exit_duration_override && Number(healthCard.default_exit_duration_override) > allowedMinutes) {
        allowedMinutes = Number(healthCard.default_exit_duration_override);
        minimumMinutes = Number(healthCard.default_exit_duration_override);
        canTeacherReduce = false;
        
        source = isTemporary
          ? 'health_card_temporary' 
          : 'health_card_permanent';

        warnings.push(
          `Health card raises default duration to ${minimumMinutes} minutes (cannot be reduced)`
        );
      }

      // NEW: Apply exit_duration_security_floor (absolute minimum)
      if (healthCard.exit_duration_security_floor && Number(healthCard.exit_duration_security_floor) > minimumMinutes) {
        allowedMinutes = Number(healthCard.exit_duration_security_floor);
        minimumMinutes = Number(healthCard.exit_duration_security_floor);
        canTeacherReduce = false;

        warnings.push(
          `Security floor: minimum ${minimumMinutes} minutes required`
        );
      }

      // LEGACY: Apply old min_exit_duration_minutes (for backward compatibility)
      if (healthCard.min_exit_duration_minutes && healthCard.min_exit_duration_minutes > allowedMinutes) {
        allowedMinutes = healthCard.min_exit_duration_minutes;
        minimumMinutes = healthCard.min_exit_duration_minutes;
        canTeacherReduce = false;
        
        source = isTemporary
          ? 'health_card_temporary' 
          : 'health_card_permanent';

        warnings.push(
          `Health card requires minimum ${minimumMinutes} minutes for this destination`
        );
      }

      // Override scan requirement if health card specifies
      requiresScanReturn = healthCard.requires_scan_return;

      // Practical key: two extra bathroom exits
      const effectiveMaxExits = healthCard.max_exits_per_day
        ? healthCard.max_exits_per_day + (allowsTwoExtraBathroomExits ? 2 : 0)
        : healthCard.max_exits_per_day;

      // Check max exits per day (unless misuse limit is intentionally bypassed)
      if (!ignoreMisuseLimit && effectiveMaxExits && effectiveMaxExits > 0) {
        const todayCount = await getStudentExitCountForToday(supabase, schoolId, studentId);
        
        if (todayCount >= effectiveMaxExits) {
          throw new Error(
            `Student has reached daily exit limit (${effectiveMaxExits})`
          );
        }

        if (todayCount >= effectiveMaxExits - 1) {
          warnings.push(
            `This is the student's last allowed exit today (${todayCount + 1}/${effectiveMaxExits})`
          );
        }
      }

      // Check period restrictions
      const currentPeriod = await getCurrentPeriodInfo(supabase, schoolId);
      
      if (currentPeriod) {
        const periodType = currentPeriod.period_type;
        const periodNumber = currentPeriod.period_number;

        if (periodType === 'assembly' && !allowAssembly) {
          throw new Error(
            'Student cannot exit during assembly per health card policy'
          );
        }

        if ((periodType === 'break' || periodType === 'recess') && !allowRecessLeave) {
          throw new Error(
            'Student cannot exit during recess per health card policy'
          );
        }

        // Practical key: allow bathroom any time
        const isBathroomDestination = destinationId.toLowerCase().includes('bathroom') || destinationId.toLowerCase().includes('restroom');
        if (isBathroomDestination && allowsBathroomAnyTime) {
          warnings.push('Bathroom access at any time granted via health card');
        }

        // NEW: Check last period bathroom access
        if (periodNumber && destinationId.toLowerCase().includes('bathroom') && !allowsBathroomAnyTime) {
          const hasLastPeriodAccess = await checkLastPeriodBathroomAccess(
            studentId,
            periodNumber,
            schoolId
          );

          if (!hasLastPeriodAccess) {
            // Get last period number
            const { data: lastPeriod } = await supabase
              .from('day_templates') /* TODO: Review if periods table is needed */
              .select('period_number')
              .eq('school_id', schoolId)
              .eq('period_type', 'class')
              .eq('is_active', true)
              .order('period_number', { ascending: false })
              .limit(1)
              .single();

            if (lastPeriod && periodNumber === lastPeriod.period_number) {
              throw new Error(
                'Student cannot access bathroom during last period (no health card privilege)'
              );
            }
          } else {
            warnings.push(
              'Last period bathroom access granted via health card'
            );
          }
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
