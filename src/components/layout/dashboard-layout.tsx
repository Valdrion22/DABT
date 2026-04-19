"use client";

import { useState, useEffect } from "react";
import { Home, LogOut, History, ScanLine, Settings, HelpCircle, Users, Shield, Calendar, FileText } from 'lucide-react';
import { AppShell } from '@/components/shell';
import type { NavSection, UserProfile, CurrentClass } from '@/components/shell';
import { useUser } from '@/lib/contexts/user-context';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/contexts/auth-context';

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
  const { session } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [notificationCount, setNotificationCount] = useState(0);
  const [currentClass, setCurrentClass] = useState<CurrentClass | null>(null);

  // Check if current page is a wizard (full-screen, no shell)
  const isWizardPage = pathname?.includes('/new') || pathname?.includes('/wizard');

  // Fetch REAL notification count from Supabase
  useEffect(() => {
    const fetchNotificationCount = async () => {
      if (!session?.personId || !session?.schoolId) return;
      
      const supabase = createClient();
      
      try {
        // Count pending exit requests and behavior incidents
        const [exitsResult, incidentsResult] = await Promise.all([
          supabase
            .from('exit_requests')
            .select('id', { count: 'exact', head: true })
            .eq('school_id', session.schoolId)
            .eq('status', 'pending'),
          
          supabase
            .from('behavior_incidents')
            .select('id', { count: 'exact', head: true })
            .eq('school_id', session.schoolId)
            .eq('resolution_status', 'pending'),
        ]);
        
        const totalCount = (exitsResult.count || 0) + (incidentsResult.count || 0);
        setNotificationCount(totalCount);
      } catch (error) {
        console.error('Error fetching notification count:', error);
      }
    };
    
    fetchNotificationCount();
    
    // Refresh every 2 minutes
    const interval = setInterval(fetchNotificationCount, 120000);
    return () => clearInterval(interval);
  }, [session?.personId, session?.schoolId]);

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
    
    // Refresh every minute to keep current class updated
    const interval = setInterval(fetchCurrentClass, 60000);
    return () => clearInterval(interval);
  }, [session?.personId]);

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

  // If it's a wizard page, render without shell (after all hooks)
  if (isWizardPage) {
    return <>{children}</>;
  }

  return (
    <AppShell
      sections={sections}
      bottomNavItems={bottomNavItems}
      elevatedNavItem={elevatedNavItem}
      user={userProfile}
      currentClass={currentClass}
      notificationCount={notificationCount}
      onTakeAttendance={() => router.push('/dashboard/attendance/scanner?class=10&section=A')}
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
