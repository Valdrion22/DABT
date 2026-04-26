/**
 * Beta Launch Feature Configuration
 * تكوين المزايا للنسخة التجريبية
 * 
 * Phase 1: Teacher + Attendance Officer
 * Phase 2: Principal + Assistant Principal  
 * Phase 3: Parent
 */

export type UserRole = 
  | "teacher" 
  | "attendance_officer" 
  | "principal" 
  | "assistant_principal" 
  | "parent"
  | "student_affairs"
  | "admin"
  | "vice_principal"
  | "activities_specialist"
  | "yard_supervisor";

export type FeatureStatus = "available" | "coming_soon" | "disabled";

export interface Feature {
  id: string;
  nameEn: string;
  nameAr: string;
  status: FeatureStatus;
  estimatedDate?: string;
  phase: 1 | 2 | 3;
}

export interface RoleFeatures {
  role: UserRole;
  phase: 1 | 2 | 3;
  enabled: boolean;
  features: Record<string, Feature>;
}

/**
 * Current Beta Phase
 * المرحلة الحالية من النسخة التجريبية
 */
export const CURRENT_BETA_PHASE = 1; // Change this as you progress

/**
 * Feature definitions by role
 */
export const BETA_FEATURES: Partial<Record<UserRole, RoleFeatures>> = {
  teacher: {
    role: "teacher",
    phase: 1,
    enabled: true,
    features: {
      // Core Features - Available
      login: {
        id: "login",
        nameEn: "Login & Authentication",
        nameAr: "تسجيل الدخول والمصادقة",
        status: "available",
        phase: 1
      },
      attendance: {
        id: "attendance",
        nameEn: "Attendance Tracking",
        nameAr: "تسجيل الحضور والغياب",
        status: "available",
        phase: 1
      },
      behavior: {
        id: "behavior",
        nameEn: "Behavior Recording",
        nameAr: "تسجيل السلوكيات",
        status: "available",
        phase: 1
      },
      exits: {
        id: "exits",
        nameEn: "Student Exits",
        nameAr: "خروج الطلاب",
        status: "available",
        phase: 1
      },
      students_list: {
        id: "students_list",
        nameEn: "Students List",
        nameAr: "قائمة الطلاب",
        status: "available",
        phase: 1
      },
      
      // Coming Soon
      reports: {
        id: "reports",
        nameEn: "Reports & Analytics",
        nameAr: "التقارير والتحليلات",
        status: "coming_soon",
        estimatedDate: "Week 2",
        phase: 1
      },
      notifications: {
        id: "notifications",
        nameEn: "Push Notifications",
        nameAr: "الإشعارات",
        status: "coming_soon",
        estimatedDate: "Phase 2",
        phase: 2
      },
      messaging: {
        id: "messaging",
        nameEn: "Internal Messaging",
        nameAr: "التواصل الداخلي",
        status: "coming_soon",
        estimatedDate: "Phase 3",
        phase: 3
      }
    }
  },

  attendance_officer: {
    role: "attendance_officer",
    phase: 1,
    enabled: true,
    features: {
      // Core Features - Available
      login: {
        id: "login",
        nameEn: "Login & Authentication",
        nameAr: "تسجيل الدخول والمصادقة",
        status: "available",
        phase: 1
      },
      scanner: {
        id: "scanner",
        nameEn: "Attendance Scanner",
        nameAr: "ماسح الحضور",
        status: "available",
        phase: 1
      },
      attendance_records: {
        id: "attendance_records",
        nameEn: "Attendance Records",
        nameAr: "سجلات الحضور",
        status: "available",
        phase: 1
      },
      edit_attendance: {
        id: "edit_attendance",
        nameEn: "Edit Attendance",
        nameAr: "تعديل الحضور",
        status: "available",
        phase: 1
      },
      
      // Coming Soon
      advanced_reports: {
        id: "advanced_reports",
        nameEn: "Advanced Reports",
        nameAr: "التقارير المتقدمة",
        status: "coming_soon",
        estimatedDate: "Week 2",
        phase: 1
      },
      excel_export: {
        id: "excel_export",
        nameEn: "Excel Export",
        nameAr: "التصدير إلى Excel",
        status: "coming_soon",
        estimatedDate: "Week 2",
        phase: 1
      }
    }
  },

  principal: {
    role: "principal",
    phase: 2,
    enabled: CURRENT_BETA_PHASE >= 2,
    features: {
      // Core Features
      login: {
        id: "login",
        nameEn: "Login & Authentication",
        nameAr: "تسجيل الدخول والمصادقة",
        status: CURRENT_BETA_PHASE >= 2 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 2 ? "Phase 2" : undefined,
        phase: 2
      },
      admin_dashboard: {
        id: "admin_dashboard",
        nameEn: "Admin Dashboard",
        nameAr: "لوحة التحكم الإدارية",
        status: CURRENT_BETA_PHASE >= 2 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 2 ? "Phase 2" : undefined,
        phase: 2
      },
      live_view: {
        id: "live_view",
        nameEn: "Live View",
        nameAr: "العرض المباشر",
        status: CURRENT_BETA_PHASE >= 2 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 2 ? "Phase 2" : undefined,
        phase: 2
      },
      analytics: {
        id: "analytics",
        nameEn: "Analytics & Statistics",
        nameAr: "الإحصائيات والتحليلات",
        status: CURRENT_BETA_PHASE >= 2 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 2 ? "Phase 2" : undefined,
        phase: 2
      },
      
      // Coming Soon
      teacher_management: {
        id: "teacher_management",
        nameEn: "Teacher Management",
        nameAr: "إدارة المعلمين",
        status: "coming_soon",
        estimatedDate: "Phase 3",
        phase: 3
      },
      school_settings: {
        id: "school_settings",
        nameEn: "School Settings",
        nameAr: "إعدادات المدرسة",
        status: "coming_soon",
        estimatedDate: "Phase 3",
        phase: 3
      }
    }
  },

  assistant_principal: {
    role: "assistant_principal",
    phase: 2,
    enabled: CURRENT_BETA_PHASE >= 2,
    features: {
      // Same as principal but with some restrictions
      login: {
        id: "login",
        nameEn: "Login & Authentication",
        nameAr: "تسجيل الدخول والمصادقة",
        status: CURRENT_BETA_PHASE >= 2 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 2 ? "Phase 2" : undefined,
        phase: 2
      },
      admin_dashboard: {
        id: "admin_dashboard",
        nameEn: "Admin Dashboard",
        nameAr: "لوحة التحكم الإدارية",
        status: CURRENT_BETA_PHASE >= 2 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 2 ? "Phase 2" : undefined,
        phase: 2
      },
      live_view: {
        id: "live_view",
        nameEn: "Live View",
        nameAr: "العرض المباشر",
        status: CURRENT_BETA_PHASE >= 2 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 2 ? "Phase 2" : undefined,
        phase: 2
      },
      analytics: {
        id: "analytics",
        nameEn: "Analytics & Statistics",
        nameAr: "الإحصائيات والتحليلات",
        status: CURRENT_BETA_PHASE >= 2 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 2 ? "Phase 2" : undefined,
        phase: 2
      }
    }
  },

  parent: {
    role: "parent",
    phase: 3,
    enabled: CURRENT_BETA_PHASE >= 3,
    features: {
      // Core Features
      login: {
        id: "login",
        nameEn: "Login & Authentication",
        nameAr: "تسجيل الدخول والمصادقة",
        status: CURRENT_BETA_PHASE >= 3 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 3 ? "Week 2" : undefined,
        phase: 3
      },
      children_data: {
        id: "children_data",
        nameEn: "Children's Data",
        nameAr: "بيانات الأبناء",
        status: CURRENT_BETA_PHASE >= 3 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 3 ? "Week 2" : undefined,
        phase: 3
      },
      attendance_view: {
        id: "attendance_view",
        nameEn: "Attendance History",
        nameAr: "سجل الحضور",
        status: CURRENT_BETA_PHASE >= 3 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 3 ? "Week 2" : undefined,
        phase: 3
      },
      behavior_view: {
        id: "behavior_view",
        nameEn: "Behavior Records",
        nameAr: "سجل السلوكيات",
        status: CURRENT_BETA_PHASE >= 3 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 3 ? "Week 2" : undefined,
        phase: 3
      },
      exits_view: {
        id: "exits_view",
        nameEn: "Exit Records",
        nameAr: "سجل الخروج",
        status: CURRENT_BETA_PHASE >= 3 ? "available" : "coming_soon",
        estimatedDate: CURRENT_BETA_PHASE < 3 ? "Week 2" : undefined,
        phase: 3
      },
      
      // Coming Soon
      notifications: {
        id: "notifications",
        nameEn: "Push Notifications",
        nameAr: "الإشعارات",
        status: "coming_soon",
        estimatedDate: "Post-Beta",
        phase: 3
      },
      teacher_communication: {
        id: "teacher_communication",
        nameEn: "Teacher Communication",
        nameAr: "التواصل مع المعلمين",
        status: "coming_soon",
        estimatedDate: "Post-Beta",
        phase: 3
      },
      download_reports: {
        id: "download_reports",
        nameEn: "Download Reports",
        nameAr: "تحميل التقارير",
        status: "coming_soon",
        estimatedDate: "Post-Beta",
        phase: 3
      }
    }
  }
};

