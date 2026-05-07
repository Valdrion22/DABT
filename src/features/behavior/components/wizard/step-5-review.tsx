'use client';

import { motion } from 'framer-motion';
import { Check, User, Tag, Star, AlertTriangle, FileText, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useCachedStudent } from '@/lib/hooks/use-data';
import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/types/database.types';
import { useTranslation } from '@/lib/i18n';

type Student = Database['public']['Tables']['students']['Row'];

interface Step5ReviewProps {
  behaviorType: 'positive' | 'negative';
  studentId: string | null;
  behaviorId: string | null;
  severityLevel: number;
  details: string;
  isSubmitting: boolean;
  onSubmit: () => void;
  startTime: number;
}

const BEHAVIOR_MAP: Record<string, { name_ar: string; name_en: string; icon: string }> = {
  // Positive - Academic
  excellent_homework: { name_ar: 'واجب منزلي ممتاز', name_en: 'Excellent Homework', icon: '✍️' },
  class_participation: { name_ar: 'مشاركة فعالة', name_en: 'Active Participation', icon: '🙋' },
  test_improvement: { name_ar: 'تحسن في الاختبارات', name_en: 'Test Improvement', icon: '📈' },
  creative_thinking: { name_ar: 'تفكير إبداعي', name_en: 'Creative Thinking', icon: '💡' },
  // Positive - Character
  helping_others: { name_ar: 'مساعدة الآخرين', name_en: 'Helping Others', icon: '🤝' },
  respect: { name_ar: 'احترام الآخرين', name_en: 'Showing Respect', icon: '🙏' },
  honesty: { name_ar: 'الصدق والأمانة', name_en: 'Honesty', icon: '💎' },
  leadership: { name_ar: 'القيادة', name_en: 'Leadership', icon: '👑' },
  // Positive - Social
  teamwork: { name_ar: 'العمل الجماعي', name_en: 'Teamwork', icon: '👥' },
  conflict_resolution: { name_ar: 'حل النزاعات', name_en: 'Conflict Resolution', icon: '🕊️' },
  communication: { name_ar: 'التواصل الفعال', name_en: 'Communication', icon: '💬' },
  empathy: { name_ar: 'التعاطف', name_en: 'Empathy', icon: '❤️' },
  // Negative - Classroom
  disruption: { name_ar: 'إزعاج الفصل', name_en: 'Class Disruption', icon: '📢' },
  talking: { name_ar: 'التحدث بدون إذن', name_en: 'Talking Without Permission', icon: '🗣️' },
  sleeping: { name_ar: 'النوم في الفصل', name_en: 'Sleeping in Class', icon: '😴' },
  phone_use: { name_ar: 'استخدام الهاتف', name_en: 'Phone Use', icon: '📱' },
  // Negative - Academic
  no_homework: { name_ar: 'عدم إحضار الواجب', name_en: 'No Homework', icon: '📋' },
  cheating: { name_ar: 'الغش', name_en: 'Cheating', icon: '👀' },
  late_submission: { name_ar: 'تأخر في التسليم', name_en: 'Late Submission', icon: '⏰' },
  no_materials: { name_ar: 'عدم إحضار الأدوات', name_en: 'No Materials', icon: '🎒' },
  // Negative - Conduct
  disrespect: { name_ar: 'عدم الاحترام', name_en: 'Disrespect', icon: '😠' },
  fighting: { name_ar: 'الشجار', name_en: 'Fighting', icon: '🥊' },
  bullying: { name_ar: 'التنمر', name_en: 'Bullying', icon: '😢' },
  vandalism: { name_ar: 'التخريب', name_en: 'Vandalism', icon: '🔨' },
  // Negative - Attendance
  late_arrival: { name_ar: 'التأخر', name_en: 'Late Arrival', icon: '⏱️' },
  skipping_class: { name_ar: 'الغياب عن الحصة', name_en: 'Skipping Class', icon: '🚪' },
  leaving_without_permission: { name_ar: 'المغادرة بدون إذن', name_en: 'Leaving Without Permission', icon: '🏃' },
  uniform_violation: { name_ar: 'مخالفة الزي', name_en: 'Uniform Violation', icon: '👔' },
};

const SEVERITY_MAP = {
  positive: {
    1: { name_ar: 'سلوك جيد', name_en: 'Good', stars: 1 },
    2: { name_ar: 'سلوك ممتاز', name_en: 'Excellent', stars: 2 },
    3: { name_ar: 'سلوك استثنائي', name_en: 'Outstanding', stars: 3 },
  },
  negative: {
    1: { name_ar: 'خاص', name_en: 'Private', badge: '🟡' },
    2: { name_ar: 'مشترك', name_en: 'Shared', badge: '🟠' },
    3: { name_ar: 'يتطلب إجراء', name_en: 'Action Required', badge: '🔴' },
  },
};

