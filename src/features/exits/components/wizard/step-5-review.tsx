'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, User, MapPin, Clock, FileText, Loader2, Users, Calendar, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/types/database.types';
import { useTranslation } from '@/lib/i18n';

type Student = Database['public']['Tables']['students']['Row'];

interface DestinationWithTime {
  id: string;
  duration: number;
}

interface StudentAssignment {
  studentId: string;
  destinationId: string | null;
}

interface Step5ReviewProps {
  mode: 'single' | 'group';
  selectedStudentIds: string[];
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
  const { t, language } = useTranslation();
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

  const getStudentDestination = (studentId: string) => {
    return assignments.find(a => a.studentId === studentId)?.destinationId || selectedDestinations[0]?.id;
  };

  const getInitials = (nameAr: string | null) => {
    if (!nameAr) return '؟';
    const parts = String(nameAr).split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return nameAr.substring(0, 2);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const calculateReturnTime = (exitTime: Date, durationMinutes: number) => {
    const returnTime = new Date(exitTime);
    returnTime.setMinutes(returnTime.getMinutes() + durationMinutes);
    return returnTime;
  };

  // Current time as exit time (when request is created)
  const exitTime = new Date();

  // No loading spinner - show content immediately with cached data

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
        <h2 className="text-3xl font-black text-gray-900 mb-2">{t.exits.reviewAndSubmit}</h2>
        <p className="text-lg text-gray-600">{t.exits.checkEverything}</p>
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
              const initials = getInitials(student?.full_name_ar);

              return (
                <div key={student.id} className="space-y-4">
                  {/* Student */}
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-100 to-orange-200 text-orange-700 flex items-center justify-center font-bold">
                      {initials}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-900" dir="rtl">{student?.full_name_ar}</p>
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

                  <div className="h-px bg-gray-200" />

                  {/* Time Information */}
                  {destInfo && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-gray-700">
                          <Calendar className="w-5 h-5 text-blue-600" />
                          <span className="font-semibold">Exit Time:</span>
                        </div>
                        <span className="font-bold text-blue-600">{formatTime(exitTime)}</span>
                      </div>
                      
                      <div className="flex items-center justify-center">
                        <ArrowRight className="w-5 h-5 text-gray-400" />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-gray-700">
                          <Clock className="w-5 h-5 text-orange-600" />
                          <span className="font-semibold">Expected Return:</span>
                        </div>
                        <span className="font-bold text-orange-600">
                          {formatTime(calculateReturnTime(exitTime, duration))}
                        </span>
                      </div>

                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-2">
                        <p className="text-sm text-amber-800 text-center">
                          <span className="font-semibold">Duration:</span> {duration} minutes allowed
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

                {/* Time Information */}
                <div className="bg-gradient-to-r from-blue-50 to-orange-50 rounded-xl p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-semibold text-gray-700">Exit:</span>
                    </div>
                    <span className="font-bold text-blue-600">{formatTime(exitTime)}</span>
                  </div>
                  <div className="flex items-center justify-center my-1">
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-orange-600" />
                      <span className="text-sm font-semibold text-gray-700">Return:</span>
                    </div>
                    <span className="font-bold text-orange-600">
                      {formatTime(calculateReturnTime(exitTime, dest.duration))}
                    </span>
                  </div>
                </div>

                {/* Students List */}
                <div className="space-y-2 pl-12">
                  {assignedStudents.map((student) => {
                    const initials = getInitials(student?.full_name_ar);
                    return (
                      <div key={student.id} className="flex items-center gap-3 py-2">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-100 to-orange-200 text-orange-700 flex items-center justify-center font-bold text-sm">
                          {initials}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm" dir="rtl">{student?.full_name_ar}</p>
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
            {t.exits.submitExitRequest}
          </>
        )}
      </motion.button>
    </div>
  );
}
