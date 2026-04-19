import { useState, useEffect, useCallback, useRef } from 'react';
import { studentService } from '@/lib/services/student.service';
import { authService } from '@/lib/services/auth.service';
import type { Database } from '@/lib/supabase/types';

type Student = Database['public']['Tables']['students']['Row'];

export interface UseStudentSearchReturn {
  students: Student[];
  isLoading: boolean;
  error: string | null;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  refetch: () => Promise<void>;
}

export function useStudentSearch(
  debounceMs: number = 300
): UseStudentSearchReturn {
  const [students, setStudents] = useState<Student[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const schoolIdRef = useRef<string | null>(null);

  const fetchStudents = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const authUser = await authService.getAuthenticatedUserWithSchool();
      schoolIdRef.current = authUser.schoolId;

      const data = await studentService.getStudentsBySchool({
        schoolId: authUser.schoolId,
        isActive: true,
      });

      setAllStudents(data);
      setStudents(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load students';
      setError(message);
      console.error('Failed to fetch students:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const filterStudents = useCallback((term: string) => {
    if (!term.trim()) {
      setStudents(allStudents);
      return;
    }

    const searchLower = term.toLowerCase();
    const filtered = allStudents.filter(s =>
      s.full_name_ar?.toLowerCase().includes(searchLower) ||
      s.full_name_en?.toLowerCase().includes(searchLower) ||
      s.person_id?.toString().includes(term) ||
      s.id?.toString().includes(term)
    );

    setStudents(filtered);
  }, [allStudents]);

  const debouncedSetSearchTerm = useCallback((term: string) => {
    setSearchTerm(term);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      filterStudents(term);
    }, debounceMs);
  }, [debounceMs, filterStudents]);

  useEffect(() => {
    fetchStudents();

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [fetchStudents]);

  return {
    students,
    isLoading,
    error,
    searchTerm,
    setSearchTerm: debouncedSetSearchTerm,
    refetch: fetchStudents,
  };
}
