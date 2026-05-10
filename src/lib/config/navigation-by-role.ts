import {
  LayoutDashboard,
  LogOut,
  History,
  ScanLine,
  Settings,
  HelpCircle,
  Users,
  BarChart3,
  FileText,
  Search,
  Flag,
  Calendar,
  Clock,
  BookOpen,
  GitMerge,
  Award,
} from 'lucide-react';
import type { NavigationConfig } from './navigation.config';

/**
 * Role-based navigation configuration
 * Each role gets a customized navigation menu based on their permissions
 */

// Teacher Navigation (Default)
export const teacherNavigation: NavigationConfig = {
  sections: [
    {
      id: 'main',
      title: 'Main',
      titleAr: 'الرئيسية',
      items: [
        {
          icon: LayoutDashboard,
          label: 'Dashboard',
          labelAr: 'لوحة التحكم',
          href: '/dashboard',
          ariaLabel: 'Navigate to Dashboard'
        },
        {
          icon: Users,
          label: 'Students',
          labelAr: 'الطلاب',
          href: '/dashboard/students',
          ariaLabel: 'View students'
        },
      ]
    },
    {
      id: 'daily-tasks',
      title: 'Daily Tasks',
      titleAr: 'المهام اليومية',
      items: [
        {
          icon: Calendar,
          label: 'Attendance',
          labelAr: 'الحضور',
          href: '/dashboard/attendance',
          ariaLabel: 'Manage attendance'
        },
        {
          icon: LogOut,
          label: 'Exit Management',
          labelAr: 'إدارة الخروج',
          href: '/dashboard/exits',
          ariaLabel: 'Navigate to Exit Management'
        },
        {
          icon: Flag,
          label: 'Behavior',
          labelAr: 'السلوك',
          href: '/dashboard/behavior',
          ariaLabel: 'Log behavior incidents'
        },
      ]
    },
    {
      id: 'history',
      title: 'History & Reports',
      titleAr: 'السجل والتقارير',
      items: [
        {
          icon: History,
          label: 'History',
          labelAr: 'السجل',
          href: '/dashboard/history',
          ariaLabel: 'Navigate to History'
        },
        {
          icon: Search,
          label: 'Find Student',
          labelAr: 'البحث عن طالب',
          href: '/dashboard/find-student',
          ariaLabel: 'Search for students'
        },
      ]
    },
    {
      id: 'system',
      title: 'System',
      titleAr: 'النظام',
      items: [
        {
          icon: Settings,
          label: 'Settings',
          labelAr: 'الإعدادات',
          href: '/dashboard/settings',
          ariaLabel: 'Navigate to Settings'
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          labelAr: 'المساعدة والدعم',
          href: '/dashboard/support',
          ariaLabel: 'Navigate to Help and Support'
        },
      ]
    },
  ]
};

// Principal Navigation (View-Only Supervisor)
export const principalNavigation: NavigationConfig = {
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      titleAr: 'نظرة عامة',
      items: [
        {
          icon: LayoutDashboard,
          label: 'Dashboard',
          labelAr: 'لوحة التحكم',
          href: '/dashboard',
          ariaLabel: 'Navigate to Dashboard'
        },
        {
          icon: BarChart3,
          label: 'Analytics',
          labelAr: 'التحليلات',
          href: '/dashboard/analytics',
          ariaLabel: 'View analytics and insights'
        },
        {
          icon: Search,
          label: 'Search Students',
          labelAr: 'البحث عن طالب',
          href: '/dashboard/find-student',
          ariaLabel: 'Search for students'
        },
      ]
    },
    {
      id: 'monitoring',
      title: 'Monitoring',
      titleAr: 'المراقبة',
      items: [
        {
          icon: Calendar,
          label: 'Attendance',
          labelAr: 'الحضور',
          href: '/dashboard/attendance',
          ariaLabel: 'View attendance overview'
        },
        {
          icon: Flag,
          label: 'Behavior',
          labelAr: 'السلوك',
          href: '/dashboard/behavior',
          ariaLabel: 'View behavior overview'
        },
        {
          icon: Award,
          label: 'Honor Roll',
          labelAr: 'لوحة الشرف',
          href: '/dashboard/principal/honorable',
          ariaLabel: 'Award honorable behavior'
        },
        {
          icon: LogOut,
          label: 'Exits',
          labelAr: 'الخروج',
          href: '/dashboard/exits',
          ariaLabel: 'View exit requests'
        },
      ]
    },
    {
      id: 'reports',
      title: 'Reports & Data',
      titleAr: 'التقارير والبيانات',
      items: [
        {
          icon: FileText,
          label: 'Reports',
          labelAr: 'التقارير',
          href: '/dashboard/reports',
          ariaLabel: 'Generate and export reports'
        },
        {
          icon: Users,
          label: 'Students',
          labelAr: 'الطلاب',
          href: '/dashboard/students',
          ariaLabel: 'View all students'
        },
      ]
    },
    {
      id: 'system',
      title: 'System',
      titleAr: 'النظام',
      items: [
        {
          icon: Settings,
          label: 'School Settings',
          labelAr: 'إعدادات المدرسة',
          href: '/dashboard/settings',
          ariaLabel: 'Navigate to School Settings'
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          labelAr: 'المساعدة والدعم',
          href: '/dashboard/support',
          ariaLabel: 'Navigate to Help and Support'
        },
      ]
    },
  ]
};

