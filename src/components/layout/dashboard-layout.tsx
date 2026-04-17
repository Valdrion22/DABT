"use client";

import { useState, useEffect } from "react";
import { Home, LogOut, History, ScanLine, Settings, HelpCircle, Users, Shield, Calendar, FileText } from 'lucide-react';
import { AppShell } from '@/components/shell';
import type { NavSection, UserProfile, CurrentClass } from '@/components/shell';
import { useUser } from '@/lib/contexts/user-context';
import { useRouter } from 'next/navigation';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

/**
 * Main dashboard layout using the premium AppShell component
 * 
 * Features:
 * - Apple × Duolingo × Notion × Samsung One UI design
 * - Responsive layout with desktop sidebar and mobile bottom nav
 * - RTL support with logical properties
 * - Glassmorphism effects
 * - Current class widget with live pulse
 * - Proper z-index hierarchy
 * - Accessibility compliant
 */
export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useUser();
  const router = useRouter();
  const [notificationCount, setNotificationCount] = useState(0);
  const [currentClass, setCurrentClass] = useState<CurrentClass | null>(null);

  // Mock current class - TODO: Replace with actual schedule data
  useEffect(() => {
    // Simulate fetching current class
    setCurrentClass({
      id: '1',
      title: 'Grade 8A',
      titleAr: 'الصف الثامن أ',
      startTime: '08:00',
      endTime: '09:00',
      room: 'Room 201',
      attendanceCount: 5,
      totalStudents: 30,
    });
  }, []);

  // Navigation sections
  const sections: NavSection[] = [
    {
      id: 'main',
      label: 'MAIN MENU',
      labelAr: 'القائمة الرئيسية',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          labelAr: 'لوحة التحكم',
          icon: Home,
          href: '/dashboard',
        },
        {
          id: 'students',
          label: 'Students',
          labelAr: 'الطلاب',
          icon: Users,
          href: '/dashboard/students',
        },
        {
          id: 'attendance',
          label: 'Attendance',
          labelAr: 'الحضور',
          icon: Calendar,
          href: '/dashboard/attendance',
        },
        {
          id: 'behavior',
          label: 'Behavior',
          labelAr: 'السلوك',
          icon: Shield,
          href: '/dashboard/behavior',
        },
        {
          id: 'exits',
          label: 'Exit Management',
          labelAr: 'إدارة الخروج',
          icon: LogOut,
          href: '/dashboard/exits',
        },
        {
          id: 'history',
          label: 'History',
          labelAr: 'السجل',
          icon: History,
          href: '/dashboard/history',
        },
        {
          id: 'reports',
          label: 'Reports',
          labelAr: 'التقارير',
          icon: FileText,
          href: '/dashboard/reports',
        },
      ],
    },
    {
      id: 'system',
      label: 'SYSTEM',
      labelAr: 'النظام',
      items: [
        {
          id: 'settings',
          label: 'Settings',
          labelAr: 'الإعدادات',
          icon: Settings,
          href: '/dashboard/settings',
        },
        {
          id: 'help',
          label: 'Help & Support',
          labelAr: 'المساعدة والدعم',
          icon: HelpCircle,
          href: '/dashboard/help',
        },
      ],
    },
  ];

  const bottomNavItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      labelAr: 'الرئيسية',
      icon: Home,
      href: '/dashboard',
    },
    {
      id: 'students',
      label: 'Students',
      labelAr: 'الطلاب',
      icon: Users,
      href: '/dashboard/students',
    },
    {
      id: 'behavior',
      label: 'Behavior',
      labelAr: 'السلوك',
      icon: Shield,
      href: '/dashboard/behavior',
    },
    {
      id: 'history',
      label: 'History',
      labelAr: 'السجل',
      icon: History,
      href: '/dashboard/history',
    },
  ];

  const elevatedNavItem = {
    id: 'scanner',
    label: 'Scanner',
    labelAr: 'المسح',
    icon: ScanLine,
    href: '/dashboard/scanner',
  };

  const userProfile: UserProfile = {
    id: user?.id || '1',
    name: user?.name || 'User',
    nameAr: user?.nameAr || 'مستخدم',
    role: user?.role || 'Teacher',
    roleAr: user?.roleAr || 'معلم',
  };

  return (
    <AppShell
      sections={sections}
      bottomNavItems={bottomNavItems}
      elevatedNavItem={elevatedNavItem}
      user={userProfile}
      currentClass={currentClass}
      notificationCount={notificationCount}
      onTakeAttendance={() => router.push('/dashboard/attendance')}
      onSettingsOpen={() => router.push('/dashboard/settings')}
      onProfileOpen={() => console.log('Profile opened')}
      onLogout={logout}
      onHelpOpen={() => router.push('/dashboard/help')}
      onElevatedClick={() => router.push('/dashboard/scanner')}
    >
      {children}
    </AppShell>
  );
}
