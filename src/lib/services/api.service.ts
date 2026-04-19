/**
 * API Service
 * Centralized API client for all backend communication
 * Replaces mock data with real Supabase queries
 * 
 * @deprecated This service is being phased out in favor of Server Actions and Server Queries
 * Use src/lib/actions/* and src/lib/queries/* instead
 */

import { createClient } from '@/lib/supabase/client';
import { logger } from '@/lib/utils/logger';
import type { SupabaseClient } from '@supabase/supabase-js';

// =====================================================
// TYPES
// =====================================================

export interface Student {
  id: number;
  person_id: number;
  school_id: string;
  class_id: number | null;
  student_id_number: string;
  full_name_ar: string;
  full_name_en: string | null;
  grade: number;
  section: string;
  gender: 'male' | 'female';
  date_of_birth: string | null;
  card_type: 'standard' | 'pulse';
  pulse_uuid: number | null;
  pulse_privileges: string[] | null;
  risk_score: number;
  risk_explanation_ar: string | null;
  risk_explanation_en: string | null;
  last_scan_at: string | null;
  attendance_status: 'present' | 'absent' | 'late' | 'excused' | null;
  active: boolean;
  is_active?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Teacher {
  id: number;
  person_id: number;
  school_id: string;
  user_id: string | null;
  full_name_ar: string;
  full_name_en: string | null;
  username: string | null;
  phone: string | null;
  role: string;
  subjects: string[] | null;
  active: boolean;
}

export interface Class {
  id: number;
  school_id: string;
  teacher_id: number | null;
  grade: number;
  section: string;
  name_ar: string | null;
  name_en: string | null;
  room: string | null;
  capacity: number | null;
  active: boolean;
}

export interface ScanSession {
  id: string;
  school_id: string;
  teacher_id: number;
  class_id: number | null;
  mode: 'attendance' | 'exit' | 'bus_checkin' | 'trust_verify';
  started_at: string;
  ended_at: string | null;
  total_scans: number;
  unique_students: number;
  location: string | null;
  device_info: any;
}

export interface ScanEvent {
  id: string;
  session_id: string | null;
  person_id: number;
  school_id: string;
  student_id: number | null;
  scanner_location: string;
  timestamp: string;
  card_type: 'standard' | 'pulse';
  pulse_privileges: string[] | null;
  hmac_valid: boolean;
  epoch: number | null;
}

export interface BehaviorIncident {
  id: string;
  school_id: string;
  student_id: number;
  teacher_id: number;
  class_id: number | null;
  violation_type: string;
  violation_category: 'classroom' | 'general' | 'safety' | 'assembly' | 'yard';
  custom_violation: string | null;
  details: string | null;
  period_number: number | null;
  subject: string | null;
  room: string | null;
  timestamp: string;
  severity_level: 'level_1' | 'level_2' | 'level_3';
  status: 'logged' | 'shared' | 'pending_decision' | 'resolved';
  parent_notified: boolean;
  created_at: string;
}

export interface ExitRequest {
  id: string;
  school_id: string;
  student_id: number;
  teacher_id: number;
  destination_id: string;
  destination_custom: string | null;
  duration_minutes: number;
  requested_at: string;
  approved_at: string | null;
  expected_return_at: string | null;
  actual_return_at: string | null;
  status: 'pending' | 'approved' | 'returned' | 'overdue' | 'cancelled';
  notes: string | null;
}

export interface ExitDestination {
  id: string;
  school_id: string | null;
  name_en: string;
  name_ar: string;
  category: string;
  default_duration_minutes: number;
  requires_approval: boolean;
  max_concurrent_students: number;
  icon: string;
  color: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_students: number;
  present_today: number;
  absent_today: number;
  late_today: number;
  attendance_rate: number;
  pending_exits: number;
  active_incidents: number;
}

export interface ScheduleItem {
  id: string;
  time: string;
  label: string;
  subject: string;
  room: string;
  action: string;
  status: 'done' | 'active' | 'next' | 'upcoming';
  class_id: number | null;
  grade: number;
  section: string;
}

export interface ActivityItem {
  person_id: number;
  name: string;
  initials: string;
  time: string;
  color: string;
  bg: string;
  timestamp: string;
}

export interface AttendanceMetrics {
  student_id: number;
  last_7_days: boolean[];
  absence_count: number;
  late_count: number;
  attendance_rate: number;
  total_days: number;
}

export interface WeeklyStats {
  attendance_avg: number;
  late_arrivals: number;
  absences: number;
  daily_data: Array<{
    day: string;
    this_week: number;
    last_week: number;
  }>;
}

// =====================================================
// API SERVICE CLASS
// =====================================================

// Singleton client instance
const supabaseClient = createClient();

/**
 * API Service for Supabase operations
 * Uses singleton client to avoid creating multiple instances
 */
class ApiService {
  private get client(): SupabaseClient {
    return supabaseClient;
  }

