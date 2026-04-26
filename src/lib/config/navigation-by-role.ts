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
      items: [
        {
          icon: LayoutDashboard,
          label: 'Dashboard',
          href: '/dashboard',
          ariaLabel: 'Navigate to Dashboard'
        },
        {
          icon: Search,
          label: 'Search Students',
          href: '/dashboard/find-student',
          ariaLabel: 'Search for students'
        },
      ]
    },
    {
      id: 'monitoring',
      title: 'Monitoring (View Only)',
      items: [
        {
          icon: Calendar,
          label: 'Attendance',
          href: '/dashboard/principal/attendance',
          ariaLabel: 'View attendance overview'
        },
        {
          icon: Flag,
          label: 'Behavior',
          href: '/dashboard/principal/behavior',
          ariaLabel: 'View behavior overview'
        },
        {
          icon: LogOut,
          label: 'Exits',
          href: '/dashboard/exits',
          ariaLabel: 'View exit requests'
        },
      ]
    },
    {
      id: 'intelligence',
      title: 'Intelligence',
      items: [
        {
          icon: BarChart3,
          label: 'Analytics',
          href: '/dashboard/principal/analytics',
          ariaLabel: 'View analytics and insights'
        },
        {
          icon: FileText,
          label: 'Reports',
          href: '/dashboard/principal/reports',
          ariaLabel: 'Generate and export reports'
        },
      ]
    },
    {
      id: 'system',
      title: 'System',
      items: [
        {
          icon: Settings,
          label: 'School Settings',
          href: '/dashboard/settings',
          ariaLabel: 'Navigate to School Settings'
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          href: '/dashboard/support',
          ariaLabel: 'Navigate to Help and Support'
        },
      ]
    },
  ]
};

// Student Affairs Navigation (QR Printing Specialist)
export const studentAffairsNavigation: NavigationConfig = {
  sections: [
    {
      id: 'main-menu',
      title: 'Main Menu',
      items: [
        {
          icon: LayoutDashboard,
          label: 'QR Printing',
          href: '/dashboard/student-affairs',
          ariaLabel: 'Navigate to QR Printing Dashboard'
        },
        {
          icon: Users,
          label: 'Students',
          href: '/dashboard/find-student',
          ariaLabel: 'Search students'
        },
      ]
    },
    {
      id: 'system',
      title: 'System',
      items: [
        {
          icon: Settings,
          label: 'Settings',
          href: '/dashboard/settings',
          ariaLabel: 'Navigate to Settings'
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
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
      items: [
        {
          icon: LayoutDashboard,
          label: 'Overview',
          href: '/dashboard/absences',
          ariaLabel: 'Navigate to Absences Overview'
        },
        {
          icon: Calendar,
          label: 'Daily Absences',
          href: '/dashboard/absences/daily',
          ariaLabel: 'Manage daily absences'
        },
        {
          icon: Clock,
          label: 'First Period & Late',
          href: '/dashboard/absences/first-period',
          ariaLabel: 'First period and late management'
        },
        {
          icon: Search,
          label: 'Student Search',
          href: '/dashboard/absences/students',
          ariaLabel: 'Search students'
        },
        {
          icon: BookOpen,
          label: 'Classes',
          href: '/dashboard/absences/classes',
          ariaLabel: 'View by class'
        },
        {
          icon: FileText,
          label: 'Audit Log',
          href: '/dashboard/absences/audit',
          ariaLabel: 'View audit log'
        },
      ]
    },
    {
      id: 'system',
      title: 'System',
      items: [
        {
          icon: Settings,
          label: 'Policy',
          href: '/dashboard/absences/policy',
          ariaLabel: 'View absence policy'
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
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
