'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { GripVertical, Users, Clock, CheckCircle2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/types/database.types';
import { useTranslation } from '@/lib/i18n';

type Student = Database['public']['Tables']['students']['Row'];

interface DestinationWithTime {
  id: string;
  duration: number;
}

interface StudentAssignment {
  studentId: number;
  destinationId: string | null;
}

interface Step3AssignProps {
  mode: 'single' | 'group';
  selectedStudentIds: number[];
  selectedDestinations: DestinationWithTime[];
  assignments: StudentAssignment[];
  onUpdateAssignment: (studentId: number, destinationId: string) => void;
  onContinue: () => void;
}

const DESTINATIONS = [
  { id: 'clinic', name_ar: 'العيادة', name_en: 'Clinic', icon: '🏥', color: 'from-red-500 to-pink-600' },
  { id: 'office', name_ar: 'المكتب', name_en: 'Office', icon: '🏢', color: 'from-blue-500 to-indigo-600' },
  { id: 'library', name_ar: 'المكتبة', name_en: 'Library', icon: '📚', color: 'from-green-500 to-emerald-600' },
  { id: 'restroom', name_ar: 'دورة المياه', name_en: 'Restroom', icon: '🚻', color: 'from-purple-500 to-violet-600' },
  { id: 'home', name_ar: 'المنزل', name_en: 'Going Home', icon: '🏠', color: 'from-orange-500 to-amber-600' },
  { id: 'other', name_ar: 'أخرى', name_en: 'Other', icon: '📍', color: 'from-gray-500 to-slate-600' },
];

