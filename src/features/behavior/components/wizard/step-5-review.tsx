'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, User, Tag, Star, AlertTriangle, FileText, Clock, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/lib/supabase/types';

type Student = Database['public']['Tables']['students']['Row'];

interface Step5ReviewProps {
  behaviorType: 'positive' | 'negative';
  studentId: number | null;
  behaviorId: string | null;
  severityLevel: number;
  details: string;
  isSubmitting: boolean;
  onSubmit: () => void;
  startTime: number;
}

const BEHAVIOR_MAP: Record<string, { name_ar: string; name_en: string; icon: string }> = {
  // Positive
  excellent_homework: { name_ar: 'واجب منزلي ممتاز', name_en: 'Excellent Homework', icon: '✍️' },
  class_participation: { name_ar: 'مشاركة فعالة', name_en: 'Active Participation', icon: '🙋' },
  helping_others: { name_ar: 'مساعدة الآخرين', name_en: 'Helping Others', icon: '🤝' },
  teamwork: { name_ar: 'العمل الجماعي', name_en: 'Teamwork', icon: '👥' },
  // Negative
  disruption: { name_ar: 'إزعاج الفصل', name_en: 'Class Disruption', icon: '📢' },
  no_homework: { name_ar: 'عدم إحضار الواجب', name_en: 'No Homework', icon: '📋' },
  disrespect: { name_ar: 'عدم الاحترام', name_en: 'Disrespect', icon: '😠' },
  late_arrival: { name_ar: 'التأخر', name_en: 'Late Arrival', icon: '⏱️' },
};

const SEVERITY_MAP = {
  positive: {
    1: { name_ar: 'سلوك جيد', name_en: 'Good', stars: 1, icon: '⭐' },
    2: { name_ar: 'سلوك ممتاز', name_en: 'Excellent', stars: 2, icon: '⭐⭐' },
    3: { name_ar: 'سلوك استثنائي', name_en: 'Outstanding', stars: 3, icon: '⭐⭐⭐' },
  },
  negative: {
    1: { name_ar: 'خاص', name_en: 'Private', badge: '🟡', icon: '⚠️' },
    2: { name_ar: 'مشترك', name_en: 'Shared', badge: '🟠', icon: '⚠️' },
    3: { name_ar: 'يتطلب إجراء', name_en: 'Action Required', badge: '🔴', icon: '⚠️' },
  }
};

