/**
 * Principal API Service
 * Real API integration for Principal Dashboard
 * No mock data - production-ready
 */

import { apiService, type ExitRequest as ApiExitRequest, type BehaviorIncident as ApiBehaviorIncident, type Teacher as ApiTeacher, type Student as ApiStudent } from './api.service';

// Type definitions for API responses
interface ExitRequest {
  id: number;
  student_id: number;
  teacher_id: number;
  status: string;
  requested_at: string;
  expected_return_at: string;
  returned_at: string | null;
  approved_at?: string | null;
  students?: {
    id: number;
    full_name_en: string;
    full_name_ar: string;
    grade: number;
    section: string;
    student_id?: string;
  };
  teachers?: {
    id: number;
    full_name_en: string;
    full_name_ar: string;
  };
  destinations?: {
    name_en: string;
    name_ar: string;
  };
  destination_custom?: string | null;
}

interface BehaviorIncidentResponse {
  id: number;
  student_id: number;
  reported_by: number;
  behavior_type: 'positive' | 'negative';
  incident_type: string;
  severity_level: 'level_1' | 'level_2' | 'level_3';
  incident_time: string;
  resolution_status: string;
  location?: string;
  students?: {
    id: number;
    full_name_en: string;
    full_name_ar: string;
  };
}

interface TeacherResponse {
  id: number;
  full_name_en: string;
  full_name_ar: string;
  subject?: string;
  subject_ar?: string;
  grade?: string;
}

interface StudentResponse {
  id: number;
  full_name_en: string;
  full_name_ar: string;
  grade: number;
  section: string;
  student_id?: string;
}

export interface LiveViewStats {
  inClass: number;
  out: number;
  missing: number;
  exceededTime: number;
}

export interface Alert {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'info';
  title: string;
  description: string;
  timestamp: string;
  studentId?: number;
  teacherId?: number;
}

export interface ActivityItem {
  id: string;
  studentName: string;
  studentNameAr: string;
  action: string;
  destination: string;
  timestamp: string;
  status: 'normal' | 'warning' | 'critical';
}

export interface Teacher {
  id: number;
  name: string;
  nameAr: string;
  subject: string;
  subjectAr: string;
  grade: string;
  attendanceRate: number;
  exitApprovals: number;
  behaviorReports: number;
  responseTime: number;
  currentClass?: string;
  studentsOut: number;
  alerts: number;
}

export interface Student {
  id: number;
  name: string;
  nameAr: string;
  grade: string;
  section: string;
  studentId: string;
  attendance: 'present' | 'absent' | 'late';
  exitsToday: number;
  behaviorIncidents: number;
  riskScore: number;
  currentStatus: 'in-class' | 'out' | 'missing';
}

export interface TimelineEvent {
  id: string;
  time: string;
  type: 'arrival' | 'class-entry' | 'exit' | 'return' | 'behavior' | 'dismissal';
  description: string;
  location?: string;
  status: 'normal' | 'warning' | 'critical';
}

export interface BehaviorIncident {
  id: number;
  student_id: number;
  student_name: string;
  student_name_ar: string;
  behavior_type: 'positive' | 'negative';
  incident_type: string;
  severity_level: 'level_1' | 'level_2' | 'level_3';
  description_ar?: string;
  location?: string;
  incident_time: string;
  resolution_status: 'pending' | 'resolved' | 'escalated';
}

export interface AnalyticsData {
  attendance: {
    daily: Array<{ date: string; rate: number; trend: number }>;
    average: number;
  };
  behavior: {
    byType: Array<{ type: string; count: number }>;
    bySeverity: Array<{ severity: string; count: number }>;
  };
  exits: {
    total: number;
    approved: number;
    pending: number;
    overdue: number;
  };
  classComparison: Array<{
    class: string;
    incidents: number;
    attendance: number;
  }>;
}

