'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, User, AlertTriangle, Star, FileText, Clock, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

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
  const [student, setStudent] = useState<any>(null);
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
      } catch (error) {
        console.error('Failed to fetch student:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchStudent();
  }, [studentId]);

  const gradient = behaviorType === 'positive'
    ? { from: '#10B981', via: '#059669', to: '#047857' }
    : { from: '#EF4444', via: '#DC2626', to: '#B91C1C' };

  const behaviorLabels: Record<string, { ar: string; en: string }> = {
    // Positive
    excellent_homework: { ar: 'واجب منزلي ممتاز', en: 'Excellent Homework' },
    class_participation: { ar: 'مشاركة فعالة', en: 'Active Participation' },
    helping_others: { ar: 'مساعدة الزملاء', en: 'Helping Others' },
    // Negative
    disruption: { ar: 'إزعاج الصف', en: 'Class Disruption' },
    disrespect: { ar: 'عدم الاحترام', en: 'Disrespect' },
    no_homework: { ar: 'عدم إحضار الواجب', en: 'Missing Homework' },
  };

  const behaviorLabel = behaviorId ? behaviorLabels[behaviorId] || { ar: behaviorId, en: behaviorId } : { ar: 'غير محدد', en: 'Not specified' };

  const elapsedTime = Math.floor((Date.now() - startTime) / 1000);

  return (
    <div className="space-y-6 flex-1 flex flex-col min-h-[60vh]">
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
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via}, ${gradient.to})`,
          }}
        >
          <CheckCircle2 className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">Review & Submit</h2>
        <p className="text-lg text-gray-600">Check everything looks good</p>
      </motion.div>

      {/* Time Badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-purple-50 border border-purple-200 mx-auto"
      >
        <Zap className="w-4 h-4 text-purple-600" />
        <span className="text-sm font-semibold text-purple-700">
          Completed in {elapsedTime}s
        </span>
      </motion.div>

      {/* Review Cards */}
      <div className="space-y-4 flex-1">
        {/* Student Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100"
        >
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-semibold text-gray-500">Student</span>
          </div>
          
          {isLoading ? (
            <div className="animate-pulse flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gray-200" />
              <div className="flex-1">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ) : student ? (
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white"
                style={{
                  background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via})`,
                }}
              >
                {student.full_name_ar?.charAt(0) || '?'}
              </div>
              <div className="flex-1">
                <p className="text-xl font-bold text-gray-900" dir="rtl">
                  {student.full_name_ar}
                </p>
                <p className="text-sm text-gray-600">
                  Grade {student.grade_level} • #{student.student_number}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">Student not found</p>
          )}
        </motion.div>

        {/* Behavior Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100"
        >
          <div className="flex items-center gap-2 mb-4">
            {behaviorType === 'positive' ? (
              <Star className="w-5 h-5 text-emerald-500" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-red-500" />
            )}
            <span className="text-sm font-semibold text-gray-500">Behavior</span>
          </div>
          
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500 mb-1">Type</p>
              <p className="text-lg font-bold" dir="rtl" style={{ color: gradient.from }}>
                {behaviorLabel.ar}
              </p>
              <p className="text-sm text-gray-600">{behaviorLabel.en}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500 mb-1">
                {behaviorType === 'positive' ? 'Stars' : 'Severity'}
              </p>
              <div className="flex items-center gap-2">
                {behaviorType === 'positive' ? (
                  <div className="flex gap-1">
                    {[...Array(severityLevel)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                ) : (
                  <div
                    className="px-3 py-1 rounded-full text-sm font-bold"
                    style={{
                      background: `${gradient.from}20`,
                      color: gradient.from,
                    }}
                  >
                    Level {severityLevel}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Details Card */}
        {details && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100"
          >
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-gray-400" />
              <span className="text-sm font-semibold text-gray-500">Additional Notes</span>
            </div>
            <p className="text-gray-700 leading-relaxed" dir="rtl">
              {details}
            </p>
          </motion.div>
        )}

        {/* Context Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 border-2 border-purple-200"
        >
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-semibold text-purple-700">Auto-detected Context</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-purple-600 mb-1">Period</p>
              <p className="font-bold text-purple-900">2</p>
            </div>
            <div>
              <p className="text-purple-600 mb-1">Subject</p>
              <p className="font-bold text-purple-900" dir="rtl">اللغة العربية</p>
            </div>
            <div>
              <p className="text-purple-600 mb-1">Room</p>
              <p className="font-bold text-purple-900">207</p>
            </div>
            <div>
              <p className="text-purple-600 mb-1">Time</p>
              <p className="font-bold text-purple-900">{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Submit Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <motion.button
          whileHover={!isSubmitting ? { scale: 1.02, y: -2 } : {}}
          whileTap={!isSubmitting ? { scale: 0.98 } : {}}
          onClick={onSubmit}
          disabled={isSubmitting}
          className="w-full py-5 rounded-2xl font-bold text-lg text-white shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via}, ${gradient.to})`,
          }}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <motion.div
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
              Submitting...
            </span>
          ) : (
            'Submit Behavior Report'
          )}
        </motion.button>
      </motion.div>
    </div>
  );
}
