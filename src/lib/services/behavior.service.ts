import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/lib/supabase/types';

type BehaviorIncident = Database['public']['Tables']['behavior_incidents']['Row'];
type BehaviorIncidentInsert = Database['public']['Tables']['behavior_incidents']['Insert'];

export interface CreateBehaviorIncidentParams {
  schoolId: string;
  studentId: number;
  teacherId: number;
  type: 'positive' | 'negative';
  incidentType: string;
  severityLevel: 'level_1' | 'level_2' | 'level_3';
  description?: string;
  location?: string;
  classId?: number;
}

export interface BehaviorIncidentFilters {
  schoolId: string;
  studentId?: number;
  teacherId?: number;
  type?: 'positive' | 'negative';
  status?: BehaviorIncident['status'];
  dateFrom?: string;
  dateTo?: string;
}

class BehaviorService {
  private supabase = createClient();

  async createBehaviorIncident(params: CreateBehaviorIncidentParams): Promise<BehaviorIncident> {
    const incident = {
      school_id: params.schoolId,
      student_id: params.studentId,
      teacher_id: params.teacherId,
      class_id: params.classId || null,
      violation_type: params.incidentType,
      violation_category: 'general',
      details: params.description || null,
      severity_level: params.severityLevel,
      type: 'negative' as const,
      status: 'logged',
      parent_notified: false,
    };

    const { data, error } = await this.supabase
      .from('behavior_incidents')
      .insert(incident as any)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create behavior incident: ${error.message}`);
    }

    return data;
  }

  async getBehaviorIncidents(filters: BehaviorIncidentFilters): Promise<BehaviorIncident[]> {
    let query = this.supabase
      .from('behavior_incidents')
      .select('*')
      .eq('school_id', filters.schoolId);

    if (filters.studentId) {
      query = query.eq('student_id', filters.studentId);
    }

    if (filters.teacherId) {
      query = query.eq('teacher_id', filters.teacherId);
    }

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.dateFrom) {
      query = query.gte('timestamp', filters.dateFrom);
    }

    if (filters.dateTo) {
      query = query.lte('timestamp', filters.dateTo);
    }

    query = query.order('timestamp', { ascending: false });

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch behavior incidents: ${error.message}`);
    }

    return data || [];
  }

  async updateIncidentStatus(
    incidentId: string,
    status: BehaviorIncident['status']
  ): Promise<BehaviorIncident> {
    const { data, error } = await (this.supabase as any)
      .from('behavior_incidents')
      .update({ status })
      .eq('id', incidentId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update incident status: ${error.message}`);
    }

    return data;
  }

  async notifyParent(incidentId: string): Promise<void> {
    const { error } = await (this.supabase as any)
      .from('behavior_incidents')
      .update({ parent_notified: true })
      .eq('id', incidentId);

    if (error) {
      throw new Error(`Failed to update parent notification: ${error.message}`);
    }
  }

  async getTodayIncidents(schoolId: string): Promise<BehaviorIncident[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.getBehaviorIncidents({
      schoolId,
      dateFrom: today.toISOString(),
      dateTo: tomorrow.toISOString(),
    });
  }

  async getStudentIncidentHistory(
    schoolId: string,
    studentId: number,
    limit: number = 10
  ): Promise<BehaviorIncident[]> {
    const { data, error } = await this.supabase
      .from('behavior_incidents')
      .select('*')
      .eq('school_id', schoolId)
      .eq('student_id', studentId)
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(`Failed to fetch student incident history: ${error.message}`);
    }

    return data || [];
  }
}

export const behaviorService = new BehaviorService();
