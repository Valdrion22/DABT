import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/lib/supabase/types';

type ExitRequest = Database['public']['Tables']['exit_requests']['Row'];
type ExitRequestInsert = Database['public']['Tables']['exit_requests']['Insert'];

export interface CreateExitRequestParams {
  schoolId: string;
  studentIds: number[];
  destinationId: string;
  requestedBy: string;
  duration: number;
  reason?: string;
  isEmergency?: boolean;
}

export interface ExitRequestFilters {
  schoolId: string;
  status?: ExitRequest['status'];
  studentId?: number;
  dateFrom?: string;
  dateTo?: string;
}

class ExitService {
  private supabase = createClient();

  async createExitRequests(params: CreateExitRequestParams): Promise<ExitRequest[]> {
    const now = new Date().toISOString();
    const expectedReturnAt = new Date(Date.now() + params.duration * 60 * 1000).toISOString();

    const exitRequests: ExitRequestInsert[] = params.studentIds.map(studentId => ({
      school_id: params.schoolId,
      student_id: studentId,
      teacher_id: 0, // Will be set by RLS or trigger
      destination_id: params.destinationId,
      duration_minutes: params.duration,
      requested_at: now,
      approved_at: now,
      expected_return_at: expectedReturnAt,
      status: 'approved',
      notes: params.reason || null,
    }));

    const { data, error } = await this.supabase
      .from('exit_requests')
      .insert(exitRequests as any)
      .select();

    if (error) {
      throw new Error(`Failed to create exit requests: ${error.message}`);
    }

    return data || [];
  }

  async getExitRequests(filters: ExitRequestFilters): Promise<ExitRequest[]> {
    let query = this.supabase
      .from('exit_requests')
      .select('*')
      .eq('school_id', filters.schoolId);

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.studentId) {
      query = query.eq('student_id', filters.studentId);
    }

    if (filters.dateFrom) {
      query = query.gte('requested_at', filters.dateFrom);
    }

    if (filters.dateTo) {
      query = query.lte('requested_at', filters.dateTo);
    }

    query = query.order('requested_at', { ascending: false });

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch exit requests: ${error.message}`);
    }

    return data || [];
  }

  async updateExitStatus(
    exitId: string,
    status: ExitRequest['status'],
    returnTime?: string
  ): Promise<ExitRequest> {
    const updates: Partial<ExitRequest> = { status };

    if (returnTime) {
      updates.actual_return_at = returnTime;
    }

    const { data, error } = await (this.supabase as any)
      .from('exit_requests')
      .update(updates)
      .eq('id', exitId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update exit status: ${error.message}`);
    }

    return data;
  }

  async cancelExitRequest(exitId: string): Promise<void> {
    const { error } = await (this.supabase as any)
      .from('exit_requests')
      .update({ status: 'cancelled' })
      .eq('id', exitId);

    if (error) {
      throw new Error(`Failed to cancel exit request: ${error.message}`);
    }
  }

  async getTodayExitRequests(schoolId: string): Promise<ExitRequest[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.getExitRequests({
      schoolId,
      dateFrom: today.toISOString(),
      dateTo: tomorrow.toISOString(),
    });
  }
}

export const exitService = new ExitService();