  /**
   * Execute query with error handling
   */
  private async execute<T>(
    queryFn: (
      client: SupabaseClient
    ) => PromiseLike<{ data: T | null; error: any }>,
    _fallback?: T
  ): Promise<T> {
    const client = this.client;

    try {
      const { data, error } = await queryFn(client);

      if (error) {
        logger.error('API Error:', error);
        throw error;
      }

      return data as T;
    } catch (err) {
      logger.error('API Exception:', err);
      throw err;
    }
  }

  // =====================================================
  // STUDENTS
  // =====================================================

  /**
   * Get all students for a school
   */
  async getStudents(schoolId: string): Promise<Student[]> {
    return this.execute<Student[]>(
      (client) =>
        client
          .from('students')
          .select('*')
          .eq('school_id', schoolId)
          .eq('is_active', true)
          .order('full_name_ar'),
      []
    );
  }

  /**
   * Get students by class
   */
  async getStudentsByClass(
    schoolId: string,
    grade: number,
    section: string
  ): Promise<Student[]> {
    return this.execute<Student[]>(
      (client) =>
        client
          .from('students')
          .select('*')
          .eq('school_id', schoolId)
          .eq('grade', grade)
          .eq('section', section)
          .eq('is_active', true)
          .order('full_name_ar'),
      []
    );
  }

  /**
   * Get student by person_id
   */
  async getStudentByPersonId(personId: number): Promise<Student | null> {
    return this.execute<Student | null>(
      (client) =>
        client
          .from('students')
          .select('*')
          .eq('person_id', personId)
          .single(),
      null
    );
  }

  /**
   * Get student by ID
   */
  async getStudentById(id: number): Promise<Student | null> {
    return this.execute<Student | null>(
      (client) =>
        client
          .from('students')
          .select('*')
          .eq('id', id)
          .single(),
      null
    );
  }

  /**
   * Search students by name
   */
  async searchStudents(schoolId: string, query: string): Promise<Student[]> {
    return this.execute<Student[]>(
      (client) =>
        client
          .from('students')
          .select('*')
          .eq('school_id', schoolId)
          .eq('is_active', true)
          .or(`full_name_ar.ilike.%${query}%,full_name_en.ilike.%${query}%`)
          .order('full_name_ar')
          .limit(50),
      []
    );
  }

  /**
   * Get students with Pulse cards
   */
  async getPulseCardStudents(schoolId: string): Promise<Student[]> {
    return this.execute<Student[]>(
      (client) =>
        client
          .from('students')
          .select('*')
          .eq('school_id', schoolId)
          .eq('card_type', 'pulse')
          .eq('is_active', true)
          .order('full_name_ar'),
      []
    );
  }

  // =====================================================
  // CLASSES
  // =====================================================

  /**
   * Get all classes for a school
   */
  async getClasses(schoolId: string): Promise<Class[]> {
    return this.execute<Class[]>(
      (client) =>
        client
          .from('classes')
          .select('*')
          .eq('school_id', schoolId)
          .eq('active', true)
          .order('grade')
          .order('section'),
      []
    );
  }

