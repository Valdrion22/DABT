import { HealthCardTemplate } from './types';

// Predefined health card templates
export const HEALTH_CARD_TEMPLATES: HealthCardTemplate[] = [
  {
    id: 'diabetes',
    name_ar: 'سكر',
    name_en: 'Diabetes',
    description_ar: 'تصريح دائم للطلاب المصابين بالسكري',
    description_en: 'Permanent permission for students with diabetes',
    card_type: 'permanent',
    default_permissions: {
      allow_early_dismissal: true,
      allow_assembly_entry: true,
      allow_recess_entry: true,
      extra_time_minutes: 5,
      min_exit_duration_minutes: 7,
      max_exits_per_day: undefined, // unlimited
      requires_scan_return: false, // frequent bathroom trips
    },
    icon: '💉',
    color: '#3B82F6',
  },
  {
    id: 'asthma',
    name_ar: 'ربو',
    name_en: 'Asthma',
    description_ar: 'تصريح للطلاب المصابين بالربو',
    description_en: 'Permission for students with asthma',
    card_type: 'yearly',
    default_permissions: {
      allow_early_dismissal: true,
      allow_assembly_entry: true,
      allow_recess_entry: false,
      extra_time_minutes: 3,
      min_exit_duration_minutes: 5,
      max_exits_per_day: 5,
      requires_scan_return: true,
    },
    icon: '🫁',
    color: '#10B981',
  },
  {
    id: 'stomach_issues',
    name_ar: 'حالة مؤقتة بالمعدة',
    name_en: 'Temporary Stomach Issue',
    description_ar: 'تصريح مؤقت لمشاكل المعدة',
    description_en: 'Temporary permission for stomach issues',
    card_type: 'temporary',
    default_permissions: {
      allow_early_dismissal: false,
      allow_assembly_entry: false,
      allow_recess_entry: false,
      extra_time_minutes: 5,
      min_exit_duration_minutes: 10,
      max_exits_per_day: 8,
      requires_scan_return: false,
    },
    icon: '🤢',
    color: '#F59E0B',
  },
  {
    id: 'nausea',
    name_ar: 'غثيان',
    name_en: 'Nausea',
    description_ar: 'تصريح مؤقت للغثيان',
    description_en: 'Temporary permission for nausea',
    card_type: 'temporary',
    default_permissions: {
      allow_early_dismissal: true,
      allow_assembly_entry: false,
      allow_recess_entry: false,
      extra_time_minutes: 5,
      min_exit_duration_minutes: 8,
      max_exits_per_day: 6,
      requires_scan_return: false,
    },
    icon: '🤮',
    color: '#EF4444',
  },
  {
    id: 'diarrhea',
    name_ar: 'إسهال',
    name_en: 'Diarrhea',
    description_ar: 'تصريح مؤقت للإسهال',
    description_en: 'Temporary permission for diarrhea',
    card_type: 'temporary',
    default_permissions: {
      allow_early_dismissal: false,
      allow_assembly_entry: false,
      allow_recess_entry: false,
      extra_time_minutes: 5,
      min_exit_duration_minutes: 10,
      max_exits_per_day: 10,
      requires_scan_return: false,
    },
    icon: '🚽',
    color: '#F97316',
  },
  {
    id: 'bathroom_permission',
    name_ar: 'تصريح دورة المياه',
    name_en: 'Bathroom Permission',
    description_ar: 'تصريح عام لدورة المياه',
    description_en: 'General bathroom permission',
    card_type: 'temporary',
    default_permissions: {
      allow_early_dismissal: false,
      allow_assembly_entry: false,
      allow_recess_entry: false,
      extra_time_minutes: 3,
      min_exit_duration_minutes: 7,
      max_exits_per_day: 5,
      requires_scan_return: true,
    },
    icon: '🚻',
    color: '#8B5CF6',
  },
  {
    id: 'other',
    name_ar: 'أخرى',
    name_en: 'Other',
    description_ar: 'تصريح صحي مخصص',
    description_en: 'Custom health permission',
    card_type: 'temporary',
    default_permissions: {
      allow_early_dismissal: false,
      allow_assembly_entry: false,
      allow_recess_entry: false,
      extra_time_minutes: 0,
      min_exit_duration_minutes: 5,
      max_exits_per_day: 3,
      requires_scan_return: true,
    },
    icon: '📋',
    color: '#6B7280',
  },
];

// Get template by condition type
export function getHealthCardTemplate(conditionType: string): HealthCardTemplate | undefined {
  return HEALTH_CARD_TEMPLATES.find(t => t.id === conditionType);
}

// Calculate expiry date based on card type
export function calculateExpiryDate(cardType: 'temporary' | 'yearly' | 'permanent'): string | undefined {
  const now = new Date();
  
  switch (cardType) {
    case 'temporary':
      // 7 days
      now.setDate(now.getDate() + 7);
      return now.toISOString();
    
    case 'yearly':
      // End of school year (June 30)
      const currentYear = now.getFullYear();
      const endOfYear = new Date(currentYear, 5, 30); // June 30
      if (now > endOfYear) {
        // Next year
        endOfYear.setFullYear(currentYear + 1);
      }
      return endOfYear.toISOString();
    
    case 'permanent':
      // No expiry
      return undefined;
    
    default:
      return undefined;
  }
}
