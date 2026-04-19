/**
 * Intelligence Service
 * Replaces NestJS intelligence service
 * Handles risk scoring, briefings, and analytics
 * @server-only
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/utils/logger';

export class IntelligenceService {
  /**
   * Get morning briefing for principal
   */
  static async getMorningBriefing(schoolId: number) {
    const supabase: any = await createClient();

    try {
      const { data, error } = await supabase.rpc('get_morning_briefing', {
        p_school_id: schoolId,
      });

      if (error) throw error;

      return data;
    } catch (error) {
      logger.error('Morning briefing error:', error);
      throw error;
    }
  }

  /**
   * Get at-risk students
   */
  static async getAtRiskStudents(schoolId: number, threshold = 0.5) {
    const supabase: any = await createClient();

    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('school_id', schoolId)
      .gte('risk_score', threshold)
      .order('risk_score', { ascending: false })
      .limit(10);

    if (error) {
      logger.error('At-risk students error:', error);
      return [];
    }

    return data || [];
  }

  /**
   * Calculate and update risk score for a student
   */
  static async updateRiskScore(personId: number) {
    const supabase: any = await createClient();

    try {
      const { data, error } = await supabase.rpc('calculate_risk_score', {
        student_person_id: personId,
      });

      if (error) throw error;

      // Update student record
      await supabase
        .from('students')
        .update({ risk_score: data })
        .eq('person_id', personId);

      return data;
    } catch (error) {
      logger.error('Risk score update error:', error);
      return null;
    }
  }

  /**
   * Get student timeline (reconstruction)
   */
  static async getStudentTimeline(
    personId: number,
    startDate: Date,
    endDate: Date
  ) {
    const supabase: any = await createClient();

    const { data, error } = await supabase
      .from('scan_events')
      .select('*')
      .eq('person_id', personId)
      .gte('timestamp', startDate.toISOString())
      .lte('timestamp', endDate.toISOString())
      .order('timestamp', { ascending: true });

    if (error) {
      logger.error('Timeline error:', error);
      return [];
    }

    return data || [];
  }

  /**
   * Get absence report
   */
  static async getAbsenceReport(schoolId: number, date: Date) {
    const supabase: any = await createClient();

    // Get all students
    const { data: students } = await supabase
      .from('students')
      .select('*')
      .eq('school_id', schoolId)
      .eq('active', true);

    if (!students) return [];

    // Get scans for the date
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const { data: scans } = await supabase
      .from('scan_events')
      .select('person_id')
      .eq('school_id', schoolId)
      .gte('timestamp', startOfDay.toISOString())
      .lte('timestamp', endOfDay.toISOString());

    const scannedPersonIds = new Set(scans?.map((s: any) => s.person_id) || []);

    // Find absent students
    const absentStudents = students.filter(
      (student: any) => !scannedPersonIds.has(student.person_id)
    );

    return absentStudents;
  }

  /**
   * Get dashboard statistics
   */
  static async getDashboardStats(schoolId: number) {
    const supabase: any = await createClient();

    try {
      // Get today's attendance rate
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [studentsResult, scansResult, exitsResult, behaviorResult] =
        await Promise.all([
          supabase
            .from('students')
            .select('id', { count: 'exact' })
            .eq('school_id', schoolId)
            .eq('active', true),

          supabase
            .from('scan_events')
            .select('person_id')
            .eq('school_id', schoolId)
            .gte('timestamp', today.toISOString()),

          supabase
            .from('exit_requests')
            .select('id', { count: 'exact' })
            .eq('school_id', schoolId)
            .eq('status', 'pending'),

          supabase
            .from('behavior_incidents')
            .select('id', { count: 'exact' })
            .eq('school_id', schoolId)
            .neq('resolution_status', 'resolved'),
        ]);

      const totalStudents = studentsResult.count || 0;
      const uniqueScans = new Set(scansResult.data?.map((s: any) => s.person_id) || []);
      const attendanceRate =
        totalStudents > 0
          ? Math.round((uniqueScans.size / totalStudents) * 100)
          : 0;

      return {
        total_students: totalStudents,
        present_today: uniqueScans.size,
        attendance_rate: attendanceRate,
        pending_exits: exitsResult.count || 0,
        active_incidents: behaviorResult.count || 0,
      };
    } catch (error) {
      logger.error('Dashboard stats error:', error);
      throw error;
    }
  }
}