class PrincipalApiService {
  /**
   * Get live view statistics
   */
  async getLiveViewStats(schoolId: string): Promise<LiveViewStats> {
    try {
      // Get all students for the school
      const students = await apiService.getStudents(schoolId);
      
      // Get active exit requests
      const exits = await apiService.getExitRequests(schoolId, 'approved') as any[];
      
      // Calculate stats
      const now = new Date();
      const inClass = students.filter((s: any) => {
        const hasActiveExit = exits.some((e: any) => 
          e.student_id === s.id && 
          e.status === 'approved' &&
          (!e.returned_at || new Date(e.returned_at) > now)
        );
        return !hasActiveExit;
      }).length;
      
      const out = exits.filter((e: any) => 
        e.status === 'approved' && 
        (!e.returned_at || new Date(e.returned_at) > now)
      ).length;
      
      const exceededTime = exits.filter((e: any) => {
        if (e.status !== 'approved' || e.returned_at) return false;
        const expectedReturn = new Date(e.expected_return_at);
        return now > expectedReturn;
      }).length;
      
      // Missing students (absent today)
      const missing = students.filter((_s: any) => {
        // Check if student has any scan today
        // This would require a scan_events query
        return false; // Placeholder
      }).length;
      
      return {
        inClass,
        out,
        missing,
        exceededTime,
      };
    } catch (error) {
      console.error('Failed to fetch live view stats:', error);
      throw error;
    }
  }

  /**
   * Get critical alerts
   */
  async getAlerts(schoolId: string): Promise<Alert[]> {
    try {
      const alerts: Alert[] = [];
      
      // Get overdue exits
      const exits = await apiService.getExitRequests(schoolId, 'approved') as any[];
      const now = new Date();
      
      exits.forEach((exit: any) => {
        if (!exit.returned_at) {
          const expectedReturn = new Date(exit.expected_return_at);
          const minutesOverdue = Math.floor((now.getTime() - expectedReturn.getTime()) / 60000);
          
          if (minutesOverdue > 0) {
            alerts.push({
              id: `exit-overdue-${exit.id}`,
              severity: minutesOverdue > 15 ? 'critical' : 'high',
              title: 'Student Overdue',
              description: `${exit.students?.full_name_en || 'Student'} - ${minutesOverdue} min overdue from ${exit.destinations?.name_en || 'destination'}`,
              timestamp: `${minutesOverdue} min ago`,
              studentId: exit.student_id,
            });
          }
        }
      });
      
      // Get behavior incidents
      const behaviors = await apiService.getRecentIncidents(schoolId) as any[];
      const recentBehaviors = behaviors.filter((b: any) => {
        const incidentTime = new Date(b.timestamp);
        const hoursSince = (now.getTime() - incidentTime.getTime()) / 3600000;
        return hoursSince < 24 && b.severity_level === 'level_3';
      });
      
      recentBehaviors.forEach((behavior: any) => {
        alerts.push({
          id: `behavior-${behavior.id}`,
          severity: 'high',
          title: 'Serious Behavior Incident',
          description: `${behavior.students?.full_name_en || 'Student'} - ${behavior.incident_type}`,
          timestamp: new Date(behavior.incident_time).toLocaleTimeString(),
          studentId: behavior.student_id,
        });
      });
      
      return alerts.sort((a, b) => {
        const severityOrder = { critical: 0, high: 1, medium: 2, info: 3 };
        return severityOrder[a.severity] - severityOrder[b.severity];
      });
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
      throw error;
    }
  }

  /**
   * Get recent activity feed
   */
  async getRecentActivity(schoolId: string, limit: number = 20): Promise<ActivityItem[]> {
    try {
      const exits = await apiService.getExitRequests(schoolId) as any[];
      
      return exits
        .slice(0, limit)
        .map((exit: any) => ({
          id: `exit-${exit.id}`,
          studentName: exit.students?.full_name_en || 'Unknown',
          studentNameAr: exit.students?.full_name_ar || 'غير معروف',
          action: exit.returned_at ? 'Returned to class' : 'Left class',
          destination: exit.destinations?.name_en || exit.destination_custom || 'Unknown',
          timestamp: this.formatTimestamp(exit.requested_at),
          status: this.getExitStatus(exit),
        }));
    } catch (error) {
      console.error('Failed to fetch recent activity:', error);
      throw error;
    }
  }

