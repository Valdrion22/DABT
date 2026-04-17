/**
 * Student List Sheet
 * Bottom sheet with tabs for All/Present/Absent students
 * Optimized for instant rendering and smooth scrolling on all devices
 */

'use client';

import { useState, useMemo, useCallback, memo } from 'react';
import { SheetContainer } from './sheet-container';
import { StudentCard } from '../cards/student-card';
import { Student } from '@/lib/scanner/types';
import { Search, Users } from 'lucide-react';

export interface StudentListSheetProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  onStudentStatusChange: (studentId: string, status: 'present' | 'absent' | 'late') => void;
}

type TabType = 'all' | 'present' | 'absent';

export function StudentListSheet({
  isOpen,
  onClose,
  students,
  onStudentStatusChange,
}: StudentListSheetProps) {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);

  // Filter students by tab
  const filteredStudents = useMemo(() => {
    let filtered = students;

    // Filter by tab
    if (activeTab === 'present') {
      filtered = filtered.filter(s => s.status === 'present');
    } else if (activeTab === 'absent') {
      filtered = filtered.filter(s => s.status === 'absent');
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        s =>
          s.fullNameAr.toLowerCase().includes(query) ||
          s.fullNameEn?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [students, activeTab, searchQuery]);

  // Calculate counts
  const counts = useMemo(() => {
    return {
      all: students.length,
      present: students.filter(s => s.status === 'present').length,
      absent: students.filter(s => s.status === 'absent').length,
    };
  }, [students]);

  const handleStudentClick = useCallback((studentId: string) => {
    setExpandedStudentId(prev => prev === studentId ? null : studentId);
  }, []);

  const handleStatusChange = useCallback((studentId: string, status: 'present' | 'absent' | 'late') => {
    onStudentStatusChange(studentId, status);
    setExpandedStudentId(null);
  }, [onStudentStatusChange]);

  return (
    <SheetContainer isOpen={isOpen} onClose={onClose} initialHeight="full">
      <div className="flex flex-col h-full pb-4">
        {/* Fixed Header Section */}
        <div className="flex-shrink-0 space-y-3 sm:space-y-4 mb-3 sm:mb-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 sm:py-3.5 bg-zinc-50/80 backdrop-blur-xl border border-zinc-200/50 rounded-2xl text-sm sm:text-base text-left placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 focus:bg-white transition-all duration-200 shadow-sm"
              aria-label="Search students by name"
            />
          </div>

          {/* Tabs */}
          <div className="relative">
            <div className="flex gap-1 bg-zinc-100/80 backdrop-blur-xl rounded-2xl p-1.5 shadow-inner">
              <TabButton
                active={activeTab === 'all'}
                onClick={() => setActiveTab('all')}
                label="All"
                count={counts.all}
              />
              <TabButton
                active={activeTab === 'present'}
                onClick={() => setActiveTab('present')}
                label="Present"
                count={counts.present}
              />
              <TabButton
                active={activeTab === 'absent'}
                onClick={() => setActiveTab('absent')}
                label="Absent"
                count={counts.absent}
              />
            </div>
          </div>
        </div>

        {/* Scrollable Student List */}
        <div 
          className="flex-1 overflow-y-auto overscroll-contain -mx-5 px-5 sm:-mx-6 sm:px-6 scrollbar-hide"
          style={{
            WebkitOverflowScrolling: 'touch', // Smooth scrolling on iOS
          }}
        >
          <div className="space-y-2 pb-4">
            {filteredStudents.length === 0 ? (
              <div className="text-center py-12 sm:py-16">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-zinc-100 rounded-3xl mb-3 opacity-30" aria-hidden="true">
                  <Users className="w-8 h-8 text-zinc-400" />
                </div>
                <p className="text-zinc-400 text-sm font-medium">
                  {searchQuery ? 'No students match your search' : 'No students found'}
                </p>
              </div>
            ) : (
              filteredStudents.map((student) => (
                <StudentCardWrapper
                  key={student.id}
                  student={student}
                  isExpanded={expandedStudentId === student.id}
                  onStudentClick={handleStudentClick}
                  onStatusChange={handleStatusChange}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </SheetContainer>
  );
}

// Memoized wrapper to prevent unnecessary re-renders
const StudentCardWrapper = memo(function StudentCardWrapper({
  student,
  isExpanded,
  onStudentClick,
  onStatusChange,
}: {
  student: Student;
  isExpanded: boolean;
  onStudentClick: (id: string) => void;
  onStatusChange: (id: string, status: 'present' | 'absent' | 'late') => void;
}) {
  return (
    <div onClick={() => onStudentClick(student.id)}>
      <StudentCard
        student={student}
        showActions={isExpanded}
        onStatusChange={(status) => onStatusChange(student.id, status)}
      />
    </div>
  );
});

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}

const TabButton = memo(function TabButton({ active, onClick, label, count }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 relative px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
        active
          ? 'bg-white text-zinc-900 shadow-lg shadow-zinc-900/5'
          : 'text-zinc-600 hover:text-zinc-900 active:scale-95'
      }`}
      aria-pressed={active}
      aria-label={`${label} students: ${count}`}
    >
      <span>{label}</span>
      <span
        className={`ml-1 sm:ml-1.5 text-xs ${
          active ? 'text-zinc-500' : 'text-zinc-400'
        }`}
      >
        {count}
      </span>
    </button>
  );
});
