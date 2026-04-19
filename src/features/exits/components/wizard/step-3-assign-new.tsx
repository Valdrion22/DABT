'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/lib/supabase/types';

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

const DESTINATION_MAP: Record<string, { name_ar: string; name_en: string; icon: string }> = {
  classroom: { name_ar: 'الفصل الدراسي', name_en: 'Classroom', icon: '🏫' },
  science_lab: { name_ar: 'مختبر العلوم', name_en: 'Science Lab', icon: '🔬' },
  computer_lab: { name_ar: 'مختبر الحاسوب', name_en: 'Computer Lab', icon: '💻' },
  language_lab: { name_ar: 'مختبر اللغات', name_en: 'Language Lab', icon: '🗣️' },
  resource_center: { name_ar: 'مركز مصادر التعلم', name_en: 'Learning Resource Center', icon: '📖' },
  art_room: { name_ar: 'غرفة الفنون', name_en: 'Art Room', icon: '🎨' },
  music_room: { name_ar: 'غرفة الموسيقى', name_en: 'Music Room', icon: '🎵' },
  theater: { name_ar: 'المسرح المدرسي', name_en: 'School Theater', icon: '🎭' },
  football_field: { name_ar: 'ملعب كرة القدم', name_en: 'Football Field', icon: '⚽' },
  basketball_court: { name_ar: 'ملعب كرة السلة', name_en: 'Basketball Court', icon: '🏀' },
  volleyball_court: { name_ar: 'ملعب الكرة الطائرة', name_en: 'Volleyball Court', icon: '🏐' },
  cafeteria: { name_ar: 'الكافتيريا', name_en: 'Cafeteria', icon: '🍽️' },
  restroom: { name_ar: 'دورة المياه', name_en: 'Restroom', icon: '🚻' },
  clinic: { name_ar: 'العيادة', name_en: 'School Clinic', icon: '🏥' },
  principal_office: { name_ar: 'مكتب المدير', name_en: 'Principal Office', icon: '👔' },
  vice_principal_office: { name_ar: 'مكتب الوكيل', name_en: 'Vice Principal Office', icon: '📋' },
  teachers_room: { name_ar: 'غرفة المعلمين', name_en: 'Teachers Room', icon: '👨‍🏫' },
  student_affairs: { name_ar: 'شؤون الطلاب', name_en: 'Student Affairs Office', icon: '📝' },
  going_to_teacher: { name_ar: 'الذهاب إلى معلم', name_en: 'Going to a Teacher', icon: '👨‍🏫' },
  home: { name_ar: 'المنزل', name_en: 'Going Home', icon: '🏠' },
};

