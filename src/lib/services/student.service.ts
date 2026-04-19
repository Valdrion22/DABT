import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/lib/supabase/types';

type Student = Database['public']['Tables']['students']['Row'];

export interface StudentSearchParams {
  schoolId: string;
  searchTerm?: string;
  grade?: number;
  section?: string;
  isActive?: boolean;
}

class StudentService {
  private supabase = createClient();
  private cache: Map<string, { data: Student[]; timestamp: number }> = new Map();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  private getCacheKey(params: StudentSearchParams): string {
    return JSON.stringify(params);
  }

  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.CACHE_TTL;
  }

  async getStudentsBySchool(params: StudentSearchParams): Promise<Student[]> {
    const cacheKey = this.getCacheKey(params);
    const cached = this.cache.get(cacheKey);

    if (cached && this.isCacheValid(cached.timestamp)) {
      return cached.data;
    }

    let query = this.supabase
      .from('students')
      .select('*')
      .eq('school_id', params.schoolId);

    if (params.isActive !== undefined) {
      query = query.eq('is_active', params.isActive);
    }

    if (params.grade !== undefined) {
      query = query.eq('grade', params.grade);
    }

    if (params.section) {
      query = query.eq('section', params.section);
    }

    query = query.order('full_name_ar', { ascending: true });

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch students: ${error.message}`);
    }

    const students = (data || []) as any[];

    // Apply client-side search filter if provided
    let filteredStudents = students;
    if (params.searchTerm) {
      const searchLower = params.searchTerm.toLowerCase();
      filteredStudents = students.filter(s =>
        s.full_name_ar?.toLowerCase().includes(searchLower) ||
        s.full_name_en?.toLowerCase().includes(searchLower) ||
        s.person_id?.toString().includes(params.searchTerm!) ||
        s.id?.toString().includes(params.searchTerm!)
      );
    }

    this.cache.set(cacheKey, {
      data: filteredStudents,
      timestamp: Date.now(),
    });

    return filteredStudents;
  }

  async getStudentById(id: number): Promise<Student | null> {
    const { data, error } = await this.supabase
      .from('students')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Failed to fetch student: ${error.message}`);
    }

    return data;
  }

  async getStudentsByIds(ids: number[]): Promise<Student[]> {
    if (ids.length === 0) return [];

    const { data, error } = await this.supabase
      .from('students')
      .select('*')
      .in('id', ids);

    if (error) {
      throw new Error(`Failed to fetch students: ${error.message}`);
    }

    return data || [];
  }

  clearCache(): void {
    this.cache.clear();
  }

  getInitials(nameAr: string | null): string {
    if (!nameAr) return '؟';
    const parts = nameAr.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return nameAr.substring(0, 2);
  }

  formatGradeSection(grade: number, section: string): string {
    return `Grade ${grade}${section ? `-${section}` : ''}`;
  }
}

export const studentService = new StudentService();