  /**
   * Get class by ID
   */
  async getClassById(id: number): Promise<Class | null> {
    return this.execute<Class | null>(
      (client) =>
        client
          .from('classes')
          .select('*')
          .eq('id', id)
          .single(),
      null
    );
  }

  // =====================================================
  // ATTENDANCE & SCANNING
  // =====================================================

  /**
   * Create scan session
   */
  async createScanSession(session: {
    school_id: string;
    teacher_id: number;
    class_id?: number;
    mode: 'attendance' | 'exit' | 'bus_checkin' | 'trust_verify';
    location?: string;
    device_info?: any;
  }): Promise<ScanSession> {
    return this.execute<ScanSession>(
      (client) =>
        client
          .from('scan_sessions')
          .insert({
            ...session,
            started_at: new Date().toISOString(),
          })
          .select()
          .single(),
      undefined
    );
  }

  /**
   * End scan session
   */
  async endScanSession(
    sessionId: string,
    stats: { total_scans: number; unique_students: number }
  ): Promise<void> {
    await this.execute<void>(
      (client) =>
        client
          .from('scan_sessions')
          .update({
            ended_at: new Date().toISOString(),
            ...stats,
          })
          .eq('id', sessionId),
      undefined
    );
  }

  /**
   * Save scan events (bulk)
   */
  async saveScanEvents(events: Array<{
    session_id: string;
    person_id: number;
    school_id: string;
    student_id?: number;
    scanner_location: string;
    timestamp?: string;
    card_type: 'standard' | 'pulse';
    pulse_privileges?: string[];
    hmac_valid?: boolean;
    epoch?: number;
  }>): Promise<ScanEvent[]> {
    const eventsWithDefaults = events.map(event => ({
      ...event,
      timestamp: event.timestamp || new Date().toISOString(),
      hmac_valid: event.hmac_valid ?? true,
    }));

    return this.execute<ScanEvent[]>(
      (client) =>
        client
          .from('scan_events')
          .insert(eventsWithDefaults)
          .select(),
      []
    );
  }

  /**
   * Get scan history for student
   */
  async getStudentScanHistory(
    studentId: number,
    limit: number = 50
  ): Promise<ScanEvent[]> {
    return this.execute<ScanEvent[]>(
      (client) =>
        client
          .from('scan_events')
          .select('*')
          .eq('student_id', studentId)
          .order('timestamp', { ascending: false })
          .limit(limit),
      []
    );
  }

  /**
   * Get today's attendance for a class
   */
  async getTodayAttendance(
    schoolId: string,
    grade: number,
    section: string
  ): Promise<{ student: Student; scans: ScanEvent[] }[]> {
    const today = new Date().toISOString().split('T')[0];
    
    const students = await this.getStudentsByClass(schoolId, grade, section);
    
    const scans = await this.execute<ScanEvent[]>(
      (client) =>
        client
          .from('scan_events')
          .select('*')
          .eq('school_id', schoolId)
          .gte('timestamp', `${today}T00:00:00`)
          .lte('timestamp', `${today}T23:59:59`)
          .in('student_id', students.map(s => s.id))
          .order('timestamp', { ascending: false }),
      []
    );

    return students.map(student => ({
      student,
      scans: scans.filter(scan => scan.student_id === student.id),
    }));
  }

  // =====================================================
  // BEHAVIOR MANAGEMENT
  // =====================================================

  /**
   * Get behavior incidents for student
   */
  async getBehaviorIncidents(studentId: number): Promise<BehaviorIncident[]> {
    return this.execute<BehaviorIncident[]>(
      (client) =>
        client
          .from('behavior_incidents')
          .select('*')
          .eq('student_id', studentId)
          .order('timestamp', { ascending: false }),
      []
    );
  }