export function Step3Assign({
  mode,
  selectedStudentIds,
  selectedDestinations,
  assignments,
  onUpdateAssignment,
  onContinue,
}: Step3AssignProps) {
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

    fetchStudents();
  }, [selectedStudentIds]);

  const getInitials = (nameAr: string | null) => {
    if (!nameAr) return '؟';
    const parts = nameAr.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return nameAr.substring(0, 2);
  };

  const getStudentAssignment = (studentId: number) => {
    return assignments.find(a => a.studentId === studentId);
  };

  const getStudentsForDestination = (destId: string) => {
    return assignments
      .filter(a => a.destinationId === destId)
      .map(a => students.find(s => s.id === a.studentId))
      .filter(Boolean) as Student[];
  };

  const handleDragStart = (studentId: number) => {
    setDraggedStudent(studentId);
  };

  const handleDragEnd = () => {
    setDraggedStudent(null);
  };

  const handleDrop = (destId: string) => {
    if (draggedStudent) {
      onUpdateAssignment(draggedStudent, destId);
      setDraggedStudent(null);
    }
  };

  const allAssigned = assignments.every(a => a.destinationId !== null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-semibold">Loading students...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 min-h-[calc(100dvh-200px)] flex flex-col pb-32">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center flex-shrink-0"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 mb-4 shadow-lg"
        >
          <span className="text-3xl">🎯</span>
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">Assign Students</h2>
        <p className="text-lg text-gray-600">
          Drag students to their destinations
        </p>
      </motion.div>

      {/* Destinations at Top */}
      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-4 shadow-inner flex-shrink-0">
        <p className="text-sm font-bold text-purple-900 mb-3 text-center">📍 Drop Students Here</p>
        <div 
          className="grid grid-cols-2 gap-3 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          style={{
            maxHeight: 'calc(40dvh)',
          }}
        >
          {selectedDestinations.map((dest, index) => {
            const destInfo = DESTINATION_MAP[dest.id] || { name_ar: dest.id, name_en: dest.id, icon: '📍' };
            const studentsHere = getStudentsForDestination(dest.id);
            const isDragOver = draggedStudent !== null;

            return (
              <motion.div
                key={dest.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(dest.id)}
                className={`bg-white rounded-xl p-4 min-h-[120px] transition-all ${
                  isDragOver ? 'ring-2 ring-purple-500 ring-offset-2 scale-105' : ''
                }`}
              >
                <div className="text-center mb-3">
                  <div className="text-2xl mb-1">{destInfo.icon}</div>
                  <p className="font-bold text-sm text-gray-900" dir="rtl">{destInfo.name_ar}</p>
                  <p className="text-xs text-gray-600">{destInfo.name_en}</p>
                  <p className="text-xs text-purple-600 font-semibold mt-1">{dest.duration} min</p>
                </div>

                {/* Students assigned here */}
                <div className="space-y-2">
                  {studentsHere.map((student) => (
                    <motion.div
                      key={student.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center gap-2 bg-purple-50 rounded-lg p-2"
                    >
                      <div className="w-8 h-8 rounded-lg bg-purple-200 flex items-center justify-center text-xs font-bold text-purple-700">
                        {getInitials(student.full_name_ar)}
                      </div>
                      <p className="text-xs font-semibold text-gray-900 truncate flex-1" dir="rtl">
                        {student.full_name_ar}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Students at Bottom */}
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-4 shadow-inner flex-1 overflow-hidden flex flex-col">
        <p className="text-sm font-bold text-gray-900 mb-3 text-center flex-shrink-0">👥 Drag Students to Destinations</p>
        <div 
          className="grid grid-cols-2 gap-3 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex-1"
          style={{
            maxHeight: 'calc(35dvh)',
          }}
        >
          {students.map((student, index) => {
            const assignment = getStudentAssignment(student.id);
            const isAssigned = assignment?.destinationId !== null;
            const isDragging = draggedStudent === student.id;

            return (
              <motion.div
                key={student.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                draggable
                onDragStart={() => handleDragStart(student.id)}
                onDragEnd={handleDragEnd}
                className={`bg-white rounded-xl p-4 cursor-move transition-all ${
                  isDragging ? 'opacity-50 scale-95' : ''
                } ${isAssigned ? 'opacity-50' : 'hover:shadow-lg hover:scale-105'}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center font-bold text-purple-700">
                    {getInitials(student.full_name_ar)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-gray-900 truncate" dir="rtl">
                      {student.full_name_ar}
                    </p>
                    <p className="text-xs text-gray-600">
                      Grade {student.grade}{student.section ? `-${student.section}` : ''}
                    </p>
                  </div>
                  {isAssigned && (
                    <div className="text-green-500">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Fixed Continue Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-0 left-0 right-0 px-4 z-50 bg-gradient-to-t from-white via-white to-transparent pt-4"
        style={{
          paddingBottom: 'max(env(safe-area-inset-bottom), 1.5rem)',
        }}
      >
        <div className="max-w-3xl mx-auto">
          <motion.button
            whileHover={allAssigned ? { scale: 1.02, y: -2 } : {}}
            whileTap={allAssigned ? { scale: 0.98 } : {}}
            onClick={onContinue}
            disabled={!allAssigned}
            className={`w-full py-5 rounded-2xl font-bold text-lg transition-all ${
              allAssigned
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-[0_6px_0_0_#7E22CE] hover:shadow-[0_8px_0_0_#7E22CE] hover:-translate-y-0.5 active:shadow-[0_3px_0_0_#7E22CE] active:translate-y-0.5'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-[0_4px_0_0_#D1D5DB]'
            }`}
          >
            {allAssigned 
              ? 'Continue to Details'
              : `Assign ${assignments.filter(a => !a.destinationId).length} more student${assignments.filter(a => !a.destinationId).length > 1 ? 's' : ''}`
            }
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
