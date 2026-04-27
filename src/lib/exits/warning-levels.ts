/**
 * Exit Warning Level Utilities
 * Shared between client and server components
 */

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
