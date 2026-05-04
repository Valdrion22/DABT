/**
 * Health Card Permission Templates
 * 
 * Predefined templates with permission configurations
 */

import type { 
  HealthCardTemplate, 
  HealthCardPermissionConfig,
  BathroomPermission,
  EarlyDismissalPermission,
  EarlyEntryPermission,
  QueuePermission,
  DailyExitLimitPermission
} from './permission-types';

// ============================================
// Helper Functions
// ============================================

function createBathroomPermission(config: Partial<BathroomPermission>): HealthCardPermissionConfig {
  return {
    permission_key: 'bathroom_permission',
    config: {
      allowed_destinations: config.allowed_destinations || ['bathroom', 'restroom', 'clinic'],
      minimum_exit_minutes: config.minimum_exit_minutes || 7,
      default_exit_minutes: config.default_exit_minutes || 7,
      maximum_exit_minutes: config.maximum_exit_minutes,
      teacher_can_extend: config.teacher_can_extend ?? true,
      teacher_can_reduce_below_minimum: false,
      warning_delay_minutes: config.warning_delay_minutes || 7,
      requires_scan_return: config.requires_scan_return ?? false,
    } as BathroomPermission,
    is_active: true,
  };
}

function createEarlyDismissalPermission(config: Partial<EarlyDismissalPermission>): HealthCardPermissionConfig {
  return {
    permission_key: 'early_dismissal',
    config: {
      enabled: true,
      minutes_before: config.minutes_before || 5,
      applies_to_last_period: config.applies_to_last_period ?? true,
      requires_teacher_confirmation: config.requires_teacher_confirmation ?? false,
      allowed_days: config.allowed_days,
    } as EarlyDismissalPermission,
    is_active: true,
  };
}

function createEarlyEntryPermission(config: Partial<EarlyEntryPermission>): HealthCardPermissionConfig {
  return {
    permission_key: 'early_entry',
    config: {
      enabled: true,
      minutes_before_gate_open: config.minutes_before_gate_open || 5,
      entry_point: config.entry_point,
      requires_staff_confirmation: config.requires_staff_confirmation ?? false,
    } as EarlyEntryPermission,
    is_active: true,
  };
}

function createQueuePermission(config: Partial<QueuePermission>): HealthCardPermissionConfig {
  return {
    permission_key: 'queue_sitting',
    config: {
      sit_in_queue: config.sit_in_queue ?? false,
      second_row_queue: config.second_row_queue ?? true,
      exempt_from_queue_lateness: config.exempt_from_queue_lateness ?? false,
      queue_position: config.queue_position || 'second_row',
      cancels_first_period_late_if_queue_present: config.cancels_first_period_late_if_queue_present ?? true,
    } as QueuePermission,
    is_active: true,
  };
}

function createDailyExitLimitPermission(config: Partial<DailyExitLimitPermission>): HealthCardPermissionConfig {
  return {
    permission_key: 'daily_exit_limit',
    config: {
      max_daily_exits: config.max_daily_exits,
      max_daily_bathroom_exits: config.max_daily_bathroom_exits,
      mandatory_exit_limit: config.mandatory_exit_limit,
      warning_when_limit_exceeded: config.warning_when_limit_exceeded ?? true,
      does_not_block_if_health_required: config.does_not_block_if_health_required ?? true,
    } as DailyExitLimitPermission,
    is_active: true,
  };
}

// ============================================
// Templates
// ============================================

