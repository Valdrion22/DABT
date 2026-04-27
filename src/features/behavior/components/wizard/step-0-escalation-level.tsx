'use client';

import { motion } from 'framer-motion';
import { Eye, AlertTriangle, UserCog } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface Step0EscalationLevelProps {
  onSelect: (level: 'teacher_observation' | 'formal_alert' | 'administrative_referral') => void;
}

export function Step0EscalationLevel({ onSelect }: Step0EscalationLevelProps) {
  const { t, isRTL } = useTranslation();

  const levels = [
    {
      id: 'teacher_observation' as const,
      icon: Eye,
      title: t.behavior.teacherObservation,
      titleAr: 'ملاحظة تربوية',
      subtitle: t.behavior.privateNote,
      subtitleAr: 'ملاحظة خاصة',
      description: 'Private teacher-level note. Visible only to you.',
      descriptionAr: 'ملاحظة خاصة على مستوى المعلم. مرئية لك فقط.',
      color: 'from-blue-500 to-cyan-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
    },
    {
      id: 'formal_alert' as const,
      icon: AlertTriangle,
      title: t.behavior.formalAlert,
      titleAr: 'تنبيه رسمي',
      subtitle: t.behavior.sharedWarning,
      subtitleAr: 'تحذير مشترك',
      description: 'Shared warning visible to teachers and administration.',
      descriptionAr: 'تحذير مشترك مرئي للمعلمين والإدارة.',
      color: 'from-orange-500 to-amber-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
      iconBg: 'bg-orange-100',
      iconColor: 'text-orange-600',
    },
    {
      id: 'administrative_referral' as const,
      icon: UserCog,
      title: t.behavior.administrativeReferral,
      titleAr: 'إحالة إدارية',
      subtitle: t.behavior.adminAction,
      subtitleAr: 'إجراء إداري',
      description: 'Serious escalation. Student sent to administration for decision.',
      descriptionAr: 'تصعيد جاد. يتم إرسال الطالب إلى الإدارة لاتخاذ قرار.',
      color: 'from-red-500 to-rose-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          {isRTL ? 'اختر مستوى التصعيد' : 'Choose Escalation Level'}
        </h2>
        <p className="text-slate-600">
          {isRTL 
            ? 'حدد مستوى خطورة الحادثة ومن يجب أن يراها'
            : 'Select the severity level and who should see this incident'
          }
        </p>
      </div>

      <div className="grid gap-4">
        {levels.map((level, index) => (
          <motion.button
            key={level.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            onClick={() => onSelect(level.id)}
            className={`group relative overflow-hidden rounded-2xl border-2 ${level.borderColor} ${level.bgColor} p-6 text-left transition-all duration-300 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]`}
          >
            <div className="flex items-start gap-4">
              <div className={`flex-shrink-0 w-14 h-14 rounded-xl ${level.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                <level.icon className={`w-7 h-7 ${level.iconColor}`} strokeWidth={2.5} />
              </div>
              
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-900 mb-1">
                  {isRTL ? level.titleAr : level.title}
                </h3>
                <p className="text-sm font-semibold text-slate-600 mb-2">
                  {isRTL ? level.subtitleAr : level.subtitle}
                </p>
                <p className="text-sm text-slate-500">
                  {isRTL ? level.descriptionAr : level.description}
                </p>
              </div>

              <div className="flex-shrink-0">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${level.color} flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={isRTL ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"} />
                  </svg>
                </div>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="mt-8 p-4 bg-slate-50 rounded-xl border border-slate-200">
        <p className="text-xs text-slate-600 text-center">
          {isRTL 
            ? '💡 نصيحة: ابدأ بملاحظة تربوية للحوادث البسيطة. استخدم الإحالة الإدارية فقط للحالات الخطيرة.'
            : '💡 Tip: Start with Teacher Observation for minor incidents. Use Administrative Referral only for serious cases.'
          }
        </p>
      </div>
    </div>
  );
}
