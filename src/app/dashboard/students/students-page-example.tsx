/**
 * Students Page - Production Example
 * 
 * PURPOSE: Student management with search and filtering
 * - Search students by name or ID
 * - Filter by grade
 * - View student details
 * - Update student records
 * 
 * FEATURES:
 * - Automatic caching (React Query)
 * - Debounced search
 * - Optimistic updates
 * - Clean API integration
 * - Type-safe Supabase queries
 */

'use client';

import { useState } from 'react';
import { useStudents, useUpdateStudent } from '@/lib/data';
import { Search, Loader2 } from 'lucide-react';

// Type for student from Supabase
interface Student {
  id: number;
  full_name_ar: string;
  full_name_en: string | null;
  grade: string;
  section: string;
  student_id_number: string;
  is_active: boolean;
}

export function StudentsPageExample() {
  const [search, setSearch] = useState('');
  const [grade, setGrade] = useState<string>();
  
  // Clean data fetching with proper typing
  const { data: students = [], isLoading, error } = useStudents({
    search,
    grade,
    active: true,
  });
  
  // Mutation with automatic cache invalidation
  const updateMutation = useUpdateStudent();
  
  if (error) {
    return (
      <div className="p-6 bg-red-50 rounded-lg">
        <p className="text-red-600">Error: {error.message}</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Students</h1>
        <p className="text-slate-600">Manage student records</p>
      </div>
      
      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>
        
        <select
          value={grade || ''}
          onChange={(e) => setGrade(e.target.value || undefined)}
          className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500"
        >
          <option value="">All Grades</option>
          {[7, 8, 9, 10, 11, 12].map(g => (
            <option key={g} value={g}>Grade {g}</option>
          ))}
        </select>
      </div>
      
      {/* Results */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            {students.length} students found
          </p>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {students.map((student: Student) => (
              <div
                key={student.id}
                className="p-4 bg-white border rounded-lg hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      {student.full_name_en || student.full_name_ar}
                    </h3>
                    <p className="text-sm text-slate-600" dir="rtl">
                      {student.full_name_ar}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-violet-100 text-violet-700 text-xs font-bold rounded">
                    {student.grade}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Section</span>
                    <span className="font-semibold">{student.section}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Student ID</span>
                    <span className="font-mono text-xs">{student.student_id_number}</span>
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    updateMutation.mutate({
                      id: student.id,
                      updates: { risk_score: 0.3 }
                    }, {
                      onSuccess: () => console.log('Updated!'),
                      onError: (err) => console.error('Failed:', err)
                    });
                  }}
                  disabled={updateMutation.isPending}
                  className="mt-4 w-full py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium disabled:opacity-50"
                >
                  {updateMutation.isPending ? 'Updating...' : 'Update Risk Score'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