  /**
   * Create behavior incident
   */
  async createBehaviorIncident(incident: {
    school_id: string;
    student_id: number;
    teacher_id: number;
    class_id?: number;
    violation_type: string;
    violation_category: 'classroom' | 'general' | 'safety' | 'assembly' | 'yard';
    custom_violation?: string;
    details?: string;
    period_number?: number;
    subject?: string;
    room?: string;
    severity_level: 'level_1' | 'level_2' | 'level_3';
  }): Promise<BehaviorIncident> {
    return this.execute<BehaviorIncident>(
      (client) =>
        client
          .from('behavior_incidents')
          .insert({
            ...incident,
            timestamp: new Date().toISOString(),
            status: 'logged',
            parent_notified: false,
          })
          .select()
          .single(),
      undefined
    );
  }

  /**
   * Get recent incidents for school
   */
  async getRecentIncidents(
    schoolId: string,
    limit: number = 20
  ): Promise<BehaviorIncident[]> {
    return this.execute<BehaviorIncident[]>(
      (client) =>
        client
          .from('behavior_incidents')
          .select('*')
          .eq('school_id', schoolId)
          .order('timestamp', { ascending: false })
          .limit(limit),
      []
    );
  }

  // =====================================================
  // EXIT MANAGEMENT
  // =====================================================

  /**
   * Get exit destinations for a school
   */
  async getExitDestinations(schoolId: string): Promise<ExitDestination[]> {
    return this.execute<ExitDestination[]>(
      (client) =>
        client
          .from('exit_destinations')
          .select('*')
          .or(`school_id.eq.${schoolId},school_id.is.null`)
          .eq('is_active', true)
          .order('category')
          .order('name_en'),
      []
    );
  }

  /**
   * Get exit requests
   */
  async getExitRequests(
    schoolId: string,
    status?: 'pending' | 'approved' | 'returned' | 'overdue' | 'cancelled'
  ): Promise<ExitRequest[]> {
    return this.execute<ExitRequest[]>(
      async (client) => {
        let query = client
          .from('exit_requests')
          .select('*')
          .eq('school_id', schoolId)
          .order('requested_at', { ascending: false });

        if (status) {
          query = query.eq('status', status);
        }

        return await query;
      },
      []
    );
  }

  /**
   * Create exit request
   */
  async createExitRequest(request: {
    school_id: string;
    student_id: number;
    teacher_id: number;
    destination_id: string;
    destination_custom?: string;
    duration_minutes: number;
    notes?: string;
  }): Promise<ExitRequest> {
    const requested_at = new Date();
    const expected_return_at = new Date(
      requested_at.getTime() + request.duration_minutes * 60000
    );

    return this.execute<ExitRequest>(
      (client) =>
        client
          .from('exit_requests')
          .insert({
            ...request,
            requested_at: requested_at.toISOString(),
            expected_return_at: expected_return_at.toISOString(),
            status: 'pending',
          })
          .select()
          .single(),
      undefined
    );
  }

  /**
   * Approve exit request
   */
  async approveExitRequest(requestId: string): Promise<void> {
    await this.execute<void>(
      (client) =>
        client
          .from('exit_requests')
          .update({
            status: 'approved',
            approved_at: new Date().toISOString(),
          })
          .eq('id', requestId),
      undefined
    );
  }

  /**
   * Mark exit as returned
   */
  async markExitReturned(requestId: string): Promise<void> {
    await this.execute<void>(
      (client) =>
        client
          .from('exit_requests')
          .update({
            status: 'returned',
            actual_return_at: new Date().toISOString(),
          })
          .eq('id', requestId),
      undefined
    );
  }

  // =====================================================
  // DASHBOARD & STATS
  // =====================================================

