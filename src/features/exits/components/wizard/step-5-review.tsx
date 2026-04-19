'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, User, MapPin, Clock, FileText, Loader2, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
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

interface Step5ReviewProps {
  mode: 'single' | 'group';
  selectedStudentIds: number[];
  selectedDestinations: DestinationWithTime[];
  assignments: StudentAssignment[];
  reason: string;
  isSubmitting: boolean;
  onSubmit: () => void;
}

const DESTINATIONS = [
  { id: 'clinic', name_ar: 'العيادة', name_en: 'Clinic', icon: '🏥' },
  { id: 'office', name_ar: 'المكتب', name_en: 'Office', icon: '🏢' },
  { id: 'library', name_ar: 'المكتبة', name_en: 'Library', icon: '📚' },
  { id: 'restroom', name_ar: 'دورة المياه', name_en: 'Restroom', icon: '🚻' },
  { id: 'home', name_ar: 'المنزل', name_en: 'Going Home', icon: '🏠' },
  { id: 'other', name_ar: 'أخرى', name_en: 'Other', icon: '📍' },
];

export function Step5Review({ 
  mode,
  selectedStudentIds, 
  selectedDestinations, 
  assignments,
  reason,
  isSubmitting,
  onSubmit 
}: Step5ReviewProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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

  const getDestinationInfo = (destId: string) => {
    return DESTINATIONS.find(d => d.id === destId);
  };

  const getDestinationDuration = (destId: string) => {
    return selectedDestinations.find(d => d.id === destId)?.duration || 0;
  };

  const getStudentDestination = (studentId: number) => {
    return assignments.find(a => a.studentId === studentId)?.destinationId || selectedDestinations[0]?.id;
  };

  const getInitials = (nameAr: string | null) => {
    if (!nameAr) return '؟';
    const parts = nameAr.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return nameAr.substring(0, 2);
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-16">
        <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-4" />
        <p className="text-gray-600 font-semibold text-lg">Loading review...</p>
      </div>
    );
  }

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
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-green-600 mb-4 shadow-lg"
        >
          <CheckCircle2 className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">Review & Submit</h2>
        <p className="text-lg text-gray-600">Check everything looks good</p>
      </motion.div>

      {/* Review Cards */}
      <div className="space-y-4">
        {/* Students & Destinations */}
        {mode === 'single' ? (
          // Single Mode - Simple Card
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-[0_4px_0_0_#E5E5E5]"
          >
            {students.map((student) => {
              const destId = getStudentDestination(student.id);
              const destInfo = getDestinationInfo(destId);
              const duration = getDestinationDuration(destId);
              const initials = getInitials(student.full_name_ar);

              return (
                <div key={student.id} className="space-y-4">
                  {/* Student */}
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-100 to-orange-200 text-orange-700 flex items-center justify-center font-bold">
                      {initials}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-900" dir="rtl">{student.full_name_ar}</p>
                      <p className="text-sm text-gray-600">Grade {student.grade}{student.section ? `-${student.section}` : ''}</p>
                    </div>
                  </div>

                  <div className="h-px bg-gray-200" />

                  {/* Destination */}
                  {destInfo && (
                    <div className="flex items-center gap-4">
                      <div className="text-3xl">{destInfo.icon}</div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-900" dir="rtl">{destInfo.name_ar}</p>
                        <p className="text-sm text-gray-600 flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {duration} minutes
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </motion.div>
        ) : (
          // Group Mode - Destination Cards with Students
          selectedDestinations.map((dest, index) => {
            const destInfo = getDestinationInfo(dest.id);
            const assignedStudents = students.filter(s => 
              getStudentDestination(s.id) === dest.id
            );

            if (!destInfo || assignedStudents.length === 0) return null;

            return (
              <motion.div
                key={dest.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-[0_4px_0_0_#E5E5E5]"
              >
                {/* Destination Header */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-3xl">{destInfo.icon}</div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-900 text-lg" dir="rtl">{destInfo.name_ar}</p>
                    <p className="text-sm text-gray-600 flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {dest.duration}m
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {assignedStudents.length} student{assignedStudents.length !== 1 ? 's' : ''}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Students List */}
                <div className="space-y-2 pl-12">
                  {assignedStudents.map((student) => {
                    const initials = getInitials(student.full_name_ar);
                    return (
                      <div key={student.id} className="flex items-center gap-3 py-2">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-100 to-orange-200 text-orange-700 flex items-center justify-center font-bold text-sm">
                          {initials}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm" dir="rtl">{student.full_name_ar}</p>
                          <p className="text-xs text-gray-600">Grade {student.grade}{student.section ? `-${student.section}` : ''}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })
        )}

        {/* Reason */}
        {reason && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl p-6 shadow-[0_4px_0_0_#E5E5E5]"
          >
            <div className="flex items-start gap-4">
              <FileText className="w-6 h-6 text-gray-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="font-bold text-gray-900 mb-2">Additional Notes</p>
                <p className="text-gray-700">{reason}</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Submit Button */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        onClick={onSubmit}
        disabled={isSubmitting}
        whileHover={!isSubmitting ? { scale: 1.02, y: -2 } : {}}
        whileTap={!isSubmitting ? { scale: 0.98 } : {}}
        className={`w-full py-5 rounded-2xl font-bold text-lg transition-all border-0 flex items-center justify-center gap-2 ${
          isSubmitting
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-[0_4px_0_0_#D1D5DB]'
            : 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-[0_6px_0_0_#16A34A] hover:shadow-[0_8px_0_0_#16A34A] active:shadow-[0_3px_0_0_#16A34A]'
        }`}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-6 h-6 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <CheckCircle2 className="w-6 h-6" />
            Submit Exit Request
          </>
        )}
      </motion.button>
    </div>
  );
}
