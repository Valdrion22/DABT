"use client";

import { useState, useEffect, useMemo } from "react";
import { Home, LogOut, History, ScanLine, Settings, HelpCircle, Users, Shield, Calendar, FileText, Search, BarChart3, Flag } from 'lucide-react';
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
  const { t } = useTranslation();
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
    
    const role = user?.role ? roleMapping[user.role.toLowerCase()] || 'teacher' : 'teacher';
    const config = getNavigationByRole(role);
    
    return { userRole: role, navigationConfig: config };
  }, [user?.role]); // Only recompute when user.role changes

  // Map navigation config to NavSection format for AppShell
  const sections: NavSection[] = useMemo(() => {
    const iconMap: Record<string, any> = {
      'LayoutDashboard': Home,
      'LogOut': LogOut,
      'History': History,
      'ScanLine': ScanLine,
      'Settings': Settings,
      'HelpCircle': HelpCircle,
      'Users': Users,
      'Search': Search,
      'Calendar': Calendar,
      'Flag': Flag,
      'BarChart3': BarChart3,
      'FileText': FileText,
    };

    return navigationConfig.sections.map(section => ({
      id: section.id,
      label: section.title,
      labelAr: section.title, // TODO: Add Arabic translations
      items: section.items.map(item => {
        const iconName = item.icon.name || 'Home';
        return {
          id: item.href.split('/').pop() || item.label.toLowerCase().replace(/\s+/g, '-'),
          label: item.label,
          labelAr: item.label, // TODO: Add Arabic translations
          icon: iconMap[iconName] || Home,
          href: item.href,
        };
      }),
    }));
  }, [navigationConfig]);

  // Check if current page is a wizard or scanner (full-screen, no shell) - BEFORE any conditional returns
  const isFullscreenPage = pathname?.includes('/new') || 
                           pathname?.includes('/wizard') ||
                           pathname?.includes('/scanner');

  // CRITICAL: Redirect to login if not authenticated (but don't block rendering)
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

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
        // Get teacher's current class
        const { data: classSessions } = await supabase
          .from('class_sessions')
          .select(`
            id,
            subject,
            grade,
            section,
            room,
            schedule_templates!inner (
              period_number,
              start_time,
              end_time
            )
          `)
          .eq('teacher_id', session.personId)
          .eq('day_of_week', dayOfWeek)
          .eq('is_active', true);
        
        if (!classSessions || classSessions.length === 0) {
          setCurrentClass(null);
          return;
        }
        
        // Find the class that's currently in session
        const current = classSessions.find((cls: any) => {
          const template = cls.schedule_templates;
          return currentTime >= template.start_time && currentTime < template.end_time;
        }) as any;
        
        if (!current) {
          setCurrentClass(null);
          return;
        }
        
        // Get attendance data for this class
        const { data: scanSession } = (await supabase
          .from('scan_sessions')
          .select('present_count, absent_count, late_count, total_students')
          .eq('teacher_id', session.personId)
          .eq('session_date', today)
          .eq('grade', current.grade)
          .eq('section', current.section)
          .eq('period_number', current.schedule_templates.period_number)
          .maybeSingle()) as any;
        
        const template = current.schedule_templates;
        setCurrentClass({
          id: String(current.id),
          title: `Grade ${current.grade}${current.section}`,
          titleAr: `الصف ${current.grade}${current.section}`,
          startTime: template.start_time.slice(0, 5),
          endTime: template.end_time.slice(0, 5),
          room: current.room || '',
          attendanceCount: scanSession 
            ? (scanSession.present_count || 0) + (scanSession.absent_count || 0) + (scanSession.late_count || 0)
            : 0,
          totalStudents: scanSession?.total_students || 0,
        });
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
  
  // If it's a fullscreen page (wizard/scanner), render without shell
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
          href: '/dashboard/principal/analytics',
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
          href: '/dashboard/student-affairs',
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
    // Principal - no elevated action (view-only)
    if (userRole === 'principal') {
      return undefined;
    }

    // Student Affairs - no scanner needed
    if (userRole === 'student_affairs') {
      return undefined;
    }

    // Attendance Officer - no scanner needed
    if (userRole === 'attendance_officer') {
      return undefined;
    }

    // Teacher - scanner for attendance/exits
    return {
      id: 'scanner',
      label: t.nav.scanner,
      labelAr: t.nav.scanner,
      icon: ScanLine,
      href: '/dashboard/scanner',
    };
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
      onTakeAttendance={() => router.push('/dashboard/attendance/scanner')}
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