/**
 * Check if a feature is available for a role
 */
export function isFeatureAvailable(role: UserRole, featureId: string): boolean {
  const roleFeatures = BETA_FEATURES[role];
  if (!roleFeatures) return false;
  if (!roleFeatures.enabled) return false;
  
  const feature = roleFeatures.features[featureId];
  return feature?.status === "available";
}

/**
 * Get feature status for a role
 */
export function getFeatureStatus(role: UserRole, featureId: string): Feature | null {
  const roleFeatures = BETA_FEATURES[role];
  if (!roleFeatures) return null;
  return roleFeatures.features[featureId] || null;
}

/**
 * Check if a role is enabled in current beta phase
 */
export function isRoleEnabled(role: UserRole): boolean {
  return BETA_FEATURES[role]?.enabled ?? false;
}

/**
 * Get all available features for a role
 */
export function getAvailableFeatures(role: UserRole): Feature[] {
  const roleFeatures = BETA_FEATURES[role];
  if (!roleFeatures) return [];
  return Object.values(roleFeatures.features).filter(
    f => f.status === "available"
  );
}

/**
 * Get all coming soon features for a role
 */
export function getComingSoonFeatures(role: UserRole): Feature[] {
  const roleFeatures = BETA_FEATURES[role];
  if (!roleFeatures) return [];
  return Object.values(roleFeatures.features).filter(
    f => f.status === "coming_soon"
  );
}
