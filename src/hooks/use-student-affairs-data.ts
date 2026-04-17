/**
 * Student Affairs Data Hook
 * 
 * Centralized data fetching for Student Affairs dashboard
 * Handles incident queue, student behavior, and case management
 * 
 * @version 1.0.0 - Initial Implementation
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

// Types
export interface IncidentQueueItem {
  id: string;
  school_id: number;
  student_id: number;
  teacher_id: number;
  class_id: number | null;
  incident_type: string;
  reason: string;
  description: string | null;
  severity_level: 'level_1' | 'level_2' | 'level_3';
  violation_category: 'classroom' | 'general' | 'serious' | null;
  status: 'requested' | 'on_the_way' | 'arrived' | 'in_review' | 'decision_applied' | 'closed' | 'late' | 'escaped';
  requested_at: string;
  arrived_at: string | null;
  reviewed_at: string | null;
  resolved_at: string | null;
  decision: string | null;
  decision_notes: string | null;
  parent_notified: boolean;
  parent_notification_method: string | null;
  created_at: string;
  updated_at: string;
  created_by: number | null;
  
  // Joined fields
  student_name_ar?: string;
  student_name_en?: string;
  student_grade?: number;
  student_section?: string;
  student_class_id?: number;
  teacher_name_ar?: string;
  teacher_name_en?: string;
  class_name_ar?: string;
  class_grade?: number;
  class_section?: string;
  risk_score?: number;
  student_total_incidents?: number;
  student_last_30_days?: number;
}

export interface StudentBehaviorSummary {
  id: string;
  student_id: number;
  school_id: number;
  total_incidents: number;
  level_1_count: number;
  level_2_count: number;
  level_3_count: number;
  positive_count: number;
  last_incident_at: string | null;
  last_30_days_count: number;
  repeated_violations: any[];
  risk_score: number;
  updated_at: string;
}

export interface IncidentType {
  id: string;
  school_id: number;
  name_en: string;
  name_ar: string;
  category: string;
  severity_level: 'level_1' | 'level_2' | 'level_3';
  default_action: string | null;
  requires_evidence: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudentAffairsStats {
  queue_count: number;
  pending_count: number;
  in_review_count: number;
  resolved_today: number;
  late_count: number;
  escaped_count: number;
  avg_resolution_time: number;
}

/**
 * Hook for Student Affairs Dashboard Stats
 */
export function useStudentAffairsStats() {
  const [stats, setStats] = useState<StudentAffairsStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const client = createClient();
      if (!client) throw new Error('Supabase client not initialized');

      const { data: { session } } = await client.auth.getSession();
      if (!session) {
        setIsLoading(false);
        return;
      }

      const schoolId = session.user?.user_metadata?.school_id || 1;
      const today = new Date().toISOString().split('T')[0];

      // Get queue counts
      const { data: queueData } = await client
        .from('incident_queue')
        .select('status')
        .eq('school_id', schoolId);

      const queueCount = queueData?.length || 0;
      const pendingCount = queueData?.filter((s: any) => 
        ['requested', 'on_the_way', 'arrived'].includes(s.status)
      ).length || 0;
      const inReviewCount = queueData?.filter((s: any) => s.status === 'in_review').length || 0;
      const lateCount = queueData?.filter((s: any) => s.status === 'late').length || 0;
      const escapedCount = queueData?.filter((s: any) => s.status === 'escaped').length || 0;

      // Get resolved today
      const { count: resolvedToday } = await client
        .from('incident_queue')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', schoolId)
        .eq('status', 'closed')
        .gte('resolved_at', `${today}T00:00:00`);

      setStats({
        queue_count: queueCount,
        pending_count: pendingCount,
        in_review_count: inReviewCount,
        resolved_today: resolvedToday || 0,
        late_count: lateCount,
        escaped_count: escapedCount,
        avg_resolution_time: 0, // TODO: Calculate from data
      });
    } catch (err) {
      console.error('Error fetching SA stats:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();

    // Set up real-time subscription
    const client = createClient();
    if (client) {
      const channel = client
        .channel('sa-stats')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'incident_queue' }, fetchStats)
        .subscribe();

      return () => { client.removeChannel(channel); };
    }
  }, [fetchStats]);

  return { stats, isLoading, error, refresh: fetchStats };
}

/**
 * Hook for Incident Queue
 */
