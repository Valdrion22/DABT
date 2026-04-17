/**
 * Example: Student List Component
 * Shows the new clean API pattern
 */

'use client';

import { useStudents, useUpdateStudent } from '@/lib/data';
import { useState } from 'react';

export function StudentListExample() {
  const [filters, setFilters] = useState({ grade: '10', section: 'A' });
  
  // Clean, simple data fetching
  const { data: students, isLoading, error } = useStudents(filters);
  const updateMutation = useUpdateStudent();
  
  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  
  return (
    <div>
      <h2>Students - Grade {filters.grade}, Section {filters.section}</h2>
      
      <ul>
        {students?.map(student => (
          <li key={student.id}>
            {student.full_name_ar}
            <button
              onClick={() => {
                updateMutation.mutate({
                  id: student.id,
                  updates: { risk_score: 0.5 }
                });
              }}
            >
              Update Risk
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
