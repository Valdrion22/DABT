import { createClient } from '@/lib/supabase/client';
import { HealthCard } from './types';

/**
 * Fetch health cards for a student directly from Supabase. RLS enforces access.
 */
export async function getStudentHealthCards(studentId: number): Promise<HealthCard[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('health_cards')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Failed to fetch health cards:', error);
      return [];
    }
    return (data || []) as unknown as HealthCard[];
  } catch (error) {

    console.error('Error fetching health cards:', error);
    return [];
  }
}

/**
 * Get active health card for a student (first active card)
 */
export async function getActiveHealthCard(studentId: number): Promise<HealthCard | null> {
  const cards = await getStudentHealthCards(studentId);
  const activeCards = cards.filter(card => card.is_active);
  return activeCards.length > 0 ? activeCards[0] : null;
}

/**
 * Apply health card rules to exit duration
 * Returns adjusted duration and whether it can be reduced by teacher
 */
export function applyHealthCardRules(
  baseDuration: number,
  healthCard: HealthCard | null
): {
  duration: number;
  minDuration: number;
  canReduce: boolean;
  extraTime: number;
  healthCardApplied: boolean;
  requiresScanReturn: boolean;
} {
  if (!healthCard) {
    return {
      duration: baseDuration,
      minDuration: 5,
      canReduce: true,
      extraTime: 0,
      healthCardApplied: false,
      requiresScanReturn: true,
    };
  }

  const extraTime = healthCard.extra_time_minutes || 0;
  const minDuration = healthCard.min_exit_duration_minutes || 5;
  const adjustedDuration = Math.max(baseDuration + extraTime, minDuration);

  return {
    duration: adjustedDuration,
    minDuration,
    canReduce: false, // Teacher cannot reduce below health card minimum
    extraTime,
    healthCardApplied: true,
    requiresScanReturn: healthCard.requires_scan_return,
  };
}
