/**
 * Behavior Summary Service
 * Provides behavior summary calculations
 */

export interface BehaviorSummary {
  total_stars: number;
  total_faults: number;
  stars: Array<{
    id: string;
    incident_type: string;
    incident_time: string;
    severity_level: string;
  }>;
  faults: Array<{
    id: string;
    incident_type: string;
    incident_time: string;
    severity_level: string;
  }>;
}

/**
 * Synchronous version for use in components that already have the data
 * This is a helper that processes already-fetched incidents
 */
export function calculateBehaviorSummary(
  incidents: Array<{
    id: string;
    incident_type: string;
    incident_time: string;
    severity_level: string;
  }>
): BehaviorSummary {
  const stars = incidents.filter(i => 
    i.incident_type.includes('Achievement') || 
    i.incident_type.includes('Excellence') ||
    i.incident_type.includes('Improvement')
  );

  const faults = incidents.filter(i => 
    !i.incident_type.includes('Achievement') && 
    !i.incident_type.includes('Excellence') &&
    !i.incident_type.includes('Improvement')
  );

  return {
    total_stars: stars.length,
    total_faults: faults.length,
    stars,
    faults,
  };
}
