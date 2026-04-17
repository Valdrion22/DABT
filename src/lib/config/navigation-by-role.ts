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
  Calendar 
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
      items: [
        {
          icon: LayoutDashboard,
          label: 'Dashboard',
          href: '/dashboard',
          ariaLabel: 'Navigate to Dashboard'
        },
        {
          icon: LogOut,
          label: 'Exit Management',
          href: '/dashboard/exits',
          ariaLabel: 'Navigate to Exit Management'
        },
        {
          icon: History,
          label: 'History',
          href: '/history',
          ariaLabel: 'Navigate to History'
        },
        {
          icon: ScanLine,
          label: 'Scanner',
          href: '/dashboard/scanner',
          ariaLabel: 'Navigate to Scanner'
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
          href: '/settings',
          ariaLabel: 'Navigate to Settings'
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          href: '/support',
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
          href: '/settings',
          ariaLabel: 'Navigate to School Settings'
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          href: '/support',
          ariaLabel: 'Navigate to Help and Support'
        },
      ]
    },
  ]
};

// Student Affairs Navigation (Behavior Specialist)
export const studentAffairsNavigation: NavigationConfig = {
  sections: [
    {
      id: 'main-menu',
      title: 'Main Menu',
      items: [
        {
          icon: LayoutDashboard,
          label: 'Dashboard',
          href: '/dashboard',
          ariaLabel: 'Navigate to Dashboard'
        },
        {
          icon: Flag,
          label: 'Behavior Management',
          href: '/dashboard/behavior',
          ariaLabel: 'Manage behavior incidents'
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
      id: 'context',
      title: 'Context (View Only)',
      items: [
        {
          icon: Calendar,
          label: 'Attendance',
          href: '/dashboard/principal/attendance',
          ariaLabel: 'View attendance (read-only)'
        },
        {
          icon: LogOut,
          label: 'Exits',
          href: '/dashboard/exits',
          ariaLabel: 'View exits (read-only)'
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
          href: '/settings',
          ariaLabel: 'Navigate to Settings'
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          href: '/support',
          ariaLabel: 'Navigate to Help and Support'
        },
      ]
    },
  ]
};

// Absence Officer Navigation (Attendance Specialist)
export const absenceOfficerNavigation: NavigationConfig = {
  sections: [
    {
      id: 'main-menu',
      title: 'Main Menu',
      items: [
        {
          icon: LayoutDashboard,
          label: 'Dashboard',
          href: '/dashboard',
          ariaLabel: 'Navigate to Dashboard'
        },
        {
          icon: Calendar,
          label: 'Attendance Management',
          href: '/dashboard/principal/attendance',
          ariaLabel: 'Manage attendance records'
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
      id: 'context',
      title: 'Context (View Only)',
      items: [
        {
          icon: Flag,
          label: 'Behavior',
          href: '/dashboard/principal/behavior',
          ariaLabel: 'View behavior (read-only)'
        },
        {
          icon: LogOut,
          label: 'Exits',
          href: '/dashboard/exits',
          ariaLabel: 'View exits (read-only)'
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
          href: '/settings',
          ariaLabel: 'Navigate to Settings'
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          href: '/support',
          ariaLabel: 'Navigate to Help and Support'
        },
      ]
    },
  ]
};

/**
 * Get navigation configuration based on user role
 * @param role - User role (teacher, principal, vice_principal, student_affairs, absence_officer, yard_supervisor)
 * @returns Navigation configuration for the role
 */
export function getNavigationByRole(role: string): NavigationConfig {
  switch (role) {
    case 'principal':
    case 'vice_principal':
      return principalNavigation;
    case 'student_affairs':
      return studentAffairsNavigation;
    case 'absence_officer':
      return absenceOfficerNavigation;
    case 'yard_supervisor':
    case 'teacher':
    default:
      return teacherNavigation;
  }
}
