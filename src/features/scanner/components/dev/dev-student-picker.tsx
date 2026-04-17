'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Student } from '@/lib/scanner/types';

interface DevStudentPickerProps {
  students: Student[];
  selectedId: string;
  onSelect: (studentId: string) => void;
}

/**
 * Dev Student Picker
 * 
 * Dropdown for selecting students in dev mode
 */
export function DevStudentPicker({
  students,
  selectedId,
  onSelect,
}: DevStudentPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedStudent = students.find(s => s.id === selectedId);

  // Filter students by search query
  const filteredStudents = students.filter(student =>
    student.fullNameAr.includes(searchQuery) ||
    student.fullNameEn?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.id.includes(searchQuery)
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleSelect = (studentId: string) => {
    onSelect(studentId);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div ref={dropdownRef} className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg hover:border-zinc-400 transition-colors"
      >
        <span className="text-zinc-900 truncate">
          {selectedStudent ? selectedStudent.fullNameAr : 'Select a student...'}
        </span>
        <svg
          className={`h-4 w-4 text-zinc-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 w-full mt-2 bg-white border border-zinc-200 rounded-lg shadow-xl overflow-hidden"
          >
            {/* Search Input */}
            <div className="p-2 border-b border-zinc-200">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search students..."
                className="w-full px-3 py-2 text-sm bg-zinc-50 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                autoFocus
              />
            </div>

            {/* Student List */}
            <div className="max-h-64 overflow-y-auto">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <button
                    key={student.id}
                    onClick={() => handleSelect(student.id)}
                    className={`
                      w-full px-3 py-2 text-left text-sm hover:bg-zinc-50 transition-colors
                      ${student.id === selectedId ? 'bg-purple-50' : ''}
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-zinc-900 truncate">
                          {student.fullNameAr}
                        </div>
                        {student.fullNameEn && (
                          <div className="text-xs text-zinc-500 truncate">
                            {student.fullNameEn}
                          </div>
                        )}
                        <div className="text-xs text-zinc-400">
                          {student.grade} · {student.section}
                        </div>
                      </div>
                      <div className="ml-2 flex-shrink-0">
                        <StatusBadge status={student.status} />
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="px-3 py-8 text-center text-sm text-zinc-500">
                  No students found
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatusBadge({ status }: { status: Student['status'] }) {
  const config: Record<string, { color: string; label: string }> = {
    present: { color: 'bg-green-500', label: 'Present' },
    absent: { color: 'bg-red-500', label: 'Absent' },
    late: { color: 'bg-orange-500', label: 'Late' },
    no_card: { color: 'bg-zinc-400', label: 'No Card' },
    not_scanned: { color: 'bg-zinc-300', label: 'Not Scanned' },
    unknown: { color: 'bg-zinc-300', label: 'Unknown' },
  };

  const { color, label } = config[status || 'unknown'];

  return (
    <div className="flex items-center gap-1">
      <div className={`h-2 w-2 rounded-full ${color}`} />
      <span className="text-xs text-zinc-500">{label}</span>
    </div>
  );
}
