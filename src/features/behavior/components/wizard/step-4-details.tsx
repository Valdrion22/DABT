'use client';

import { motion } from 'framer-motion';
import { Clock, BookOpen, MapPin, Lightbulb } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useTranslation } from '@/lib/i18n';

interface Step4DetailsProps {
  details: string;
  onDetailsChange: (details: string) => void;
  onContinue: () => void;
  behaviorType: 'positive' | 'negative';
}

export function Step4Details({
  details,
  onDetailsChange,
  onContinue,
  behaviorType,
}: Step4DetailsProps) {
  const { t } = useTranslation();
  const [contextInfo, setContextInfo] = useState({
    period: 0,
    subject: '',
    room: '',
    time: '',
  });

  useEffect(() => {
    async function fetchContext() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const now = new Date();
        const dayOfWeek = now.getDay();
        const currentTime = now.toTimeString().slice(0, 5);

        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('auth_user_id', user.id)
          .maybeSingle();

        if (!profile?.id) return;

        const { data: scheduleData } = await supabase
          .from('teacher_schedules')
          .select(`
            periods!inner(period_number, starts_at, ends_at),
            classes!inner(name, grades!inner(name))
          `)
          .eq('teacher_profile_id', profile.id)
          .eq('day_of_week', dayOfWeek)
          .eq('is_active', true)
          .lte('periods.starts_at', currentTime)
          .gte('periods.ends_at', currentTime)
          .maybeSingle();

        if (scheduleData) {
          setContextInfo({
            period: (scheduleData as any).periods?.period_number || 0,
            subject: (scheduleData as any).classes?.grades?.name || (scheduleData as any).classes?.name || '',
            room: '',
            time: currentTime,
          });
        }
      } catch (err) {
        console.error('Failed to fetch context:', err);
      }
    }
    fetchContext();
  }, []);

  const QUICK_SUGGESTIONS_POSITIVE = [
    t.behaviorWizard.showedImprovement,
    t.behaviorWizard.helpedPeers,
    t.behaviorWizard.completedExcellently,
    t.behaviorWizard.showedInitiative,
  ];

  const QUICK_SUGGESTIONS_NEGATIVE = [
    t.behaviorWizard.repeatedBehavior,
    t.behaviorWizard.refusedCompliance,
    t.behaviorWizard.disturbedClass,
    t.behaviorWizard.noHomework,
  ];

  const suggestions = behaviorType === 'positive' ? QUICK_SUGGESTIONS_POSITIVE : QUICK_SUGGESTIONS_NEGATIVE;
  const accent = behaviorType === 'positive' ? 'emerald' : 'orange';

  return (
    <div className="flex-1 flex flex-col pb-28">
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-5"
      >
        <h1 className="text-[1.75rem] font-extrabold text-gray-900 mb-1">{t.behaviorWizard.addContext}</h1>
        <p className="text-sm text-gray-500 font-medium">{t.behaviorWizard.optionalDetails}</p>
      </motion.div>

      {/* Auto-detected Context */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-5"
      >
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">{t.behaviorWizard.autoDetected}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { icon: Clock, label: t.behaviorWizard.period, value: contextInfo.period || '—' },
            { icon: BookOpen, label: t.behaviorWizard.subject, value: contextInfo.subject || '—', rtl: true },
            { icon: MapPin, label: t.behaviorWizard.room, value: contextInfo.room || '—' },
            { icon: Clock, label: t.behaviorWizard.time, value: contextInfo.time || new Date().toTimeString().slice(0, 5) },
          ].map(({ icon: Icon, label, value, rtl }) => (
            <div key={label} className="bg-white border-2 border-gray-100 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Icon className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-[11px] font-semibold text-gray-400 uppercase">{label}</span>
              </div>
              <p className={`text-sm font-bold text-gray-800 truncate ${rtl ? '' : ''}`} dir={rtl ? 'rtl' : undefined}>
                {value}
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Notes */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-4"
      >
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 block">
          {t.behaviorWizard.additionalNotes}
        </label>
        <textarea
          value={details}
          onChange={(e) => onDetailsChange(e.target.value)}
          placeholder={t.behaviorWizard.addAnyAdditionalContext}
          dir="rtl"
          className="w-full h-32 px-4 py-3.5 bg-white border-2 border-gray-200 rounded-2xl focus:border-indigo-400 focus:outline-none transition-colors text-[15px] resize-none placeholder:text-gray-400"
        />
      </motion.div>

      {/* Quick Suggestions */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">{t.behaviorWizard.quickAdd}</p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => onDetailsChange(details ? `${details} ${suggestion}` : suggestion)}
              className="px-3.5 py-2 bg-white border-2 border-gray-200 rounded-xl hover:border-gray-300 active:bg-gray-50 transition-all text-sm font-semibold text-gray-700"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Continue Button */}
      <div className="fixed bottom-0 left-0 right-0 px-5 z-50 bg-gradient-to-t from-[#FAFAFA] via-[#FAFAFA] to-transparent pt-6" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 1.25rem)' }}>
        <div className="max-w-xl mx-auto relative">
          <div className={`absolute inset-0 rounded-2xl translate-y-[4px] ${accent === 'emerald' ? 'bg-emerald-300' : 'bg-orange-300'}`} />
          <motion.button
            whileTap={{ scale: 0.98, y: 2 }}
            onClick={onContinue}
            className={`relative w-full py-4 rounded-2xl font-bold text-base text-white transition-all active:translate-y-[2px] ${
              accent === 'emerald' ? 'bg-emerald-500' : 'bg-orange-500'
            }`}
          >
            {t.wizard.continue}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