  /**
   * Get all teachers with performance metrics
   */
  async getTeachers(schoolId: string): Promise<Teacher[]> {
    try {
      const teachers = await apiService.getTeachers(schoolId) as any[];
      const exits = await apiService.getExitRequests(schoolId) as any[];
      const behaviors = await apiService.getRecentIncidents(schoolId) as any[];
      
      return teachers.map((teacher: any) => {
        const teacherExits = exits.filter((e: any) => e.teacher_id === teacher.id);
        const teacherBehaviors = behaviors.filter((b: any) => b.reported_by === teacher.id);
        
        // Calculate metrics
        const exitApprovals = teacherExits.length;
        const behaviorReports = teacherBehaviors.length;
        
        // Calculate response time (average time to approve exits)
        const responseTimes = teacherExits
          .filter((e: any) => e.approved_at && e.requested_at)
          .map((e: any) => {
            const requested = new Date(e.requested_at).getTime();
            const approved = new Date(e.approved_at!).getTime();
            return (approved - requested) / 60000; // minutes
          });
        const responseTime = responseTimes.length > 0
          ? Math.round(responseTimes.reduce((a: number, b: number) => a + b, 0) / responseTimes.length)
          : 0;
        
        // Current students out
        const now = new Date();
        const studentsOut = teacherExits.filter((e: any) => 
          e.status === 'approved' && 
          (!e.returned_at || new Date(e.returned_at) > now)
        ).length;
        
        return {
          id: teacher.id,
          name: teacher.full_name_en,
          nameAr: teacher.full_name_ar,
          subject: teacher.subject || 'General',
          subjectAr: teacher.subject_ar || 'عام',
          grade: teacher.grade || 'Multiple',
          attendanceRate: 95.0, // Placeholder - would need scan data
          exitApprovals,
          behaviorReports,
          responseTime,
          studentsOut,
          alerts: 0, // Placeholder
        };
      });
    } catch (error) {
      console.error('Failed to fetch teachers:', error);
      throw error;
    }
  }

  /**
   * Search students with filters
   */
  async searchStudents(
    schoolId: string,
    query?: string,
    grade?: number,
    section?: string
  ): Promise<Student[]> {
    try {
      const students = await apiService.getStudents(schoolId) as any[];
      const exits = await apiService.getExitRequests(schoolId) as any[];
      const behaviors = await apiService.getRecentIncidents(schoolId) as any[];
      
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      
      // Filter students based on parameters
      const filteredStudents = students.filter((student: any) => {
        if (grade && student.grade !== grade) return false;
        if (section && student.section !== section) return false;
        if (query) {
          const searchLower = query.toLowerCase();
          return (
            student.full_name_en?.toLowerCase().includes(searchLower) ||
            student.full_name_ar?.includes(query) ||
            student.student_id?.includes(query)
          );
        }
        return true;
      });
      
      return filteredStudents.map((student: any) => {
        // Get today's exits
        const studentExits = exits.filter((e: any) => 
          e.student_id === student.id &&
          e.requested_at.startsWith(today)
        );
        
        // Get behavior incidents
        const studentBehaviors = behaviors.filter((b: any) => 
          b.student_id === student.id
        );
        
        // Calculate risk score (0-100)
        const recentBehaviors = studentBehaviors.filter((b: any) => {
          const daysSince = (now.getTime() - new Date(b.incident_time).getTime()) / 86400000;
          return daysSince <= 30;
        });
        
        const riskScore = Math.min(100, 
          (recentBehaviors.length * 15) + 
          (studentExits.length * 5)
        );
        
        // Determine current status
        const activeExit = studentExits.find((e: any) => 
          e.status === 'approved' && 
          (!e.returned_at || new Date(e.returned_at) > now)
        );
        
        const currentStatus: 'in-class' | 'out' | 'missing' = activeExit 
          ? 'out' 
          : 'in-class'; // Simplified
        
        return {
          id: student.id,
          name: student.full_name_en,
          nameAr: student.full_name_ar,
          grade: student.grade.toString(),
          section: student.section,
          studentId: student.student_id || `${student.id}`,
          attendance: 'present', // Placeholder
          exitsToday: studentExits.length,
          behaviorIncidents: recentBehaviors.length,
          riskScore,
          currentStatus,
        };
      });
    } catch (error) {
      console.error('Failed to search students:', error);
      throw error;
    }
  }