  /**
   * Get dashboard stats for today
   */
  async getDashboardStats(schoolId: string): Promise<DashboardStats> {
    const today = new Date().toISOString().split('T')[0];

    // Get total students
    const students = await this.getStudents(schoolId);
    const total_students = students.length;

    // Get today's scans
    const scans = await this.execute<Array<{ student_id: number | null }>>(
      (client) =>
        client
          .from('scan_events')
          .select('student_id')
          .eq('school_id', schoolId)
          .gte('timestamp', `${today}T00:00:00`)
          .lte('timestamp', `${today}T23:59:59`),
      []
    );

    const present_today = new Set(scans.map(s => s.student_id)).size;
    const absent_today = total_students - present_today;

    // Get pending exits
    const exits = await this.getExitRequests(schoolId, 'pending');
    const pending_exits = exits.length;

    // Get active incidents (today)
    const incidents = await this.execute<Array<{ id: string }>>(
      (client) =>
        client
          .from('behavior_incidents')
          .select('id')
          .eq('school_id', schoolId)
          .gte('timestamp', `${today}T00:00:00`)
          .lte('timestamp', `${today}T23:59:59`),
      []
    );

    return {
      total_students,
      present_today,
      absent_today,
      late_today: 0, // TODO: Calculate based on scan time
      attendance_rate: total_students > 0 ? (present_today / total_students) * 100 : 0,
      pending_exits,
      active_incidents: incidents.length,
    };
  }

  /**
   * Get all teachers for a school
   */
  async getTeachers(schoolId: string): Promise<Teacher[]> {
    return this.execute<Teacher[]>(
      (client) =>
        client
          .from('teachers')
          .select('*')
          .eq('school_id', schoolId)
          .eq('active', true)
          .order('full_name_ar'),
      []
    );
  }

  /**
   * Get teacher by ID
   */
  async getTeacherById(id: number): Promise<Teacher | null> {
    return this.execute<Teacher | null>(
      (client) =>
        client
          .from('teachers')
          .select('*')
          .eq('id', id)
          .single(),
      null
    );
  }

  /**
   * Get teacher's schedule for a specific date
   */
  async getTeacherSchedule(
    teacherId: number,
    date: string = new Date().toISOString().split('T')[0]
  ): Promise<ScheduleItem[]> {
    // TODO: Implement when schedule table is available
    // For now, return empty array
    return [];
  }

