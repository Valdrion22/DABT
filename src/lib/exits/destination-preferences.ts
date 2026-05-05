/**
 * Destination Preference Caching
 * Tracks teacher's most-used destinations for smart sorting
 */

'use server';

import { createClient } from '@/lib/supabase/server';

export interface DestinationUsage {
  destinationId: string;
  count: number;
  lastUsed: Date;
}

/**
 * Get teacher's destination preferences (most-used first)
 */
export async function getTeacherDestinationPreferences(
  teacherId: string,
  schoolId: string
): Promise<DestinationUsage[]> {
  try {
    const supabase = await createClient();

    // Get exits from last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data, error } = await supabase
      .from('exit_requests')
      .select('destination_id, requested_at')
      .eq('school_id', schoolId)
      .eq('requested_by', teacherId)
      .gte('requested_at', thirtyDaysAgo.toISOString())
      .not('destination_id', 'is', null);

    if (error) {
      console.error('Error fetching destination preferences:', error);
      return [];
    }

    if (!data || data.length === 0) {
      return [];
    }

    // Count usage per destination
    const usageMap = new Map<string, { count: number; lastUsed: Date }>();

    for (const exit of data) {
      const destId = exit.destination_id;
      if (!destId || !exit.requested_at) continue;
      
      const requestedAt = new Date(exit.requested_at);

      if (usageMap.has(destId)) {
        const existing = usageMap.get(destId)!;
        existing.count++;
        if (requestedAt > existing.lastUsed) {
          existing.lastUsed = requestedAt;
        }
      } else {
        usageMap.set(destId, {
          count: 1,
          lastUsed: requestedAt
        });
      }
    }

    // Convert to array and sort by count (descending), then by lastUsed
    const preferences: DestinationUsage[] = Array.from(usageMap.entries())
      .map(([destinationId, { count, lastUsed }]) => ({
        destinationId,
        count,
        lastUsed
      }))
      .sort((a, b) => {
        // Sort by count first
        if (b.count !== a.count) {
          return b.count - a.count;
        }
        // Then by most recent
        return b.lastUsed.getTime() - a.lastUsed.getTime();
      });

    return preferences;
  } catch (error) {

    console.error('Unexpected error in getTeacherDestinationPreferences:', error);
    return [];
  }
}

/**
 * Sort destinations by teacher preference
 */
export function sortDestinationsByPreference<T extends { id: string }>(
  destinations: T[],
  preferences: DestinationUsage[]
): T[] {
  if (preferences.length === 0) {
    return destinations;
  }

  // Create preference map for O(1) lookup
  const preferenceMap = new Map(
    preferences.map((pref, index) => [pref.destinationId, { ...pref, rank: index }])
  );

  // Sort destinations
  return [...destinations].sort((a, b) => {
    const aPref = preferenceMap.get(a.id);
    const bPref = preferenceMap.get(b.id);

    // Both have preferences - sort by rank
    if (aPref && bPref) {
      return aPref.rank - bPref.rank;
    }

    // Only a has preference - a comes first
    if (aPref) return -1;

    // Only b has preference - b comes first
    if (bPref) return 1;

    // Neither has preference - maintain original order
    return 0;
  });
}