// Student Affairs Navigation (Complete System)
export const studentAffairsNavigation: NavigationConfig = {
  sections: [
    {
      id: 'main-menu',
      title: 'Main Menu',
      titleAr: 'القائمة الرئيسية',
      items: [
        {
          icon: LayoutDashboard,
          label: 'Dashboard',
          labelAr: 'لوحة التحكم',
          href: '/dashboard',
          ariaLabel: 'Navigate to Dashboard'
        },
        {
          icon: Users,
          label: 'Students',
          labelAr: 'الطلاب',
          href: '/dashboard/students',
          ariaLabel: 'View all students'
        },
        {
          icon: Search,
          label: 'Find Student',
          labelAr: 'البحث عن طالب',
          href: '/dashboard/find-student',
          ariaLabel: 'Search for students'
        },
      ]
    },
    {
      id: 'printing',
      title: 'Printing & Cards',
      titleAr: 'الطباعة والبطاقات',
      items: [
        {
          icon: ScanLine,
          label: 'Print Student Card',
          labelAr: 'طباعة بطاقة طالب',
          href: '/dashboard/print-student',
          ariaLabel: 'Print individual student card'
        },
        {
          icon: ScanLine,
          label: 'Print All Cards',
          labelAr: 'طباعة جميع البطاقات',
          href: '/dashboard/print-all',
          ariaLabel: 'Print all student QR cards'
        },
        {
          icon: ScanLine,
          label: 'Print Teachers',
          labelAr: 'طباعة بطاقات المعلمين',
          href: '/dashboard/print-teachers',
          ariaLabel: 'Print teacher QR cards'
        },
        {
          icon: ScanLine,
          label: 'Manage Cards',
          labelAr: 'إدارة البطاقات',
          href: '/dashboard/cards',
          ariaLabel: 'Manage student QR cards'
        },
      ]
    },
    {
      id: 'health',
      title: 'Health Permissions',
      titleAr: 'التصاريح الصحية',
      items: [
        {
          icon: Calendar,
          label: 'Health Cards',
          labelAr: 'البطاقات الصحية',
          href: '/dashboard/health-cards',
          ariaLabel: 'Manage health permission cards'
        },
      ]
    },
    {
      id: 'monitoring',
      title: 'Monitoring',
      titleAr: 'المراقبة',
      items: [
        {
          icon: Flag,
          label: 'Behavior',
          labelAr: 'السلوك',
          href: '/dashboard/behavior',
          ariaLabel: 'Manage behavior incidents'
        },
        {
          icon: LogOut,
          label: 'Active Exits',
          labelAr: 'الخروج النشط',
          href: '/dashboard/active-exits',
          ariaLabel: 'Monitor active exits and returns'
        },
        {
          icon: Clock,
          label: 'Late Returns',
          labelAr: 'التأخر في العودة',
          href: '/dashboard/late-returns',
          ariaLabel: 'Monitor late return alerts'
        },
        {
          icon: Flag,
          label: 'Referrals',
          labelAr: 'الإحالات',
          href: '/dashboard/referrals',
          ariaLabel: 'Track administrative referrals'
        },
      ]
    },
    {
      id: 'reports',
      title: 'Reports',
      titleAr: 'التقارير',
      items: [
        {
          icon: FileText,
          label: 'Reports',
          labelAr: 'التقارير',
          href: '/dashboard/reports',
          ariaLabel: 'View reports'
        },
      ]
    },
    {
      id: 'system',
      title: 'System',
      titleAr: 'النظام',
      items: [
        {
          icon: Settings,
          label: 'Settings',
          labelAr: 'الإعدادات',
          href: '/dashboard/settings',
          ariaLabel: 'Navigate to Settings'
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          labelAr: 'المساعدة والدعم',
          href: '/dashboard/support',
          ariaLabel: 'Navigate to Help and Support'
        },
      ]
    },
  ]
};