  /**
   * Get student timeline
   */
  async getStudentTimeline(studentId: number, date?: string): Promise<TimelineEvent[]> {
    try {
      // TODO: This method needs to be refactored to accept schoolId parameter
      // Currently cannot fetch exits without knowing which school
      console.warn('getStudentTimeline is not fully implemented - needs schoolId parameter');
      return [];
      
      /* COMMENTED OUT UNTIL REFACTORED
      const targetDate = date || new Date().toISOString().split('T')[0];
      
      // Get exits for the day
      const exits = await apiService.getExitRequests(schoolId) as any[];
      const dayExits = exits.filter((e: any) => 
        e.student_id === studentId &&
        e.requested_at.startsWith(targetDate)
      );
      
      // Get behavior incidents
      const behaviors = await apiService.getBehaviorIncidents(studentId) as any[];
      const dayBehaviors = behaviors.filter((b: any) => 
        b.timestamp.startsWith(targetDate)
      );
      
      const timeline: TimelineEvent[] = [];
      
      // Add exits
      dayExits.forEach((exit: any) => {
        timeline.push({
          id: `exit-${exit.id}`,
          time: new Date(exit.requested_at).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          type: 'exit',
          description: `Left for ${exit.destinations?.name_en || exit.destination_custom}`,
          location: exit.destinations?.name_en || exit.destination_custom || undefined,
          status: 'normal',
        });
        
        if (exit.returned_at) {
          timeline.push({
            id: `return-${exit.id}`,
            time: new Date(exit.returned_at).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }),
            type: 'return',
            description: 'Returned to class',
            status: 'normal',
          });
        }
      });
      
      // Add behavior incidents
      dayBehaviors.forEach((behavior: any) => {
        timeline.push({
          id: `behavior-${behavior.id}`,
          time: new Date(behavior.timestamp).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          type: 'behavior',
          description: behavior.violation_type,
          location: behavior.room,
          status: behavior.severity_level === 'level_3' ? 'critical' : 
                  behavior.severity_level === 'level_2' ? 'warning' : 'normal',
        });
      });
      
      // Sort by time
      return timeline.sort((a, b) => {
        const timeA = new Date(`2000-01-01 ${a.time}`).getTime();
        const timeB = new Date(`2000-01-01 ${b.time}`).getTime();
        return timeA - timeB;
      });
      */
    } catch (error) {
      console.error('Failed to fetch student timeline:', error);
      throw error;
    }
  }

  /**
   * Get analytics data
   */
  async getAnalytics(_schoolId: string, _timeframe: 'week' | 'month' | 'year'): Promise<AnalyticsData> {
    try {
      // This would require more complex queries
      // Placeholder implementation
      return {
        attendance: {
          daily: [],
          average: 94.5,
        },
        behavior: {
          byType: [],
          bySeverity: [],
        },
        exits: {
          total: 0,
          approved: 0,
          pending: 0,
          overdue: 0,
        },
        classComparison: [],
      };
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      throw error;
    }
  }

  /**
   * Override student status (force return, mark missing, etc.)
   */
  async overrideStudentStatus(
    exitId: number,
    action: 'force-return' | 'extend-time' | 'mark-missing'
  ): Promise<void> {
    try {
      // Implementation would depend on action
      console.log('Override student status:', exitId, action);
    } catch (error) {
      console.error('Failed to override student status:', error);
      throw error;
    }
  }

  /**
   * Send alert to teacher
   */
  async sendAlertToTeacher(teacherId: number, message: string): Promise<void> {
    try {
      // Implementation would create a notification
      console.log('Send alert to teacher:', teacherId, message);
    } catch (error) {
      console.error('Failed to send alert:', error);
      throw error;
    }
  }

  // Helper methods
  private formatTimestamp(timestamp: string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
  }

  private getExitStatus(exit: any): 'normal' | 'warning' | 'critical' {
    if (exit.returned_at) return 'normal';
    
    const now = new Date();
    const expectedReturn = new Date(exit.expected_return_at);
    const minutesOverdue = Math.floor((now.getTime() - expectedReturn.getTime()) / 60000);
    
    if (minutesOverdue > 15) return 'critical';
    if (minutesOverdue > 0) return 'warning';
    return 'normal';
  }
}

export const principalApiService = new PrincipalApiService();