  /**
   * Get recent scan activity for a school
   */
  async getRecentActivity(
    schoolId: string,
    limit: number = 10
  ): Promise<ActivityItem[]> {
    const scans = await this.execute<Array<{
      person_id: number;
      timestamp: string;
      student_id: number | null;
    }>>(
      (client) =>
        client
          .from('scan_events')
          .select('person_id, timestamp, student_id')
          .eq('school_id', schoolId)
          .order('timestamp', { ascending: false })
          .limit(limit),
      []
    );

    // Get student details for each scan
    const studentIds = scans
      .map(s => s.student_id)
      .filter((id): id is number => id !== null);
    
    const students = await this.execute<Student[]>(
      (client) =>
        client
          .from('students')
          .select('*')
          .in('id', studentIds),
      []
    );

    const studentMap = new Map(students.map(s => [s.id, s]));

    // Generate colors for avatars
    const colors = [
      { bg: '#F3E8FF', color: '#7C3AED' },
      { bg: '#DCFCE7', color: '#22C55E' },
      { bg: '#DBEAFE', color: '#3B82F6' },
      { bg: '#FEE2E2', color: '#EF4444' },
      { bg: '#FFEDD5', color: '#F97316' },
    ];

    return scans.map((scan, index) => {
      const student = scan.student_id ? studentMap.get(scan.student_id) : null;
      const name = student?.full_name_en || student?.full_name_ar || 'Unknown';
      const initials = name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
      
      const colorIndex = index % colors.length;
      const time = new Date(scan.timestamp).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });

      return {
        person_id: scan.person_id,
        name,
        initials,
        time,
        color: colors[colorIndex].color,
        bg: colors[colorIndex].bg,
        timestamp: scan.timestamp,
      };
    });
  }

  /**
   * Get student attendance metrics for the last N days
   */
  async getStudentAttendanceMetrics(
    studentId: number,
    days: number = 7
  ): Promise<AttendanceMetrics> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const scans = await this.execute<ScanEvent[]>(
      (client) =>
        client
          .from('scan_events')
          .select('*')
          .eq('student_id', studentId)
          .gte('timestamp', startDate.toISOString())
          .lte('timestamp', endDate.toISOString())
          .order('timestamp', { ascending: false }),
      []
    );

    // Group scans by date
    const scansByDate = new Map<string, ScanEvent[]>();
    scans.forEach(scan => {
      const _date = scan.timestamp.split('T')[0];
      if (!scansByDate.has(_date)) {
        scansByDate.set(_date, []);
      }
      scansByDate.get(_date)!.push(scan);
    });

    // Calculate metrics for last 7 days
    const last7Days: boolean[] = [];
    let absenceCount = 0;
    let lateCount = 0;

    for (let i = days - 1; i >= 0; i--) {
      const _date = new Date();
      _date.setDate(_date.getDate() - i);
      const dateStr = _date.toISOString().split('T')[0];
      
      const dayScans = scansByDate.get(dateStr) || [];
      const wasPresent = dayScans.length > 0;
      
      last7Days.push(wasPresent);
      
      if (!wasPresent) {
        absenceCount++;
      }
      
      // Check if late (scanned after 8:30 AM)
      const lateThreshold = new Date(dateStr + 'T08:30:00');
      const wasLate = dayScans.some(scan => 
        new Date(scan.timestamp) > lateThreshold
      );
      if (wasLate) {
        lateCount++;
      }
    }

    const attendance_rate = (last7Days.filter(d => d).length / days) * 100;

    return {
      student_id: studentId,
      last_7_days: last7Days,
      absence_count: absenceCount,
      late_count: lateCount,
      attendance_rate,
      total_days: days,
    };
  }

  /**
   * Get weekly statistics for a school
   */
  async getWeeklyStats(
    schoolId: string,
    startDate?: string,
    endDate?: string
  ): Promise<WeeklyStats> {
    // Default to current week if not specified
    if (!endDate) {
      endDate = new Date().toISOString().split('T')[0];
    }
    if (!startDate) {
      const start = new Date(endDate);
      start.setDate(start.getDate() - 6);
      startDate = start.toISOString().split('T')[0];
    }

    // Get all students
    const students = await this.getStudents(schoolId);
    const totalStudents = students.length;

    // Get scans for the period
    const scans = await this.execute<Array<{
      timestamp: string;
      student_id: number | null;
    }>>(
      (client) =>
        client
          .from('scan_events')
          .select('timestamp, student_id')
          .eq('school_id', schoolId)
          .gte('timestamp', `${startDate}T00:00:00`)
          .lte('timestamp', `${endDate}T23:59:59`),
      []
    );

    // Group by date
    const scansByDate = new Map<string, Set<number>>();
    scans.forEach(scan => {
      if (scan.student_id) {
        const _date = scan.timestamp.split('T')[0];
        if (!scansByDate.has(_date)) {
          scansByDate.set(_date, new Set());
        }
        scansByDate.get(_date)!.add(scan.student_id);
      }
    });

    // Calculate daily attendance rates
    const dailyData: Array<{ day: string; this_week: number; last_week: number }> = [];
    const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    
    for (let i = 0; i < 7; i++) {
      const _date = new Date(startDate);
      _date.setDate(_date.getDate() + i);
      const dateStr = _date.toISOString().split('T')[0];
      
      const presentCount = scansByDate.get(dateStr)?.size || 0;
      const attendanceRate = totalStudents > 0 
        ? (presentCount / totalStudents) * 100 
        : 0;

      dailyData.push({
        day: dayLabels[_date.getDay()],
        this_week: Math.round(attendanceRate),
        last_week: 0, // TODO: Calculate last week's data
      });
    }

    // Calculate overall metrics
    const totalPresent = Array.from(scansByDate.values())
      .reduce((sum, set) => sum + set.size, 0);
    const totalPossible = totalStudents * 7;
    const attendance_avg = totalPossible > 0 
      ? (totalPresent / totalPossible) * 100 
      : 0;

    // TODO: Calculate late arrivals and absences properly
    const late_arrivals = 0;
    const absences = totalPossible - totalPresent;

    return {
      attendance_avg: Math.round(attendance_avg * 10) / 10,
      late_arrivals,
      absences,
      daily_data: dailyData,
    };
  }
}

// Singleton instance
export const apiService = new ApiService();