// Counselor Navigation (Behavior & Student Support Specialist)
export const counselorNavigation: NavigationConfig = {
  sections: [
    {
      id: 'main',
      title: 'Main',
      titleAr: 'الرئيسية',
      items: [
        {
          icon: LayoutDashboard,
          label: 'Dashboard',
          labelAr: 'لوحة التحكم',
          href: '/dashboard',
          ariaLabel: 'Navigate to Dashboard'
        },
        {
          icon: Users,
          label: 'Students',
          labelAr: 'الطلاب',
          href: '/dashboard/students',
          ariaLabel: 'View students'
        },
        {
          icon: Search,
          label: 'Find Student',
          labelAr: 'البحث عن طالب',
          href: '/dashboard/find-student',
          ariaLabel: 'Search for students'
        },
      ]
    },
    {
      id: 'behavior-support',
      title: 'Behavior & Support',
      titleAr: 'السلوك والدعم',
      items: [
        {
          icon: Flag,
          label: 'Behavior',
          labelAr: 'السلوك',
          href: '/dashboard/behavior',
          ariaLabel: 'Manage behavior incidents'
        },
        {
          icon: Flag,
          label: 'Referrals',
          labelAr: 'الإحالات',
          href: '/dashboard/referrals',
          ariaLabel: 'Track administrative referrals'
        },
      ]
    },
    {
      id: 'reports',
      title: 'Reports',
      titleAr: 'التقارير',
      items: [
        {
          icon: FileText,
          label: 'Reports',
          labelAr: 'التقارير',
          href: '/dashboard/reports',
          ariaLabel: 'View reports'
        },
        {
          icon: History,
          label: 'History',
          labelAr: 'السجل',
          href: '/dashboard/history',
          ariaLabel: 'Navigate to History'
        },
      ]
    },
    {
      id: 'system',
      title: 'System',
      titleAr: 'النظام',
      items: [
        {
          icon: Settings,
          label: 'Settings',
          labelAr: 'الإعدادات',
          href: '/dashboard/settings',
          ariaLabel: 'Navigate to Settings'
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          labelAr: 'المساعدة والدعم',
          href: '/dashboard/support',
          ariaLabel: 'Navigate to Help and Support'
        },
      ]
    },
  ]
};

// Attendance Officer Navigation (Attendance Monitoring Specialist)
export const attendanceOfficerNavigation: NavigationConfig = {
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      titleAr: 'نظرة عامة',
      items: [
        {
          icon: LayoutDashboard,
          label: 'Dashboard',
          labelAr: 'لوحة التحكم',
          href: '/dashboard/absences',
          ariaLabel: 'Navigate to Absences Overview'
        },
        {
          icon: Search,
          label: 'Student Search',
          labelAr: 'البحث عن طالب',
          href: '/dashboard/absences/students',
          ariaLabel: 'Search students'
        },
      ]
    },
    {
      id: 'daily-management',
      title: 'Daily Management',
      titleAr: 'الإدارة اليومية',
      items: [
        {
          icon: Calendar,
          label: 'Daily Absences',
          labelAr: 'الغياب اليومي',
          href: '/dashboard/absences/daily',
          ariaLabel: 'Manage daily absences'
        },
        {
          icon: Clock,
          label: 'First Period & Late',
          labelAr: 'الحصة الأولى والتأخير',
          href: '/dashboard/absences/first-period',
          ariaLabel: 'First period and late management'
        },
        {
          icon: BookOpen,
          label: 'Classes',
          labelAr: 'الفصول',
          href: '/dashboard/absences/classes',
          ariaLabel: 'View by class'
        },
      ]
    },
    {
      id: 'reconciliation',
      title: 'Reconciliation & Audit',
      titleAr: 'المطابقة والتدقيق',
      items: [
        {
          icon: GitMerge,
          label: 'Exit Reconciliation',
          labelAr: 'مطابقة الخروج',
          href: '/dashboard/absences/reconciliation',
          ariaLabel: 'Reconcile absences with exits'
        },
        {
          icon: FileText,
          label: 'Audit Log',
          labelAr: 'سجل التدقيق',
          href: '/dashboard/absences/audit',
          ariaLabel: 'View audit log'
        },
      ]
    },
    {
      id: 'system',
      title: 'System',
      titleAr: 'النظام',
      items: [
        {
          icon: Settings,
          label: 'Policy',
          labelAr: 'السياسة',
          href: '/dashboard/absences/policy',
          ariaLabel: 'View absence policy'
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          labelAr: 'المساعدة والدعم',
          href: '/dashboard/support',
          ariaLabel: 'Navigate to Help and Support'
        },
      ]
    },
  ]
};

/**
 * Get navigation configuration based on user role
 * @param role - User role (teacher, principal, vice_principal, student_affairs, counselor, attendance_officer, yard_supervisor)
 * @returns Navigation configuration for the role
 */
export function getNavigationByRole(role: string): NavigationConfig {
  switch (role) {
    case 'principal':
    case 'vice_principal':
      return principalNavigation;
    case 'student_affairs':
      return studentAffairsNavigation;
    case 'counselor':
      return counselorNavigation;
    case 'attendance_officer':
      return attendanceOfficerNavigation;
    case 'yard_supervisor':
    case 'teacher':
    default:
      return teacherNavigation;
  }
}
