/**
 * Student roster data and attendance state management
 */

import { useState, useCallback } from 'react';

export interface Student {
  id: string;
  nameEn: string;
  nameAr: string;
  studentId: string;
  avatarUrl?: string;
  isPresent: boolean;
}

export function useStudentRoster(initialRoster: Student[] = []) {
  const [roster, setRoster] = useState<Student[]>(initialRoster);
  const [scannedIds, setScannedIds] = useState<Set<string>>(new Set());

  const markPresent = useCallback((studentId: string) => {
    setScannedIds((prev) => new Set(prev).add(studentId));
    setRoster((prev) =>
      prev.map((student) =>
        student.id === studentId ? { ...student, isPresent: true } : student
      )
    );
  }, []);

  const togglePresence = useCallback((studentId: string) => {
    setRoster((prev) =>
      prev.map((student) => {
        if (student.id === studentId) {
          const newPresence = !student.isPresent;
          
          setScannedIds((ids) => {
            const newIds = new Set(ids);
            if (newPresence) {
              newIds.add(studentId);
            } else {
              newIds.delete(studentId);
            }
            return newIds;
          });

          return { ...student, isPresent: newPresence };
        }
        return student;
      })
    );
  }, []);

  const reset = useCallback(() => {
    setScannedIds(new Set());
    setRoster((prev) =>
      prev.map((student) => ({ ...student, isPresent: false }))
    );
  }, []);

  const presentCount = roster.filter((s) => s.isPresent).length;
  const absentCount = roster.length - presentCount;
  const percentage =
    roster.length > 0 ? Math.round((presentCount / roster.length) * 100) : 0;

  return {
    roster,
    scannedIds,
    presentCount,
    absentCount,
    percentage,
    totalCount: roster.length,
    markPresent,
    togglePresence,
    reset,
  };
}