export function Step5Review({
  behaviorType,
  studentId,
  behaviorId,
  severityLevel,
  details,
  isSubmitting,
  onSubmit,
  startTime,
}: Step5ReviewProps) {
  const { t, language } = useTranslation();
  
  // Use cached student data for instant loading, fallback to fetch
  const { data: cachedStudent } = useCachedStudent(studentId || undefined);
  const [student, setStudent] = useState<Student | null>(cachedStudent);
  
  useEffect(() => {
    if (!cachedStudent && studentId) {
      const supabase = createClient();
      supabase
        .from('students')
        .select('*')
        .eq('id', studentId)
        .single()
        .then(({ data }) => {
          if (data) setStudent(data);
        });
    } else if (cachedStudent) {
      setStudent(cachedStudent);
    }
  }, [cachedStudent, studentId]);
  
  if (!student) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  const behaviorInfo = behaviorId ? BEHAVIOR_MAP[behaviorId] : null;
  const severityInfo = SEVERITY_MAP[behaviorType][severityLevel as 1 | 2 | 3];
  const accent = behaviorType === 'positive' ? 'emerald' : 'orange';
  const elapsedTime = Math.floor((Date.now() - startTime) / 1000);

  const getInitials = (nameAr: string | null) => {
    if (!nameAr) return '?';
    const parts = String(nameAr).split(' ');
    return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : nameAr.substring(0, 2);
  };

  // No loading spinner - show content immediately with cached data

  return (
    <div className="flex-1 flex flex-col pb-28">
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h1 className="text-[1.75rem] font-extrabold text-gray-900 mb-1">{t.wizard.reviewAndSubmit}</h1>
        <p className="text-sm text-gray-500 font-medium">{t.wizard.confirmDetails}</p>
      </motion.div>

      {/* Summary Cards */}
      <div className="space-y-3 flex-1">
        {/* Student */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border-2 border-gray-100 rounded-2xl p-4"
        >
          <div className="flex items-center gap-1.5 mb-3">
            <User className="w-4 h-4 text-gray-400" />
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{t.wizard.student}</span>
          </div>
          {student && (
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                {getInitials(student?.full_name_ar)}
              </div>
              <div>
                <p className="font-bold text-gray-900" dir="rtl">
                  {student?.full_name_ar || student.full_name_en}
                </p>
                <p className="text-xs text-gray-500">
                  Grade {student.grade}{student.section ? `-${student.section}` : ''}
                </p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Behavior */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white border-2 border-gray-100 rounded-2xl p-4"
        >
          <div className="flex items-center gap-1.5 mb-3">
            <Tag className="w-4 h-4 text-gray-400" />
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{t.wizard.behavior}</span>
          </div>
          {behaviorInfo && (
            <div className="flex items-center gap-3.5">
              <div className="text-3xl">{behaviorInfo.icon}</div>
              <div>
                <p className="font-bold text-gray-900" dir="rtl">{behaviorInfo.name_ar}</p>
                <p className="text-xs text-gray-500">{behaviorInfo.name_en}</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Severity */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`rounded-2xl p-4 ${
            accent === 'emerald' ? 'bg-emerald-500' : 'bg-orange-500'
          } text-white`}
        >
          <div className="flex items-center gap-1.5 mb-3">
            {behaviorType === 'positive' ? (
              <Star className="w-4 h-4 text-white/70" fill="currentColor" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-white/70" />
            )}
            <span className="text-[11px] font-bold text-white/70 uppercase tracking-wide">
              {behaviorType === 'positive' ? t.wizard.reward : t.behavior.severity}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-white text-lg" dir="rtl">{severityInfo.name_ar}</p>
              <p className="text-sm text-white/80">{severityInfo.name_en}</p>
            </div>
            {behaviorType === 'positive' && (
              <div className="flex gap-1">
                {Array.from({ length: (severityInfo as any).stars }).map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-white" fill="white" />
                ))}
              </div>
            )}
            {behaviorType === 'negative' && (
              <span className="text-2xl">{(severityInfo as any).badge}</span>
            )}
          </div>
        </motion.div>

        {/* Notes */}
        {details && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-white border-2 border-gray-100 rounded-2xl p-4"
          >
            <div className="flex items-center gap-1.5 mb-2">
              <FileText className="w-4 h-4 text-gray-400" />
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{t.wizard.notes}</span>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed" dir="rtl">{details}</p>
          </motion.div>
        )}

        {/* Time */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center py-2"
        >
          <span className="text-xs text-gray-400 font-medium">
            {t.wizard.completedIn} {elapsedTime}s
          </span>
        </motion.div>
      </div>

      {/* Submit Button */}
      <div className="fixed bottom-0 left-0 right-0 px-5 z-50 bg-gradient-to-t from-[#FAFAFA] via-[#FAFAFA] to-transparent pt-6" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 1.25rem)' }}>
        <div className="max-w-xl mx-auto relative">
          <div className={`absolute inset-0 rounded-2xl translate-y-[4px] ${
            isSubmitting ? 'bg-gray-300' : accent === 'emerald' ? 'bg-emerald-300' : 'bg-orange-300'
          }`} />
          <motion.button
            whileTap={!isSubmitting ? { scale: 0.98, y: 2 } : {}}
            onClick={onSubmit}
            disabled={isSubmitting}
            className={`relative w-full py-4 rounded-2xl font-bold text-base transition-all flex items-center justify-center gap-2.5 active:translate-y-[2px] ${
              isSubmitting
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : `${accent === 'emerald' ? 'bg-emerald-500' : 'bg-orange-500'} text-white`
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Check className="w-5 h-5" strokeWidth={3} />
                <span>Submit Record</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
