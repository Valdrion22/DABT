/**
 * Dashboard Data Hook
 * Centralized data fetching and state management for dashboard
 * 
 * Benefits:
 * - Separates data concerns from presentation
 * - Uses real API calls via apiService
 * - Testable in isolation
 * - Reusable across components
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import type { DashboardData } from '@/lib/types/dashboard';
import { unifiedApiService } from '@/lib/services/unified-api.service';
import { useAuth } from '@/lib/contexts/auth-context';
import { ShieldAlert, Clock, QrCode, ScanLine, Users, Search, FileText, Settings } from 'lucide-react';

// Static quick links (UI constants)
const QUICK_LINKS = [
  { title: 'Print Codes', icon: QrCode },
  { title: 'Exit Scanner', icon: ScanLine },
  { title: 'Students', icon: Users },
  { title: 'Where is Student', icon: Search },
  { title: 'Reports', icon: FileText },
  { title: 'Settings', icon: Settings },
];

interface UseDashboardDataOptions {
  /** Auto-refresh interval in milliseconds (0 = disabled) */
  refreshInterval?: number;
}

interface UseDashboardDataReturn {
  /** Dashboard data */
  data: Partial<DashboardData> | null;
  /** Loading state */
  isLoading: boolean;
  /** Error state */
  error: Error | null;
  /** Manually refresh data */
  refresh: () => Promise<void>;
}

/**
 * Hook for fetching and managing dashboard data
 * 
 * @example
 * ```tsx
 * function DashboardPage() {
 *   const { data, isLoading, error, refresh } = useDashboardData({
 *     refreshInterval: 60000, // Refresh every minute
 *   });
 * 
 *   if (isLoading) return <LoadingSpinner />;
 *   if (error) return <ErrorMessage error={error} />;
 * 
 *   return <Dashboard data={data} onRefresh={refresh} />;
 * }
 * ```
 */
export function useDashboardData(
  options: UseDashboardDataOptions = {}
): UseDashboardDataReturn {
  const { refreshInterval = 0 } = options;
  const { session } = useAuth();

  const [data, setData] = useState<Partial<DashboardData> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Wrap fetchData in useCallback to prevent stale closures
  const fetchData = useCallback(async () => {
    if (!session?.schoolId) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Fetch all data in parallel
      const [stats, recentActivity, weeklyStats] = await Promise.all([
        unifiedApiService.getDashboardStats(session.schoolId),
        unifiedApiService.getRecentActivity(session.schoolId, 4),
        unifiedApiService.getWeeklyStats(session.schoolId),
      ]);

      // TODO: Fetch schedule when available
      // const schedule = await apiService.getTeacherSchedule(session.userId, today);

      // Build dashboard data
      const dashboardData: Partial<DashboardData> = {
        teacher: {
          name: 'Teacher', // TODO: Get from user profile
          role: 'Teacher',
          greeting: getGreeting(),
        },
        currentClass: {
          nameArabic: 'اللغة العربية — الصف ١٠-٧',
          startTime: '16:45',
          endTime: '18:15',
          room: 'Room 207',
          markedStudents: stats.present_today,
          totalStudents: stats.total_students,
        },
        stats: {
          classesToday: 8, // TODO: Get from schedule
          studentsMarked: stats.present_today,
          totalStudents: stats.total_students,
          attendanceRate: stats.attendance_rate,
        },
        quickLinks: QUICK_LINKS,
        kpis: [
          {
            title: 'Attendance Rate',
            value: `${stats.attendance_rate.toFixed(1)}%`,
            note: '+2.1% from yesterday',
            accent: 'success' as const,
            trend: 'up' as const,
          },
          {
            title: 'Students Marked',
            value: `${stats.present_today}`,
            note: `${stats.absent_today} students still pending`,
            accent: 'primary' as const,
          },
          {
            title: 'Classes Today',
            value: '8',
            note: '2 completed',
            accent: 'info' as const,
          },
          {
            title: 'Needs Attention',
            value: `${stats.absent_today}`,
            note: 'Immediate review required',
            accent: 'warning' as const,
            trend: 'down' as const,
          },
        ],
        schedule: [], // TODO: Use real schedule data
        activities: recentActivity.map((activity, index) => ({
          id: `activity-${index}`,
          name: activity.name,
          time: activity.time,
          status: 'Scanned in',
        })),
        alerts: [
          {
            id: 'unmarked-students',
            title: `${stats.absent_today} students unmarked`,
            note: 'Current class still needs attendance confirmation.',
            severity: 'warning' as const,
          },
          {
            id: 'next-class',
            title: 'Next class starting soon',
            note: 'Arabic class starts at 18:30 in Room 207.',
            severity: 'info' as const,
          },
        ],
        needsAttention: [
          {
            id: 'unmarked',
            title: `${stats.absent_today} Unmarked Students`,
            description: 'Attendance still missing for active class.',
            severity: 'warning' as const,
            icon: ShieldAlert,
          },
          {
            id: 'late-arrivals',
            title: `${stats.late_today} Late Arrivals`,
            description: 'Review late entry reasons before closing day.',
            severity: 'error' as const,
            icon: Clock,
          },
        ],
        weeklySnapshot: {
          attendanceAvg: weeklyStats.attendance_avg,
          lateArrivals: weeklyStats.late_arrivals,
          absences: weeklyStats.absences,
          dailyData: weeklyStats.daily_data.map((day, index) => ({
            id: `day-${index}`,
            value: day.this_week,
            label: day.day,
            fullLabel: getDayName(day.day),
          })),
        },
      };

      setData(dashboardData);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch dashboard data'));
    } finally {
      setIsLoading(false);
    }
  }, [session?.schoolId]);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh with proper cleanup
  useEffect(() => {
    if (refreshInterval > 0) {
      const interval = setInterval(fetchData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [refreshInterval, fetchData]);

  return {
    data,
    isLoading,
    error,
    refresh: fetchData,
  };
}

/**
 * Helper function to determine greeting based on time of day
 */
function getGreeting(): 'morning' | 'afternoon' | 'evening' {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

/**
 * Helper function to get full day name from abbreviation
 */
function getDayName(abbr: string): string {
  const days: Record<string, string> = {
    'S': 'Sunday',
    'M': 'Monday',
    'T': 'Tuesday',
    'W': 'Wednesday',
    'F': 'Friday',
  };
  return days[abbr] || abbr;
}