export function Step5Review({
  behaviorType,
  studentId,
  behaviorId,
  severityLevel,
  details,
  isSubmitting,
  onSubmit,
  startTime
}: Step5ReviewProps) {
  const [student, setStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStudent() {
      if (!studentId) return;
      
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('students')
          .select('*')
          .eq('id', studentId)
          .single();

        if (error) throw error;
        setStudent(data);
      } catch (err) {
        console.error('Failed to fetch student:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchStudent();
  }, [studentId]);

  const behaviorInfo = behaviorId ? BEHAVIOR_MAP[behaviorId] : null;
  const severityInfo = SEVERITY_MAP[behaviorType][severityLevel as 1 | 2 | 3];

  const getInitials = (nameAr: string | null) => {
    if (!nameAr) return '؟';
    const parts = nameAr.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return nameAr.substring(0, 2);
  };

  const elapsedTime = Math.floor((Date.now() - startTime) / 1000);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 flex-1 flex flex-col pb-32">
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
          className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${
            behaviorType === 'positive' ? 'from-emerald-500 to-emerald-600' : 'from-orange-500 to-orange-600'
          } mb-4 shadow-lg`}
        >
          <CheckCircle2 className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">Review & Submit</h2>
        <p className="text-lg text-gray-600">Confirm all details before submitting</p>
      </motion.div>

      {/* Summary Cards */}
      <div className="space-y-4 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {/* Student Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-5 shadow-[0_4px_0_0_#E5E5E5]"
        >
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-gray-900">Student</h3>
          </div>
          {student && (
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                {getInitials(student.full_name_ar)}
              </div>
              <div>
                <p className="font-bold text-gray-900 text-lg" dir="rtl">
                  {student.full_name_ar || student.full_name_en}
                </p>
                <p className="text-sm text-gray-600">
                  Grade {student.grade}{student.section ? `-${student.section}` : ''}
                </p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Behavior Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-5 shadow-[0_4px_0_0_#E5E5E5]"
        >
          <div className="flex items-center gap-2 mb-4">
            <Tag className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-gray-900">Behavior</h3>
          </div>
          {behaviorInfo && (
            <div className="flex items-center gap-4">
              <div className="text-4xl">{behaviorInfo.icon}</div>
              <div>
                <p className="font-bold text-gray-900 text-lg" dir="rtl">
                  {behaviorInfo.name_ar}
                </p>
                <p className="text-sm text-gray-600">{behaviorInfo.name_en}</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Severity/Reward Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className={`bg-gradient-to-br ${
            behaviorType === 'positive' 
              ? 'from-emerald-500 to-emerald-600' 
              : 'from-orange-500 to-orange-600'
          } rounded-2xl p-5 shadow-[0_4px_0_0_rgba(0,0,0,0.15)] text-white`}
        >
          <div className="flex items-center gap-2 mb-4">
            {behaviorType === 'positive' ? (
              <Star className="w-5 h-5 text-white" fill="white" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-white" />
            )}
            <h3 className="font-bold text-white">
              {behaviorType === 'positive' ? 'Reward Level' : 'Severity Level'}
            </h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-4xl">{severityInfo.icon}</div>
            <div>
              <p className="font-bold text-white text-lg" dir="rtl">
                {severityInfo.name_ar}
              </p>
              <p className="text-sm text-white/90">{severityInfo.name_en}</p>
              {behaviorType === 'positive' && (
                <div className="flex gap-1 mt-2">
                  {Array.from({ length: (severityInfo as any).stars }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-white" fill="white" />
                  ))}
                </div>
              )}
              {behaviorType === 'negative' && (
                <p className="text-sm text-white/80 mt-1">
                  {(severityInfo as any).badge} Level {severityLevel}
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {/* Details Card */}
        {details && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl p-5 shadow-[0_4px_0_0_#E5E5E5]"
          >
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-gray-900">Additional Notes</h3>
            </div>
            <p className="text-gray-700 leading-relaxed" dir="rtl">
              {details}
            </p>
          </motion.div>
        )}

        {/* Time Tracker */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-4 flex items-center justify-center gap-3"
        >
          <Clock className="w-5 h-5 text-indigo-600" />
          <p className="text-sm font-semibold text-gray-700">
            Completed in {elapsedTime}s
          </p>
        </motion.div>
      </div>

      {/* Submit Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="fixed bottom-0 left-0 right-0 px-4 z-50 bg-gradient-to-t from-white via-white to-transparent pt-4"
        style={{
          paddingBottom: 'max(env(safe-area-inset-bottom), 1.5rem)',
        }}
      >
        <div className="max-w-3xl mx-auto">
          <motion.button
            whileHover={!isSubmitting ? { scale: 1.02, y: -2 } : {}}
            whileTap={!isSubmitting ? { scale: 0.98 } : {}}
            onClick={onSubmit}
            disabled={isSubmitting}
            className={`w-full py-5 rounded-2xl font-bold text-lg transition-all border-0 flex items-center justify-center gap-3 ${
              !isSubmitting
                ? `bg-gradient-to-r ${
                    behaviorType === 'positive'
                      ? 'from-emerald-500 to-emerald-600 shadow-[0_6px_0_0_#059669]'
                      : 'from-orange-500 to-orange-600 shadow-[0_6px_0_0_#EA580C]'
                  } text-white hover:shadow-[0_8px_0_0_rgba(0,0,0,0.15)] hover:-translate-y-0.5 active:shadow-[0_3px_0_0_rgba(0,0,0,0.15)] active:translate-y-0.5`
                : 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-[0_4px_0_0_#D1D5DB]'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-6 h-6" />
                <span>Submit Behavior Record</span>
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
