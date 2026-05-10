"use client";

import { useState, useEffect, useMemo } from "react";
import { Home, LogOut, History, ScanLine, Settings, Users, Search, BarChart3, Flag } from 'lucide-react';
import { AppShell } from '@/components/shell';
import type { NavSection, UserProfile, CurrentClass } from '@/components/shell';
import { useUser } from '@/lib/contexts/user-context';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/contexts/auth-context';
import { prefetchAll } from '@/lib/cache/prefetch';
import { useTranslation } from '@/lib/i18n';
import { getNavigationByRole } from '@/lib/config/navigation-by-role';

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
 * - Current class widget with live pulse (REAL DATA from Supabase)
 * - Proper z-index hierarchy
 * - Accessibility compliant
 */
export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useUser();
  const { session, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { t, language } = useTranslation();
  const [currentClass, setCurrentClass] = useState<CurrentClass | null>(null);

  // Get role-based navigation - memoized with proper deps to prevent race condition
  const { userRole, navigationConfig } = useMemo(() => {
    const roleMapping: Record<string, string> = {
      'teacher': 'teacher',
      'principal': 'principal',
      'vice_principal': 'principal',
      'vice principal': 'principal',
      'student_affairs': 'student_affairs',
      'student affairs': 'student_affairs',
      'attendance_officer': 'attendance_officer',
      'attendance officer': 'attendance_officer',
      'yard_supervisor': 'teacher',
      'yard supervisor': 'teacher',
    };
    
    const activeRole = user?.role;
    const role = activeRole ? roleMapping[activeRole.toLowerCase()] || 'teacher' : 'teacher';
    const config = getNavigationByRole(role);
    
    return { userRole: role, navigationConfig: config };
  }, [user?.role]); // Recompute when active role changes

  // Map navigation config to NavSection format for AppShell
  const sections: NavSection[] = useMemo(() => {
    return navigationConfig.sections.map(section => ({
      id: section.id,
      label: section.title,
      labelAr: section.titleAr,
      items: section.items.map(item => ({
        id: item.href.split('/').pop() || item.label.toLowerCase().replace(/\s+/g, '-'),
        label: item.label,
        labelAr: item.labelAr,
        icon: item.icon,
        href: item.href,
      })),
    }));
  }, [navigationConfig]);

  // Check if current page is a wizard (full-screen, no shell) - BEFORE any conditional returns
  const isFullscreenPage = pathname?.includes('/new') || 
                           pathname?.includes('/wizard');

  // Auth check is handled by individual pages - layout just renders
  // This prevents multiple competing redirects

  // Prefetch ALL data IMMEDIATELY for <1ms page loads
  useEffect(() => {
    const prefetch = async () => {
      if (!session?.schoolId) return;
      
      try {
        await prefetchAll({
          schoolId: session.schoolId,
          personId: typeof session.personId === 'number' ? session.personId : undefined,
          role: user?.role,
        });
      } catch (error) {

        console.error('Prefetch failed:', error);
      }
    };
    
    prefetch();
  }, [session?.schoolId, session?.personId, user?.role]);

  // Notification polling removed — useNotificationTracking hook in topbar/topbar-mobile handles it

  // Fetch REAL current class from Supabase
  useEffect(() => {
    const fetchCurrentClass = async () => {
      if (!session?.personId) return;
      
      const supabase = createClient();
      const now = new Date();
      const dayOfWeek = now.getDay();
      const currentTime = now.toTimeString().split(' ')[0];
      const today = now.toISOString().split('T')[0];
      
      try {
        // Real schema: teacher_schedules + periods + classes/grades/sections.
        const { data: schedules } = await supabase
          .from('teacher_schedules')
          .select(`
            id, day_of_week, class_id, section_id, period_id,
            periods!inner ( period_number, starts_at, ends_at, day_templates!inner ( day_of_week ) ),
            classes!inner ( name, grades!inner ( name ) ),
            sections!inner ( name )
          `)
          .eq('teacher_profile_id', String(session.personId))
          .or(`day_of_week.is.null,day_of_week.eq.${dayOfWeek}`)
          .eq('is_active', true);

        if (!schedules || schedules.length === 0) {
          setCurrentClass(null);
          return;
        }

        const todays = (schedules as any[]).filter((s) => {
          if (s.day_of_week !== null && s.day_of_week !== undefined) return s.day_of_week === dayOfWeek;
          const td = s.periods?.day_templates?.day_of_week;
          return td === null || td === undefined || td === dayOfWeek;
        });

        const current: any = todays.find((s) => {
          const p = s.periods;
          return currentTime >= p.starts_at && currentTime < p.ends_at;
        });

        if (!current) {
          setCurrentClass(null);
          return;
        }

        const period = current.periods;
        const gradeName = current.classes?.grades?.name ?? '';
        const sectionName = current.sections?.name ?? '';

        // Optional: fetch attendance row for this period to populate counts.
        const { data: scanSession } = (await supabase
          .from('attendance_sessions')
          .select('present_count, expected_count')
          .eq('started_by', String(session.personId))
          .eq('attendance_date', today)
          .eq('class_id', current.class_id)
          .eq('section_id', current.section_id)
          .eq('period_id', current.period_id)
          .maybeSingle()) as any;

        const classData: CurrentClass = {
          id: String(current.id),
          title: `${gradeName} ${sectionName}`.trim(),
          titleAr: `${gradeName} ${sectionName}`.trim(),
          startTime: String(period.starts_at).slice(0, 5),
          endTime: String(period.ends_at).slice(0, 5),
          room: '',
          attendanceCount: scanSession?.present_count ?? 0,
          totalStudents: scanSession?.expected_count ?? 0,
        };
        setCurrentClass(classData);
      } catch (error) {
        console.error('Error fetching current class:', error);
        setCurrentClass(null);
      }
    };
    
    fetchCurrentClass();
    
    // Refresh every 5 minutes (class periods are typically 40-50min)
    const interval = setInterval(fetchCurrentClass, 300000);
    return () => clearInterval(interval);
  }, [session?.personId]);

  // PERFORMANCE FIX: Don't block rendering while auth loads
  // Always render children immediately so Next.js loading.tsx / Suspense work
  // The useEffect above handles redirect to login if not authenticated
  const shouldRenderShell = isAuthenticated && !isLoading;
  
  // If it's a fullscreen page (wizard), render without shell
  if (isFullscreenPage) {
    return <>{children}</>;
  }
  
  // If auth is still loading, show loading state WITH shell structure
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }
  
  // If not authenticated after loading, render children (will redirect to login)
  if (!shouldRenderShell) {
    return <>{children}</>;
  }

  // Role-specific bottom nav items
  const getBottomNavItems = () => {
    // Principal/Vice Principal - monitoring focused
    if (userRole === 'principal') {
      return [
        {
          id: 'dashboard',
          label: t.nav.dashboard,
          labelAr: t.nav.dashboard,
          icon: Home,
          href: '/dashboard',
        },
        {
          id: 'find-student',
          label: t.nav.findStudent,
          labelAr: t.nav.findStudent,
          icon: Search,
          href: '/dashboard/find-student',
        },
        {
          id: 'analytics',
          label: 'Analytics',
          labelAr: 'التحليلات',
          icon: BarChart3,
          href: '/dashboard/analytics',
        },
        {
          id: 'settings',
          label: t.nav.settings,
          labelAr: t.nav.settings,
          icon: Settings,
          href: '/dashboard/settings',
        },
      ];
    }

    // Student Affairs - QR printing focused
    if (userRole === 'student_affairs') {
      return [
        {
          id: 'dashboard',
          label: 'QR Printing',
          labelAr: 'طباعة QR',
          icon: Home,
          href: '/dashboard',
        },
        {
          id: 'students',
          label: t.nav.students,
          labelAr: t.nav.students,
          icon: Users,
          href: '/dashboard/find-student',
        },
        {
          id: 'settings',
          label: t.nav.settings,
          labelAr: t.nav.settings,
          icon: Settings,
          href: '/dashboard/settings',
        },
      ];
    }

    // Attendance Officer - attendance focused
    if (userRole === 'attendance_officer') {
      return [
        {
          id: 'dashboard',
          label: 'Attendance',
          labelAr: 'الحضور',
          icon: Home,
          href: '/dashboard/attendance-officer',
        },
        {
          id: 'students',
          label: t.nav.students,
          labelAr: t.nav.students,
          icon: Users,
          href: '/dashboard/find-student',
        },
        {
          id: 'settings',
          label: t.nav.settings,
          labelAr: t.nav.settings,
          icon: Settings,
          href: '/dashboard/settings',
        },
      ];
    }

    // Teacher (default) - full feature access
    return [
      {
        id: 'dashboard',
        label: t.nav.dashboard,
        labelAr: t.nav.dashboard,
        icon: Home,
        href: '/dashboard',
      },
      {
        id: 'exits',
        label: t.nav.exits,
        labelAr: t.nav.exits,
        icon: LogOut,
        href: '/dashboard/exits',
      },
      {
        id: 'behavior',
        label: t.nav.behavior,
        labelAr: t.nav.behavior,
        icon: Flag,
        href: '/dashboard/behavior',
      },
      {
        id: 'history',
        label: t.nav.history,
        labelAr: t.nav.history,
        icon: History,
        href: '/dashboard/history',
      },
    ];
  };

  const bottomNavItems = getBottomNavItems();

  // Role-specific elevated nav item (mobile FAB)
  const getElevatedNavItem = () => {
    // All roles - no elevated action needed anymore
    return undefined;
  };

  const elevatedNavItem = getElevatedNavItem();

  const userProfile: UserProfile = {
    id: user?.id || '1',
    name: user?.name || 'User',
    nameAr: user?.nameAr || 'مستخدم',
    role: user?.role || 'Teacher',
    roleAr: user?.roleAr || 'معلم',
  };

  // Render with shell (auth is ready)
  return (
    <AppShell
      sections={sections}
      bottomNavItems={bottomNavItems}
      elevatedNavItem={elevatedNavItem}
      user={userProfile}
      currentClass={currentClass}
      onTakeAttendance={() => router.push('/dashboard/attendance')}
      onSettingsOpen={() => router.push('/dashboard/settings')}
      onProfileOpen={() => console.log('Profile opened')}
      onLogout={logout}
      onHelpOpen={() => router.push('/dashboard/help')}
      onElevatedClick={() => router.push('/dashboard')}
    >
      {children}
    </AppShell>
  );
}
