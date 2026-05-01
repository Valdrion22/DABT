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
          icon: ScanLine,
          label: 'Print Cards',
          labelAr: 'طباعة البطاقات',
          href: '/dashboard/teacher/cards',
          ariaLabel: 'Print student cards'
        },
        {
          icon: LogOut,
          label: 'Exit Management',
          labelAr: 'إدارة الخروج',
          href: '/dashboard/exits',
          ariaLabel: 'Navigate to Exit Management'
        },
        {
          icon: History,
          label: 'History',
          labelAr: 'السجل',
          href: '/dashboard/history',
          ariaLabel: 'Navigate to History'
        },
        {
          icon: ScanLine,
          label: 'Scanner',
          labelAr: 'الماسح الضوئي',
          href: '/dashboard/scanner',
          ariaLabel: 'Navigate to Scanner'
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
      title: 'Monitoring (View Only)',
      titleAr: 'المراقبة (عرض فقط)',
      items: [
        {
          icon: Calendar,
          label: 'Attendance',
          labelAr: 'الحضور',
          href: '/dashboard/principal/attendance',
          ariaLabel: 'View attendance overview'
        },
        {
          icon: Flag,
          label: 'Behavior',
          labelAr: 'السلوك',
          href: '/dashboard/principal/behavior',
          ariaLabel: 'View behavior overview'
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
      id: 'intelligence',
      title: 'Intelligence',
      titleAr: 'التحليلات',
      items: [
        {
          icon: BarChart3,
          label: 'Analytics',
          labelAr: 'التحليلات',
          href: '/dashboard/principal/analytics',
          ariaLabel: 'View analytics and insights'
        },
        {
          icon: FileText,
          label: 'Reports',
          labelAr: 'التقارير',
          href: '/dashboard/principal/reports',
          ariaLabel: 'Generate and export reports'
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
      id: 'cards',
      title: 'Student Cards',
      titleAr: 'بطاقات الطلاب',
      items: [
        {
          icon: ScanLine,
          label: 'Manage Cards',
          labelAr: 'إدارة البطاقات',
          href: '/dashboard/cards',
          ariaLabel: 'Manage student QR cards'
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
          label: 'Print Student Card',
          labelAr: 'طباعة بطاقة طالب',
          href: '/dashboard/print-student',
          ariaLabel: 'Print individual student card'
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

// Attendance Officer Navigation (Attendance Monitoring Specialist)
export const attendanceOfficerNavigation: NavigationConfig = {
  sections: [
    {
      id: 'absences',
      title: 'Absence Management',
      titleAr: 'إدارة الغياب',
      items: [
        {
          icon: LayoutDashboard,
          label: 'Overview',
          labelAr: 'نظرة عامة',
          href: '/dashboard/absences',
          ariaLabel: 'Navigate to Absences Overview'
        },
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
          icon: Search,
          label: 'Student Search',
          labelAr: 'البحث عن طالب',
          href: '/dashboard/absences/students',
          ariaLabel: 'Search students'
        },
        {
          icon: BookOpen,
          label: 'Classes',
          labelAr: 'الفصول',
          href: '/dashboard/absences/classes',
          ariaLabel: 'View by class'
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
 * @param role - User role (teacher, principal, vice_principal, student_affairs, attendance_officer, yard_supervisor)
 * @returns Navigation configuration for the role
 */
export function getNavigationByRole(role: string): NavigationConfig {
  switch (role) {
    case 'principal':
    case 'vice_principal':
      return principalNavigation;
    case 'student_affairs':
      return studentAffairsNavigation;
    case 'attendance_officer':
      return attendanceOfficerNavigation;
    case 'yard_supervisor':
    case 'teacher':
    default:
      return teacherNavigation;
  }
}