export function Step3Assign({ 
  mode,
  selectedStudentIds, 
  selectedDestinations, 
  assignments,
  onUpdateAssignment,
  onContinue 
}: Step3AssignProps) {
  const { t, language } = useTranslation();
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [draggedStudent, setDraggedStudent] = useState<number | null>(null);

  useEffect(() => {
    async function fetchStudents() {
      try {
        const supabase = createClient();
        
        const { data, error } = await supabase
          .from('students')
          .select('*')
          .in('id', selectedStudentIds);

        if (error) throw error;
        setStudents(data || []);
      } catch (err) {
        console.error('Failed to fetch students:', err);
      } finally {
        setIsLoading(false);
      }
    }

    if (selectedStudentIds.length > 0) {
      fetchStudents();
    }
  }, [selectedStudentIds]);

  // Skip this step for single mode - must be after all hooks
  useEffect(() => {
    if (mode === 'single') {
      onContinue();
    }
  }, [mode, onContinue]);

  if (mode === 'single') {
    return null;
  }

  const getInitials = (nameAr: string | null) => {
    if (!nameAr) return '؟';
    const parts = String(nameAr).split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return nameAr.substring(0, 2);
  };

  const getDestinationInfo = (destId: string) => {
    return DESTINATIONS.find(d => d.id === destId);
  };

  const getDestinationDuration = (destId: string) => {
    return selectedDestinations.find(d => d.id === destId)?.duration || 0;
  };

  const getStudentsForDestination = (destId: string) => {
    return assignments
      .filter(a => a.destinationId === destId)
      .map(a => students.find(s => s.id === a.studentId))
      .filter(Boolean) as Student[];
  };

  const getUnassignedStudents = () => {
    return students.filter(s => 
      !assignments.some(a => a.studentId === s.id && a.destinationId !== null)
    );
  };

  const allAssigned = assignments.every(a => a.destinationId !== null);

  return (
    <div className="space-y-6 flex-1 flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 mb-4 shadow-lg"
        >
          <Users className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">{t.wizard.assignStudents}</h2>
        <p className="text-lg text-gray-600">{t.wizard.dragStudentsToDestinations}</p>
      </motion.div>

      {/* Unassigned Students Pool */}
      {getUnassignedStudents().length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-50 rounded-2xl p-5 shadow-[0_4px_0_0_#E5E5E5]"
        >
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-gray-600" />
            <h3 className="font-bold text-gray-900">Unassigned Students</h3>
            <span className="ml-auto bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm font-bold">
              {getUnassignedStudents().length}
            </span>
          </div>
          <div className="space-y-2">
            {getUnassignedStudents().map((student) => {
              const initials = getInitials(student?.full_name_ar);
              return (
                <motion.div
                  key={student.id}
                  layout
                  className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3 cursor-move"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <GripVertical className="w-5 h-5 text-gray-400" />
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-100 to-orange-200 text-orange-700 flex items-center justify-center font-bold text-sm">
                    {initials}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-900" dir="rtl">{student?.full_name_ar}</p>
                    <p className="text-xs text-gray-600">Grade {student.grade}{student.section ? `-${student.section}` : ''}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Destination Zones */}
      <div className="space-y-4">
        {selectedDestinations.map((dest, index) => {
          const destInfo = getDestinationInfo(dest.id);
          if (!destInfo) return null;
          
          const assignedStudents = getStudentsForDestination(dest.id);
          const duration = getDestinationDuration(dest.id);

          return (
            <motion.div
              key={dest.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-gradient-to-br ${destInfo.color} rounded-2xl p-5 shadow-[0_6px_0_0_rgba(0,0,0,0.2)]`}
            >
              {/* Destination Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="text-3xl">{destInfo.icon}</div>
                <div className="flex-1">
                  <h3 className="font-black text-white text-lg" dir="rtl">{destInfo.name_ar}</h3>
                  <div className="flex items-center gap-3 text-white/90 text-sm">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {duration}m
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {assignedStudents.length} student{assignedStudents.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              </div>

              {/* Drop Zone */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 min-h-[100px]">
                {assignedStudents.length === 0 ? (
                  <div className="text-center py-6 text-white/60">
                    <p className="text-sm font-semibold">{t.wizard.dragStudentsHere}</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {assignedStudents.map((student) => {
                      const initials = getInitials(student?.full_name_ar);
                      return (
                        <motion.div
                          key={student.id}
                          layout
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-white rounded-xl p-3 flex items-center gap-3 cursor-move"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <GripVertical className="w-4 h-4 text-gray-400" />
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-100 to-orange-200 text-orange-700 flex items-center justify-center font-bold text-sm">
                            {initials}
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900 text-sm" dir="rtl">{student?.full_name_ar}</p>
                            <p className="text-xs text-gray-600">Grade {student.grade}{student.section ? `-${student.section}` : ''}</p>
                          </div>
                          <button
                            onClick={() => onUpdateAssignment(student.id, '')}
                            className="text-gray-400 hover:text-gray-600 text-xs font-semibold"
                          >
                            Remove
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Quick Assign Buttons for Unassigned */}
              {getUnassignedStudents().length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {getUnassignedStudents().slice(0, 3).map((student) => {
                    const initials = getInitials(student?.full_name_ar);
                    return (
                      <motion.button
                        key={student.id}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onUpdateAssignment(student.id, dest.id)}
                        className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all"
                      >
                        <span className="w-6 h-6 rounded bg-white/30 flex items-center justify-center text-xs">
                          {initials}
                        </span>
                        Add
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Continue Button */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        onClick={onContinue}
        disabled={!allAssigned}
        whileHover={allAssigned ? { scale: 1.02, y: -2 } : {}}
        whileTap={allAssigned ? { scale: 0.98 } : {}}
        className={`w-full py-5 rounded-2xl font-bold text-lg transition-all border-0 flex items-center justify-center gap-2 ${
          allAssigned
            ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-[0_6px_0_0_#16A34A] hover:shadow-[0_8px_0_0_#16A34A] active:shadow-[0_3px_0_0_#16A34A]'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-[0_4px_0_0_#D1D5DB]'
        }`}
      >
        {allAssigned && <CheckCircle2 className="w-6 h-6" />}
        {allAssigned ? 'All Assigned - Continue' : `Assign ${getUnassignedStudents().length} more student${getUnassignedStudents().length !== 1 ? 's' : ''}`}
      </motion.button>
    </div>
  );
}
