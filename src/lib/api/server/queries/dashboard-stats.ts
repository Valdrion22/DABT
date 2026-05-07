'use server';

/**
 * Dashboard Statistics Queries
 * Real-time statistics for dashboards
 */

import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { cache } from 'react';
import { cachedDashboardStats } from '@/lib/cache/supabase-turso-adapter';

/**
 * Get teacher dashboard statistics
 * OPTIMIZED: Runs all queries in parallel using Promise.all
 */
export const getTeacherDashboardStats = cache(async (schoolId?: string) => {
  try {
    const supabase = await createClient();
    
    // Use provided schoolId or fetch it
    const resolvedSchoolId = schoolId || await getUserSchoolId();
    
    if (!resolvedSchoolId) {
      return { data: null, error: 'Unauthorized' };
    }

    // Wrap in Turso cache (5 min TTL for dashboard stats)
    return cachedDashboardStats(
      resolvedSchoolId,
      'teacher_dashboard_stats',
      async () => {
        // Get current user - SECURITY FIX: Use getUser() instead of getSession()
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (!user || userError) {
          return { data: null, error: 'Unauthorized' };
        }
        
        // Get teacher info from users table
        const { data: teacher } = await (supabase
          .from('profiles') as any)
          .select('id, person_id, role')
          .eq('auth_user_id', user.id)
          .eq('school_id', resolvedSchoolId)
          .single();
        
        if (!teacher) {
          return { data: null, error: 'Teacher not found' };
        }
        
        // Verify user is a teacher
        if (teacher.role !== 'teacher') {
          return { data: null, error: 'User is not a teacher' };
        }
        
        // Get today's date range
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0)).toISOString();
        const endOfDay = new Date(today.setHours(23, 59, 59, 999)).toISOString();
        
        // RUN ALL QUERIES IN PARALLEL - This is the key optimization!
        const [
          { count: totalStudents },
          { count: attendanceToday },
          { count: pendingIncidents },
          { count: pendingExits }
        ] = await Promise.all([
          // Get total students in teacher's classes
          supabase
            .from('students')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', resolvedSchoolId)
            .eq('is_active', true),
          
          // Get today's attendance count
          supabase
            .from('attendance_records')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', resolvedSchoolId)
            .gte('scanned_at', startOfDay)
            .lte('scanned_at', endOfDay),
          
          // Get pending behavior incidents
          supabase
            .from('behavior_records')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', resolvedSchoolId)
            .eq('resolution_status', 'pending'),
          
          // Get pending exit requests
          supabase
            .from('exit_requests')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', resolvedSchoolId)
            .eq('status', 'pending')
        ]);
        
        // Get today's attendance summary for accurate stats
        const { data: attendanceSummary } = await supabase
          .from('attendance_daily_summary')
          .select('computed_status')
          .eq('school_id', resolvedSchoolId)
          .eq('date', today.toISOString().split('T')[0]);
        
        // Count present, late, absent, excused from summary
        const presentCount = attendanceSummary?.filter(s => s.computed_status === 'present').length || 0;
        const lateCount = attendanceSummary?.filter(s => s.computed_status === 'late').length || 0;
        const absentCount = attendanceSummary?.filter(s => s.computed_status === 'absent').length || 0;
        const excusedCount = attendanceSummary?.filter(s => s.computed_status === 'excused').length || 0;
        
        // Calculate attendance rate (present + late) / total
        const attendedCount = presentCount + lateCount;
        const attendanceRate = totalStudents && totalStudents > 0
          ? Math.round(attendedCount / totalStudents * 100)
          : 0;
        
        return {
          data: {
            totalStudents: totalStudents || 0,
            attendanceToday: attendedCount,
            presentToday: presentCount,
            lateToday: lateCount,
            absentToday: absentCount,
            excusedToday: excusedCount,
            attendanceRate,
            pendingIncidents: pendingIncidents || 0,
            pendingExits: pendingExits || 0,
          },
          error: null,
        };
      },
      300 // 5 min cache
    );
  } catch (error) {

    console.error('Error fetching teacher dashboard stats:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * Get principal dashboard statistics
 * OPTIMIZED: Runs all queries in parallel using Promise.all
 */
export const getPrincipalDashboardStats = cache(async (schoolId?: string) => {
  try {
    const supabase = await createClient();
    
    // Use provided schoolId or fetch it
    const resolvedSchoolId = schoolId || await getUserSchoolId();
    
    if (!resolvedSchoolId) {
      return { data: null, error: 'Unauthorized' };
    }

    // Wrap in Turso cache (5 min TTL for dashboard stats)
    return cachedDashboardStats(
      resolvedSchoolId,
      'principal_dashboard_stats',
      async () => {
        // Get today's date range
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0)).toISOString();
        const endOfDay = new Date(today.setHours(23, 59, 59, 999)).toISOString();
        
        // RUN ALL QUERIES IN PARALLEL - This is the key optimization!
        const [
          { count: totalStudents },
          { count: totalTeachers },
          { count: presentToday },
          { count: lateToday },
          { count: incidentsToday },
          { count: pendingExits },
          { count: activeExits },
          { count: highRiskStudents }
        ] = await Promise.all([
          // Get total students
          supabase
            .from('students')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', resolvedSchoolId)
            .eq('is_active', true),
          
          // Get total teachers
          supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', resolvedSchoolId)
            .eq('active_role', 'teacher')
            .eq('is_active', true),
          
          // Get today's attendance
          supabase
            .from('attendance_records')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', resolvedSchoolId)
            .eq('status', 'present')
            .gte('scanned_at', startOfDay)
            .lte('scanned_at', endOfDay),
          
          // Get today's late arrivals
          supabase
            .from('attendance_records')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', resolvedSchoolId)
            .eq('status', 'late')
            .gte('scanned_at', startOfDay)
            .lte('scanned_at', endOfDay),
          
          // Get today's behavior incidents
          supabase
            .from('behavior_records')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', resolvedSchoolId)
            .gte('incident_time', startOfDay)
            .lte('incident_time', endOfDay),
          
          // Get pending exit requests
          supabase
            .from('exit_requests')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', resolvedSchoolId)
            .eq('status', 'pending'),
          
          // Get active exit requests (approved but not returned)
          supabase
            .from('exit_requests')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', resolvedSchoolId)
            .eq('status', 'approved'),
          
          // Get high-risk students
          supabase
            .from('students')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', resolvedSchoolId)
            .eq('is_active', true)
            .gte('risk_score', 0.5)
        ]);
        
        // Get today's attendance summary for accurate counts
        const { data: attendanceSummary } = await supabase
          .from('attendance_daily_summary')
          .select('computed_status')
          .eq('school_id', resolvedSchoolId)
          .eq('date', today.toISOString().split('T')[0]);
        
        // Count from summary if available, otherwise use attendance_logs
        const summaryPresentCount = attendanceSummary?.filter(s => s.computed_status === 'present').length || 0;
        const summaryLateCount = attendanceSummary?.filter(s => s.computed_status === 'late').length || 0;
        const summaryAbsentCount = attendanceSummary?.filter(s => s.computed_status === 'absent').length || 0;
        const summaryExcusedCount = attendanceSummary?.filter(s => s.computed_status === 'excused').length || 0;
        
        // Use summary if available, otherwise fallback to logs
        const finalPresentCount = attendanceSummary && attendanceSummary.length > 0 ? summaryPresentCount : (presentToday || 0);
        const finalLateCount = attendanceSummary && attendanceSummary.length > 0 ? summaryLateCount : (lateToday || 0);
        const finalAbsentCount = attendanceSummary && attendanceSummary.length > 0 ? summaryAbsentCount : Math.max(0, (totalStudents || 0) - (presentToday || 0) - (lateToday || 0));
        const finalExcusedCount = attendanceSummary && attendanceSummary.length > 0 ? summaryExcusedCount : 0;
        
        // Calculate attendance rate (present + late) / total
        const attendedCount = finalPresentCount + finalLateCount;
        const attendanceRate = totalStudents && totalStudents > 0
          ? Math.round(attendedCount / totalStudents * 100)
          : 0;
        
        return {
          data: {
            totalStudents: totalStudents || 0,
            totalTeachers: totalTeachers || 0,
            presentToday: finalPresentCount,
            absentToday: finalAbsentCount,
            lateToday: finalLateCount,
            excusedToday: finalExcusedCount,
            attendanceRate,
            incidentsToday: incidentsToday || 0,
            pendingExits: pendingExits || 0,
            activeExits: activeExits || 0,
            highRiskStudents: highRiskStudents || 0,
          },
          error: null,
        };
      },
      300 // 5 min cache
    );
  } catch (error) {

    console.error('Error fetching principal dashboard stats:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * Get attendance statistics for a date range
 */
export async function getAttendanceStats(startDate: string, endDate: string, schoolId?: string) {
  try {
    const supabase = await createClient();
    
    // Use provided schoolId or fetch it
    const resolvedSchoolId = schoolId || await getUserSchoolId();
    
    if (!resolvedSchoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const { data, error } = await supabase
      .from('attendance_records')
      .select('status, scanned_at')
      .eq('school_id', resolvedSchoolId)
      .gte('scanned_at', startDate)
      .lte('scanned_at', endDate);
    
    if (error) {
      return { data: null, error: error.message };
    }
    
    // Group by date and status
    const stats = data.reduce((acc: any, log: any) => {
      const date = log.scanned_at.split('T')[0];
      if (!acc[date]) {
        acc[date] = { present: 0, absent: 0, late: 0, excused: 0 };
      }
      acc[date][log.status] = (acc[date][log.status] || 0) + 1;
      return acc;
    }, {});
    
    return { data: stats, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Get behavior incident statistics
 */
export const getBehaviorStats = cache(async (schoolId?: string) => {
  try {
    const supabase = await createClient();
    
    // Use provided schoolId or fetch it
    const resolvedSchoolId = schoolId || await getUserSchoolId();
    
    if (!resolvedSchoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    // Get last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const { data, error } = await supabase
      .from('behavior_records')
      .select('severity_level, incident_time, resolution_status')
      .eq('school_id', resolvedSchoolId)
      .gte('incident_time', thirtyDaysAgo.toISOString());
    
    if (error) {
      return { data: null, error: error.message };
    }
    
    // Count by severity
    const bySeverity = data.reduce((acc: any, incident: any) => {
      acc[String(incident.severity_level)] = (acc[String(incident.severity_level)] || 0) + 1;
      return acc;
    }, {});
    
    // Count by status
    const byStatus = data.reduce((acc: any, incident: any) => {
      acc[String(incident.resolution_status)] = (acc[String(incident.resolution_status)] || 0) + 1;
      return acc;
    }, {});
    
    return {
      data: {
        total: data.length,
        bySeverity,
        byStatus,
      },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * Get recent activity for dashboard
 * OPTIMIZED: Runs all queries in parallel using Promise.all
 */
export async function getRecentActivity(limit: number = 10, schoolId?: string) {
  try {
    const supabase = await createClient();
    
    // Use provided schoolId or fetch it
    const resolvedSchoolId = schoolId || await getUserSchoolId();
    
    if (!resolvedSchoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    // RUN ALL QUERIES IN PARALLEL
    const [
      { data: attendance },
      { data: behavior },
      { data: exits }
    ] = await Promise.all([
      // Get recent attendance logs
      supabase
        .from('attendance_records')
        .select('*, students(full_name_ar)')
        .eq('school_id', resolvedSchoolId)
        .order('scanned_at', { ascending: false })
        .limit(limit),
      
      // Get recent behavior incidents
      supabase
        .from('behavior_records')
        .select('*, students(full_name_ar)')
        .eq('school_id', resolvedSchoolId)
        .order('incident_time', { ascending: false })
        .limit(limit),
      
      // Get recent exit requests
      supabase
        .from('exit_requests')
        .select('*, students(full_name_ar)')
        .eq('school_id', resolvedSchoolId)
        .order('requested_at', { ascending: false })
        .limit(limit)
    ]);
    
    // Combine and sort by timestamp
    const activities = [
      ...(attendance || []).map((a: any) => ({
        type: 'attendance',
        timestamp: a.scanned_at,
        student: a.students?.full_name_ar,
        data: a,
      })),
      ...(behavior || []).map((b: any) => ({
        type: 'behavior',
        timestamp: b.incident_time,
        student: b.students?.full_name_ar,
        data: b,
      })),
      ...(exits || []).map((e: any) => ({
        type: 'exit',
        timestamp: e.requested_at,
        student: e.students?.full_name_ar,
        data: e,
      })),
    ].sort((a, b) => new Date(String(b.timestamp)).getTime() - new Date(String(a.timestamp)).getTime())
      .slice(0, limit);
    
    return { data: activities, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