export const HEALTH_PERMISSION_TEMPLATES: HealthCardTemplate[] = [
  // Diabetes - Permanent, unlimited bathroom, no scan
  {
    key: 'diabetes',
    name_ar: 'سكر',
    name_en: 'Diabetes',
    description_ar: 'تصريح دائم للطلاب المصابين بالسكري - خروج متكرر بدون قيود',
    description_en: 'Permanent permission for students with diabetes - frequent unrestricted exits',
    card_type: 'permanent',
    default_permissions: [
      createBathroomPermission({
        minimum_exit_minutes: 7,
        default_exit_minutes: 7,
        requires_scan_return: false,
      }),
      createEarlyDismissalPermission({
        minutes_before: 5,
      }),
      createEarlyEntryPermission({
        minutes_before_gate_open: 5,
      }),
      createQueuePermission({
        second_row_queue: true,
        cancels_first_period_late_if_queue_present: true,
      }),
      // No daily limit - unlimited exits
    ],
    icon: '💉',
    color: '#3B82F6',
  },

  // Bathroom Permission - Temporary, increased duration
  {
    key: 'bathroom_permission',
    name_ar: 'تصريح دورة المياه',
    name_en: 'Bathroom Permission',
    description_ar: 'تصريح مؤقت لدورة المياه مع زيادة المدة المسموحة',
    description_en: 'Temporary bathroom permission with increased duration',
    card_type: 'temporary',
    default_permissions: [
      createBathroomPermission({
        minimum_exit_minutes: 7,
        default_exit_minutes: 7,
        requires_scan_return: true,
      }),
      createDailyExitLimitPermission({
        max_daily_bathroom_exits: 5,
        warning_when_limit_exceeded: true,
      }),
    ],
    icon: '🚻',
    color: '#8B5CF6',
  },

  // Stomach Issues - Temporary, frequent bathroom
  {
    key: 'stomach_issues',
    name_ar: 'حالة مؤقتة بالمعدة',
    name_en: 'Temporary Stomach Issue',
    description_ar: 'تصريح مؤقت لمشاكل المعدة - خروج متكرر',
    description_en: 'Temporary permission for stomach issues - frequent exits',
    card_type: 'temporary',
    default_permissions: [
      createBathroomPermission({
        minimum_exit_minutes: 10,
        default_exit_minutes: 10,
        requires_scan_return: false,
      }),
      createDailyExitLimitPermission({
        max_daily_bathroom_exits: 8,
        warning_when_limit_exceeded: true,
        does_not_block_if_health_required: true,
      }),
    ],
    icon: '🤢',
    color: '#F59E0B',
  },

  // Nausea - Temporary, early dismissal
  {
    key: 'nausea',
    name_ar: 'غثيان',
    name_en: 'Nausea',
    description_ar: 'تصريح مؤقت للغثيان - خروج مبكر مسموح',
    description_en: 'Temporary permission for nausea - early dismissal allowed',
    card_type: 'temporary',
    default_permissions: [
      createBathroomPermission({
        minimum_exit_minutes: 8,
        default_exit_minutes: 8,
        requires_scan_return: false,
      }),
      createEarlyDismissalPermission({
        minutes_before: 10,
      }),
      createDailyExitLimitPermission({
        max_daily_bathroom_exits: 6,
      }),
    ],
    icon: '🤮',
    color: '#EF4444',
  },

  // Diarrhea - Temporary, unlimited bathroom
  {
    key: 'diarrhea',
    name_ar: 'إسهال',
    name_en: 'Diarrhea',
    description_ar: 'تصريح مؤقت للإسهال - خروج متكرر بدون قيود',
    description_en: 'Temporary permission for diarrhea - frequent unrestricted exits',
    card_type: 'temporary',
    default_permissions: [
      createBathroomPermission({
        minimum_exit_minutes: 10,
        default_exit_minutes: 10,
        requires_scan_return: false,
      }),
      createDailyExitLimitPermission({
        max_daily_bathroom_exits: 10,
        does_not_block_if_health_required: true,
      }),
    ],
    icon: '🚽',
    color: '#F97316',
  },

  // Early Dismissal - Temporary
  {
    key: 'early_dismissal',
    name_ar: 'خروج مبكر',
    name_en: 'Early Dismissal',
    description_ar: 'تصريح مؤقت للخروج المبكر',
    description_en: 'Temporary early dismissal permission',
    card_type: 'temporary',
    default_permissions: [
      createEarlyDismissalPermission({
        minutes_before: 5,
        applies_to_last_period: true,
      }),
    ],
    icon: '🚪',
    color: '#10B981',
  },

  // Early Entry - Temporary
  {
    key: 'early_entry',
    name_ar: 'دخول مبكر',
    name_en: 'Early Entry',
    description_ar: 'تصريح مؤقت للدخول المبكر',
    description_en: 'Temporary early entry permission',
    card_type: 'temporary',
    default_permissions: [
      createEarlyEntryPermission({
        minutes_before_gate_open: 5,
      }),
      createQueuePermission({
        cancels_first_period_late_if_queue_present: true,
      }),
    ],
    icon: '🏫',
    color: '#06B6D4',
  },

  // Queue Seating Permission
  {
    key: 'queue_sitting',
    name_ar: 'تصريح الجلوس في الطابور',
    name_en: 'Queue Seating Permission',
    description_ar: 'تصريح للجلوس في الطابور - الصف الثاني',
    description_en: 'Permission to sit in queue - second row',
    card_type: 'temporary',
    default_permissions: [
      createQueuePermission({
        sit_in_queue: true,
        second_row_queue: true,
        queue_position: 'seated',
        cancels_first_period_late_if_queue_present: true,
      }),
    ],
    icon: '🪑',
    color: '#8B5CF6',
  },

  // Second Row Queue
  {
    key: 'second_row_queue',
    name_ar: 'الصف الثاني في الطابور',
    name_en: 'Second Row Queue',
    description_ar: 'تصريح للوقوف في الصف الثاني',
    description_en: 'Permission to stand in second row',
    card_type: 'temporary',
    default_permissions: [
      createQueuePermission({
        sit_in_queue: false,
        second_row_queue: true,
        queue_position: 'second_row',
        cancels_first_period_late_if_queue_present: true,
      }),
    ],
    icon: '👥',
    color: '#6366F1',
  },

  // Asthma - Yearly
  {
    key: 'asthma',
    name_ar: 'ربو',
    name_en: 'Asthma',
    description_ar: 'تصريح سنوي للطلاب المصابين بالربو',
    description_en: 'Yearly permission for students with asthma',
    card_type: 'yearly',
    default_permissions: [
      createBathroomPermission({
        allowed_destinations: ['bathroom', 'clinic', 'nurse'],
        minimum_exit_minutes: 5,
        default_exit_minutes: 5,
        requires_scan_return: true,
      }),
      createEarlyDismissalPermission({
        minutes_before: 5,
      }),
      createEarlyEntryPermission({
        minutes_before_gate_open: 5,
      }),
      createDailyExitLimitPermission({
        max_daily_exits: 5,
      }),
    ],
    icon: '🫁',
    color: '#10B981',
  },

  // Custom Permission
  {
    key: 'custom',
    name_ar: 'تصريح مخصص',
    name_en: 'Custom Permission',
    description_ar: 'تصريح صحي مخصص - يمكن تعديل جميع الإعدادات',
    description_en: 'Custom health permission - all settings adjustable',
    card_type: 'temporary',
    default_permissions: [
      createBathroomPermission({
        minimum_exit_minutes: 5,
        default_exit_minutes: 5,
        requires_scan_return: true,
      }),
    ],
    icon: '📋',
    color: '#6B7280',
  },
];

// ============================================
// Helper Functions
// ============================================

export function getHealthPermissionTemplate(key: string): HealthCardTemplate | undefined {
  return HEALTH_PERMISSION_TEMPLATES.find(t => t.key === key);
}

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
        endOfYear.setFullYear(currentYear + 1);
      }
      return endOfYear.toISOString();
    
    case 'permanent':
      return undefined;
    
    default:
      return undefined;
  }
}