export function useIncidentQueue(statusFilter?: string[]) {
  const [incidents, setIncidents] = useState<IncidentQueueItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIncidents = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const client = createClient();
      if (!client) throw new Error('Supabase client not initialized');

      const { data: { session } } = await client.auth.getSession();
      if (!session) {
        setIsLoading(false);
        return;
      }

      const schoolId = session.user?.user_metadata?.school_id || 1;

      let query = client
        .from('incident_queue_with_students')
        .select('*')
        .eq('school_id', schoolId)
        .order('requested_at', { ascending: false });

      if (statusFilter && statusFilter.length > 0) {
        query = query.in('status', statusFilter);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;
      setIncidents(data || []);
    } catch (err) {
      console.error('Error fetching incidents:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter?.join(',')]);

  useEffect(() => {
    fetchIncidents();

    // Real-time subscription
    const client = createClient();
    if (client) {
      const channel = client
        .channel('sa-incidents')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'incident_queue' }, fetchIncidents)
        .subscribe();

      return () => { client.removeChannel(channel); };
    }
  }, [fetchIncidents]);

  return { incidents, isLoading, error, refresh: fetchIncidents };
}

/**
 * Hook for Single Incident
 */
export function useIncident(incidentId: string) {
  const [incident, setIncident] = useState<IncidentQueueItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIncident = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const client = createClient();
      if (!client) throw new Error('Supabase client not initialized');

      const { data, error: fetchError } = await client
        .from('incident_queue_with_students')
        .select('*')
        .eq('id', incidentId)
        .single();

      if (fetchError) throw fetchError;
      setIncident(data);
    } catch (err) {
      console.error('Error fetching incident:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [incidentId]);

  useEffect(() => {
    fetchIncident();
  }, [fetchIncident]);

  return { incident, isLoading, error, refresh: fetchIncident };
}

/**
 * Hook for Student Behavior Summary
 */
export function useStudentBehavior(studentId: number) {
  const [summary, setSummary] = useState<StudentBehaviorSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const client = createClient();
      if (!client) throw new Error('Supabase client not initialized');

      const { data: { session } } = await client.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id || 1;

      const { data, error: fetchError } = await client
        .from('student_behavior_summary')
        .select('*')
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') throw fetchError;
      setSummary(data);
    } catch (err) {
      console.error('Error fetching behavior summary:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return { summary, isLoading, error, refresh: fetchSummary };
}

/**
 * Hook for Incident Types
 */
export function useIncidentTypes() {
  const [types, setTypes] = useState<IncidentType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTypes = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const client = createClient();
      if (!client) throw new Error('Supabase client not initialized');

      const { data: { session } } = await client.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id || 1;

      const { data, error: fetchError } = await client
        .from('incident_types')
        .select('*')
        .eq('school_id', schoolId)
        .eq('active', true)
        .order('severity_level')
        .order('name_en');

      if (fetchError) throw fetchError;
      setTypes(data || []);
    } catch (err) {
      console.error('Error fetching incident types:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTypes();
  }, [fetchTypes]);

  return { types, isLoading, error, refresh: fetchTypes };
}

/**
 * Hook for Updating Incident Status
 */
export function useIncidentActions() {
  const [isUpdating, setIsUpdating] = useState(false);

  const updateStatus = useCallback(async (
    incidentId: string,
    newStatus: string,
    notes?: string
  ) => {
    try {
      setIsUpdating(true);
      const client = createClient();
      if (!client) throw new Error('Supabase client not initialized');

      const { data: { session } } = await client.auth.getSession();
      const userEmail = session?.user?.email;
      if (!userEmail) throw new Error('User email not found');

      // Get teacher info
      const { data: teacher } = await (client
        .from('teachers') as any)
        .select('id, role')
        .eq('email', userEmail)
        .single();

      const updates: Record<string, any> = {
        status: newStatus,
        updated_at: new Date().toISOString(),
      };

      // Set timestamp based on status
      if (newStatus === 'arrived') {
        updates.arrived_at = new Date().toISOString();
      } else if (newStatus === 'in_review') {
        updates.reviewed_at = new Date().toISOString();
      } else if (newStatus === 'decision_applied' || newStatus === 'closed') {
        updates.resolved_at = new Date().toISOString();
        if (notes) {
          updates.decision_notes = notes;
        }
      }

      const { error: updateError } = await (client
        .from('incident_queue') as any)
        .update(updates)
        .eq('id', incidentId);

      if (updateError) throw updateError;

      // Log the action
      await (client.rpc as any)('log_incident_action', {
        p_incident_id: incidentId,
        p_action: 'status_changed',
        p_actor_id: teacher?.id,
        p_actor_role: teacher?.role,
        p_new_value: JSON.stringify({ status: newStatus, notes }),
      });

      return { success: true };
    } catch (err) {
      console.error('Error updating incident:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    } finally {
      setIsUpdating(false);
    }
  }, []);

  const applyDecision = useCallback(async (
    incidentId: string,
    decision: string,
    decisionNotes?: string,
    notifyParent: boolean = false
  ) => {
    try {
      setIsUpdating(true);
      const client = createClient();
      if (!client) throw new Error('Supabase client not initialized');

      const { data: { session } } = await client.auth.getSession();
      const userEmail = session?.user?.email;
      if (!userEmail) throw new Error('User email not found');

      const { data: teacher } = await (client
        .from('teachers') as any)
        .select('id, role')
        .eq('email', userEmail)
        .single();

      const updates = {
        status: 'decision_applied',
        decision,
        decision_notes: decisionNotes,
        parent_notified: notifyParent,
        resolved_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { error: updateError } = await (client
        .from('incident_queue') as any)
        .update(updates)
        .eq('id', incidentId);

      if (updateError) throw updateError;

      // Log the action
      await (client.rpc as any)('log_incident_action', {
        p_incident_id: incidentId,
        p_action: 'decision_applied',
        p_actor_id: teacher?.id,
        p_actor_role: teacher?.role,
        p_new_value: JSON.stringify({ decision, decisionNotes, notifyParent }),
      });

      return { success: true };
    } catch (err) {
      console.error('Error applying decision:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    } finally {
      setIsUpdating(false);
    }
  }, []);

  return { updateStatus, applyDecision, isUpdating };
}

/**
 * Hook for File Upload
 */
export function useIncidentFiles() {
  const [isUploading, setIsUploading] = useState(false);

  const uploadFile = useCallback(async (
    incidentId: string,
    file: File,
    description?: string
  ) => {
    try {
      setIsUploading(true);
      const client = createClient();
      if (!client) throw new Error('Supabase client not initialized');

      const { data: { session } } = await client.auth.getSession();
      const userEmail = session?.user?.email;
      if (!userEmail) throw new Error('User email not found');

      const { data: teacher } = await (client
        .from('teachers') as any)
        .select('id')
        .eq('email', userEmail)
        .single();

      // Get incident to find student and school
      const { data: incident } = await (client
        .from('incident_queue') as any)
        .select('student_id, school_id')
        .eq('id', incidentId)
        .single();

      if (!incident) throw new Error('Incident not found');

      // Generate unique filename
      const ext = file.name.split('.').pop();
      const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${ext}`;
      const filePath = `${incident.school_id}/${incident.student_id}/${incidentId}/${uniqueName}`;

      // Upload to storage
      const { data: uploadData, error: uploadError } = await client.storage
        .from('incident-files')
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Create database record
      const { data: fileRecord, error: dbError } = await (client
        .from('incident_files') as any)
        .insert({
          incident_id: incidentId,
          uploaded_by: teacher?.id,
          file_name: file.name,
          file_path: filePath,
          file_type: file.type,
          file_size: file.size,
          description,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      return { success: true, file: fileRecord };
    } catch (err) {
      console.error('Error uploading file:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    } finally {
      setIsUploading(false);
    }
  }, []);

  const getSignedUrl = useCallback(async (filePath: string) => {
    try {
      const client = createClient();
      if (!client) throw new Error('Supabase client not initialized');

      const { data, error } = await client.storage
        .from('incident-files')
        .createSignedUrl(filePath, 3600); // 1 hour

      if (error) throw error;

      return { success: true, url: data.signedUrl };
    } catch (err) {
      console.error('Error getting signed URL:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  }, []);

  const deleteFile = useCallback(async (fileId: string, filePath: string) => {
    try {
      setIsUploading(true);
      const client = createClient();
      if (!client) throw new Error('Supabase client not initialized');

      // Delete from storage
      await client.storage.from('incident-files').remove([filePath]);

      // Soft delete in database
      const { data: { session } } = await client.auth.getSession();
      const userEmail = session?.user?.email;
      if (!userEmail) throw new Error('User email not found');

      const { data: teacher } = await (client
        .from('teachers') as any)
        .select('id')
        .eq('email', userEmail)
        .single();

      await (client
        .from('incident_files') as any)
        .update({ 
          deleted_at: new Date().toISOString(),
          deleted_by: teacher?.id,
        })
        .eq('id', fileId);

      return { success: true };
    } catch (err) {
      console.error('Error deleting file:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    } finally {
      setIsUploading(false);
    }
  }, []);

  return { uploadFile, getSignedUrl, deleteFile, isUploading };
}
