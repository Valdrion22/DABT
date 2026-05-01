/**
 * Health Permission Card Translations
 * Arabic and English translations for comprehensive permission system
 */

export const healthPermissionTranslations = {
  ar: {
    // Card Types
    cardTypes: {
      temporary: 'مؤقت',
      yearly: 'سنوي',
      permanent: 'دائم',
    },
    
    // Card Status
    cardStatus: {
      active: 'نشط',
      expired: 'منتهي',
      revoked: 'ملغي',
      pending: 'قيد المراجعة',
    },
    
    // Permission Keys
    permissions: {
      early_dismissal: 'خروج مبكر',
      early_entry: 'دخول مبكر',
      queue_sitting: 'الجلوس في الطابور',
      queue_second_row: 'الصف الثاني في الطابور',
      queue_late_cancellation: 'إلغاء التأخير من الطابور',
      bathroom_permission: 'تصريح دورة المياه',
      increased_exit_duration: 'زيادة مدة الخروج',
      daily_exit_limit: 'حد الخروج اليومي',
      attendance_correction: 'تصحيح الحضور',
      warning_timer_adjustment: 'تعديل مؤقت التحذير',
    },
    
    // Templates
    templates: {
      diabetes: 'سكر',
      bathroom_permission: 'تصريح دورة المياه',
      stomach_issues: 'حالة مؤقتة بالمعدة',
      nausea: 'غثيان',
      diarrhea: 'إسهال',
      early_dismissal: 'خروج مبكر',
      early_entry: 'دخول مبكر',
      queue_sitting: 'تصريح الجلوس في الطابور',
      second_row_queue: 'الصف الثاني في الطابور',
      asthma: 'ربو',
      custom: 'تصريح مخصص',
    },
    
    // Template Descriptions
    templateDescriptions: {
      diabetes: 'تصريح دائم للطلاب المصابين بالسكري - خروج متكرر بدون قيود',
      bathroom_permission: 'تصريح مؤقت لدورة المياه مع زيادة المدة المسموحة',
      stomach_issues: 'تصريح مؤقت لمشاكل المعدة - خروج متكرر',
      nausea: 'تصريح مؤقت للغثيان - خروج مبكر مسموح',
      diarrhea: 'تصريح مؤقت للإسهال - خروج متكرر بدون قيود',
      early_dismissal: 'تصريح مؤقت للخروج المبكر',
      early_entry: 'تصريح مؤقت للدخول المبكر',
      queue_sitting: 'تصريح للجلوس في الطابور - الصف الثاني',
      second_row_queue: 'تصريح للوقوف في الصف الثاني',
      asthma: 'تصريح سنوي للطلاب المصابين بالربو',
      custom: 'تصريح صحي مخصص - يمكن تعديل جميع الإعدادات',
    },
    
    // UI Labels
    ui: {
      healthCard: 'بطاقة تصريح صحي',
      healthCards: 'بطاقات التصاريح الصحية',
      createCard: 'إنشاء بطاقة',
      editCard: 'تعديل البطاقة',
      revokeCard: 'إلغاء البطاقة',
      viewCard: 'عرض البطاقة',
      activeCards: 'البطاقات النشطة',
      expiredCards: 'البطاقات المنتهية',
      cardDetails: 'تفاصيل البطاقة',
      permissionActive: 'تصريح نشط',
      noActiveCards: 'لا توجد بطاقات نشطة',
      selectTemplate: 'اختر قالب',
      selectCardType: 'اختر نوع البطاقة',
      adjustPermissions: 'تعديل التصاريح',
      reviewAndCreate: 'مراجعة وإنشاء',
      internalNotes: 'ملاحظات داخلية',
      teacherVisibleNote: 'ملاحظة للمعلمين',
      validFrom: 'صالح من',
      validUntil: 'صالح حتى',
      issuedBy: 'صادر من',
      issuedAt: 'تاريخ الإصدار',
      expiresAt: 'ينتهي في',
      neverExpires: 'لا ينتهي',
    },
    
    // Permission Settings
    settings: {
      earlyDismissalMinutes: 'دقائق قبل الخروج',
      earlyEntryMinutes: 'دقائق قبل فتح البوابة',
      minimumExitDuration: 'الحد الأدنى لمدة الخروج',
      defaultExitDuration: 'مدة الخروج الافتراضية',
      maximumExitDuration: 'الحد الأقصى لمدة الخروج',
      warningDelayMinutes: 'تأخير التحذير (دقائق)',
      maxDailyExits: 'الحد الأقصى للخروج اليومي',
      maxDailyBathroomExits: 'الحد الأقصى لخروج دورة المياه اليومي',
      requiresScanReturn: 'يتطلب مسح QR للعودة',
      teacherCanExtend: 'المعلم يمكنه التمديد',
      teacherCanReduce: 'المعلم يمكنه التقليل',
      allowedDestinations: 'الوجهات المسموحة',
      queuePosition: 'موضع الطابور',
      sitInQueue: 'الجلوس في الطابور',
      secondRowQueue: 'الصف الثاني',
      cancelLateIfQueuePresent: 'إلغاء التأخير إذا كان حاضر في الطابور',
    },
    
    // Queue Positions
    queuePositions: {
      normal: 'عادي',
      second_row: 'الصف الثاني',
      seated: 'جالس',
      exempt: 'معفى',
    },
    
    // Messages
    messages: {
      cardCreated: 'تم إنشاء البطاقة بنجاح',
      cardUpdated: 'تم تحديث البطاقة بنجاح',
      cardRevoked: 'تم إلغاء البطاقة بنجاح',
      minimumDurationEnforced: 'لا يمكن تقليل مدة الخروج عن الحد المسموح لهذا الطالب',
      healthCardApplied: 'تم تطبيق تصريح صحي',
      lateStatusCancelled: 'تم إلغاء التأخير بسبب تصريح صحي',
      queuePresenceDetected: 'تم اكتشاف حضور في الطابور',
      earlyEntryAllowed: 'دخول مبكر مسموح',
      earlyDismissalAllowed: 'خروج مبكر مسموح',
      lastPeriodBathroomAllowed: 'خروج دورة المياه في الحصة الأخيرة مسموح',
      lastPeriodBathroomDenied: 'خروج دورة المياه في الحصة الأخيرة غير مسموح',
      dailyLimitReached: 'تم الوصول للحد الأقصى اليومي',
      dailyLimitWarning: 'هذا آخر خروج مسموح اليوم',
      noQrScanRequired: 'لا يتطلب مسح QR للعودة',
      durationRaisedByHealthCard: 'تم رفع المدة بسبب تصريح صحي',
      cannotReduceBelowMinimum: 'لا يمكن التقليل عن الحد الأدنى',
      securityFloorEnforced: 'حد الأمان: الحد الأدنى المطلوب',
    },
    
    // Attendance Correction
    attendanceCorrection: {
      title: 'تصحيح الحضور',
      source: 'المصدر',
      originalStatus: 'الحالة الأصلية',
      suggestedStatus: 'الحالة المقترحة',
      correctionAction: 'إجراء التصحيح',
      reason: 'السبب',
      autoApplied: 'تم التطبيق تلقائيًا',
      needsReview: 'يحتاج مراجعة',
      rejected: 'مرفوض',
      reviewedBy: 'تمت المراجعة بواسطة',
      reviewedAt: 'تاريخ المراجعة',
      healthCardCorrection: 'تصحيح بسبب تصريح صحي',
      queuePresenceCorrection: 'تصحيح بسبب حضور في الطابور',
      earlyEntryCorrection: 'تصحيح بسبب دخول مبكر',
      earlyDismissalCorrection: 'تصحيح بسبب خروج مبكر',
    },
    
    // Audit Log
    auditLog: {
      title: 'سجل التدقيق',
      action: 'الإجراء',
      changedBy: 'تم التغيير بواسطة',
      changedAt: 'تاريخ التغيير',
      oldValue: 'القيمة القديمة',
      newValue: 'القيمة الجديدة',
      reason: 'السبب',
      actions: {
        created: 'تم الإنشاء',
        updated: 'تم التحديث',
        revoked: 'تم الإلغاء',
        expired: 'انتهت الصلاحية',
        permission_added: 'تم إضافة تصريح',
        permission_removed: 'تم إزالة تصريح',
      },
    },
    
    // Errors
    errors: {
      cardNotFound: 'البطاقة غير موجودة',
      studentNotFound: 'الطالب غير موجود',
      invalidPermission: 'تصريح غير صالح',
      invalidCardType: 'نوع بطاقة غير صالح',
      invalidDuration: 'مدة غير صالحة',
      dailyLimitExceeded: 'تم تجاوز الحد اليومي',
      lastPeriodBathroomNotAllowed: 'خروج دورة المياه في الحصة الأخيرة غير مسموح',
      unauthorized: 'غير مصرح',
      createFailed: 'فشل إنشاء البطاقة',
      updateFailed: 'فشل تحديث البطاقة',
      revokeFailed: 'فشل إلغاء البطاقة',
    },
    
    // Warnings
    warnings: {
      cardExpiringSoon: 'البطاقة ستنتهي قريبًا',
      cardExpired: 'البطاقة منتهية',
      noPermissionsActive: 'لا توجد تصاريح نشطة',
      multipleCardsActive: 'عدة بطاقات نشطة',
      conflictingPermissions: 'تصاريح متعارضة',
    },
  },
  
  en: {
    // Card Types
    cardTypes: {
      temporary: 'Temporary',
      yearly: 'Yearly',
      permanent: 'Permanent',
    },
    
    // Card Status
    cardStatus: {
      active: 'Active',
      expired: 'Expired',
      revoked: 'Revoked',
      pending: 'Pending Review',
    },
    
    // Permission Keys
    permissions: {
      early_dismissal: 'Early Dismissal',
      early_entry: 'Early Entry',
      queue_sitting: 'Queue Sitting',
      queue_second_row: 'Second Row Queue',
      queue_late_cancellation: 'Queue Late Cancellation',
      bathroom_permission: 'Bathroom Permission',
      increased_exit_duration: 'Increased Exit Duration',
      daily_exit_limit: 'Daily Exit Limit',
      attendance_correction: 'Attendance Correction',
      warning_timer_adjustment: 'Warning Timer Adjustment',
    },
    
    // Templates
    templates: {
      diabetes: 'Diabetes',
      bathroom_permission: 'Bathroom Permission',
      stomach_issues: 'Temporary Stomach Issue',
      nausea: 'Nausea',
      diarrhea: 'Diarrhea',
      early_dismissal: 'Early Dismissal',
      early_entry: 'Early Entry',
      queue_sitting: 'Queue Seating Permission',
      second_row_queue: 'Second Row Queue',
      asthma: 'Asthma',
      custom: 'Custom Permission',
    },
    
    // Template Descriptions
    templateDescriptions: {
      diabetes: 'Permanent permission for students with diabetes - frequent unrestricted exits',
      bathroom_permission: 'Temporary bathroom permission with increased duration',
      stomach_issues: 'Temporary permission for stomach issues - frequent exits',
      nausea: 'Temporary permission for nausea - early dismissal allowed',
      diarrhea: 'Temporary permission for diarrhea - frequent unrestricted exits',
      early_dismissal: 'Temporary early dismissal permission',
      early_entry: 'Temporary early entry permission',
      queue_sitting: 'Permission to sit in queue - second row',
      second_row_queue: 'Permission to stand in second row',
      asthma: 'Yearly permission for students with asthma',
      custom: 'Custom health permission - all settings adjustable',
    },
    
    // UI Labels
    ui: {
      healthCard: 'Health Permission Card',
      healthCards: 'Health Permission Cards',
      createCard: 'Create Card',
      editCard: 'Edit Card',
      revokeCard: 'Revoke Card',
      viewCard: 'View Card',
      activeCards: 'Active Cards',
      expiredCards: 'Expired Cards',
      cardDetails: 'Card Details',
      permissionActive: 'Permission Active',
      noActiveCards: 'No Active Cards',
      selectTemplate: 'Select Template',
      selectCardType: 'Select Card Type',
      adjustPermissions: 'Adjust Permissions',
      reviewAndCreate: 'Review and Create',
      internalNotes: 'Internal Notes',
      teacherVisibleNote: 'Teacher Visible Note',
      validFrom: 'Valid From',
      validUntil: 'Valid Until',
      issuedBy: 'Issued By',
      issuedAt: 'Issued At',
      expiresAt: 'Expires At',
      neverExpires: 'Never Expires',
    },
    
    // Permission Settings
    settings: {
      earlyDismissalMinutes: 'Minutes Before Dismissal',
      earlyEntryMinutes: 'Minutes Before Gate Opens',
      minimumExitDuration: 'Minimum Exit Duration',
      defaultExitDuration: 'Default Exit Duration',
      maximumExitDuration: 'Maximum Exit Duration',
      warningDelayMinutes: 'Warning Delay (minutes)',
      maxDailyExits: 'Max Daily Exits',
      maxDailyBathroomExits: 'Max Daily Bathroom Exits',
      requiresScanReturn: 'Requires QR Scan Return',
      teacherCanExtend: 'Teacher Can Extend',
      teacherCanReduce: 'Teacher Can Reduce',
      allowedDestinations: 'Allowed Destinations',
      queuePosition: 'Queue Position',
      sitInQueue: 'Sit in Queue',
      secondRowQueue: 'Second Row',
      cancelLateIfQueuePresent: 'Cancel Late if Present in Queue',
    },
    
    // Queue Positions
    queuePositions: {
      normal: 'Normal',
      second_row: 'Second Row',
      seated: 'Seated',
      exempt: 'Exempt',
    },
    
    // Messages
    messages: {
      cardCreated: 'Card created successfully',
      cardUpdated: 'Card updated successfully',
      cardRevoked: 'Card revoked successfully',
      minimumDurationEnforced: 'This student\'s permitted minimum exit duration cannot be reduced',
      healthCardApplied: 'Health card applied',
      lateStatusCancelled: 'Late status cancelled due to health permission',
      queuePresenceDetected: 'Queue presence detected',
      earlyEntryAllowed: 'Early entry allowed',
      earlyDismissalAllowed: 'Early dismissal allowed',
      lastPeriodBathroomAllowed: 'Last period bathroom access allowed',
      lastPeriodBathroomDenied: 'Last period bathroom access denied',
      dailyLimitReached: 'Daily limit reached',
      dailyLimitWarning: 'This is the last allowed exit today',
      noQrScanRequired: 'No QR scan required for return',
      durationRaisedByHealthCard: 'Duration raised by health card',
      cannotReduceBelowMinimum: 'Cannot reduce below minimum',
      securityFloorEnforced: 'Security floor: minimum required',
    },
    
    // Attendance Correction
    attendanceCorrection: {
      title: 'Attendance Correction',
      source: 'Source',
      originalStatus: 'Original Status',
      suggestedStatus: 'Suggested Status',
      correctionAction: 'Correction Action',
      reason: 'Reason',
      autoApplied: 'Auto Applied',
      needsReview: 'Needs Review',
      rejected: 'Rejected',
      reviewedBy: 'Reviewed By',
      reviewedAt: 'Reviewed At',
      healthCardCorrection: 'Correction due to health card',
      queuePresenceCorrection: 'Correction due to queue presence',
      earlyEntryCorrection: 'Correction due to early entry',
      earlyDismissalCorrection: 'Correction due to early dismissal',
    },
    
    // Audit Log
    auditLog: {
      title: 'Audit Log',
      action: 'Action',
      changedBy: 'Changed By',
      changedAt: 'Changed At',
      oldValue: 'Old Value',
      newValue: 'New Value',
      reason: 'Reason',
      actions: {
        created: 'Created',
        updated: 'Updated',
        revoked: 'Revoked',
        expired: 'Expired',
        permission_added: 'Permission Added',
        permission_removed: 'Permission Removed',
      },
    },
    
    // Errors
    errors: {
      cardNotFound: 'Card not found',
      studentNotFound: 'Student not found',
      invalidPermission: 'Invalid permission',
      invalidCardType: 'Invalid card type',
      invalidDuration: 'Invalid duration',
      dailyLimitExceeded: 'Daily limit exceeded',
      lastPeriodBathroomNotAllowed: 'Last period bathroom access not allowed',
      unauthorized: 'Unauthorized',
      createFailed: 'Failed to create card',
      updateFailed: 'Failed to update card',
      revokeFailed: 'Failed to revoke card',
    },
    
    // Warnings
    warnings: {
      cardExpiringSoon: 'Card expiring soon',
      cardExpired: 'Card expired',
      noPermissionsActive: 'No permissions active',
      multipleCardsActive: 'Multiple cards active',
      conflictingPermissions: 'Conflicting permissions',
    },
  },
};

// Helper function to get translation
export function getHealthPermissionTranslation(
  language: 'ar' | 'en',
  key: string
): string {
  const keys = key.split('.');
  let value: any = healthPermissionTranslations[language];
  
  for (const k of keys) {
    value = value?.[k];
    if (value === undefined) break;
  }
  
  return value || key;
}
