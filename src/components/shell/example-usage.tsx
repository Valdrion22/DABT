/**
 * Example Usage of Dashboard Shell
 * Copy this pattern to integrate the shell into your app
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Home, LogOut, History, ScanLine, Settings, HelpCircle } from 'lucide-react';
import { AppShell, useShell } from '@/components/shell';
import type { NavSection, UserProfile, CurrentClass } from '@/components/shell';

// ============================================
// 1. DEFINE YOUR NAVIGATION
// ============================================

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
        id: 'exits',
        label: 'Exit Management',
        labelAr: 'إدارة الخروج',
        icon: LogOut,
        href: '/dashboard/exits',
        badge: 5, // Optional badge
      },
      {
        id: 'history',
        label: 'History',
        labelAr: 'السجل',
        icon: History,
        href: '/dashboard/history',
      },
      {
        id: 'scanner',
        label: 'Scanner',
        labelAr: 'الماسح الضوئي',
        icon: ScanLine,
        href: '/dashboard/scanner',
        disabled: true, // Optional: disable item
        permissionGated: true, // Optional: show lock icon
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
    id: 'exits',
    label: 'Exits',
    labelAr: 'الخروج',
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
    id: 'class',
    label: 'Class',
    labelAr: 'الحصة',
    icon: Home,
    href: '/dashboard/class',
  },
];

const elevatedNavItem = {
  id: 'scanner',
  label: 'Scanner',
  labelAr: 'المسح',
  icon: ScanLine,
  href: '/dashboard/scanner',
};

// ============================================
// 2. EXAMPLE LAYOUT COMPONENT
// ============================================

interface ExampleLayoutProps {
  children: React.ReactNode;
  user: UserProfile;
  currentClass: CurrentClass | null;
}

export function ExampleLayout({ children, user, currentClass }: ExampleLayoutProps) {
  const [notificationCount, setNotificationCount] = useState(0);

  // Fetch notifications count
  useEffect(() => {
    // TODO: Replace with your actual API call
    // fetchNotifications().then(data => setNotificationCount(data.unreadCount));
  }, []);

  return (
    <AppShell
      sections={sections}
      bottomNavItems={bottomNavItems}
      elevatedNavItem={elevatedNavItem}
      user={user}
      currentClass={currentClass}
      notificationCount={notificationCount}
      onTakeAttendance={() => {
        console.log('Take attendance clicked');
      }}
      onSettingsOpen={() => {
        console.log('Settings opened');
      }}
      onProfileOpen={() => {
        console.log('Profile opened');
      }}
      onLogout={() => {
        console.log('Logout clicked');
      }}
      onHelpOpen={() => {
        console.log('Help opened');
      }}
      onElevatedClick={() => {
        console.log('Scanner opened');
      }}
    >
      {children}
    </AppShell>
  );
}

// ============================================
// 3. EXAMPLE MODAL WITH OVERLAY
// ============================================

export function ExampleModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { setOverlayOpen } = useShell();

  useEffect(() => {
    setOverlayOpen(open);
  }, [open, setOverlayOpen]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{ zIndex: 'var(--z-modal)' }}
    >
      <div className="bg-white rounded-[var(--radius-widget)] p-6 max-w-md w-full shadow-2xl">
        <h2 className="text-xl font-semibold mb-4">Example Modal</h2>
        <p className="text-[var(--text-secondary)] mb-6">
          This modal correctly sits above the scrim. The shell is inert and non-interactive.
        </p>
        <button
          onClick={onClose}
          className="w-full h-10 bg-[var(--brand-600)] text-white rounded-lg hover:bg-[var(--brand-500)] transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}

// ============================================
// 4. EXAMPLE DATA FETCHING
// ============================================

export async function getShellData(userId: string) {
  // Example: Fetch user profile
  const user: UserProfile = {
    id: userId,
    name: 'Mohammed Al-Rashid',
    nameAr: 'محمد الراشد',
    role: 'Teacher',
    roleAr: 'معلم',
  };

  // Example: Fetch current class from schedule
  const currentClass: CurrentClass | null = {
    id: '1',
    title: 'Grade 8A',
    titleAr: 'الصف الثامن أ',
    startTime: '08:00',
    endTime: '09:00',
    room: 'Room 201',
    attendanceCount: 5,
    totalStudents: 30,
  };

  return { user, currentClass };
}

// ============================================
// 5. EXAMPLE SERVER COMPONENT USAGE
// ============================================

/*
// In your app/dashboard/layout.tsx

import { ExampleLayout, getShellData } from '@/components/shell/example-usage';
import { getCurrentUser } from '@/lib/supabase/server';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentUser = await getCurrentUser();
  const { user, currentClass } = await getShellData(currentUser.id);

  return (
    <ExampleLayout user={user} currentClass={currentClass}>
      {children}
    </ExampleLayout>
  );
}
*/
