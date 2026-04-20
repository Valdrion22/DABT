'use client';

import { motion } from 'framer-motion';
import { FileText, Clock, BookOpen, MapPin, Lightbulb } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Step4DetailsProps {
  details: string;
  onDetailsChange: (details: string) => void;
  onContinue: () => void;
  behaviorType: 'positive' | 'negative';
}

const QUICK_SUGGESTIONS_POSITIVE = [
  'أظهر تحسناً ملحوظاً',
  'ساعد زملاءه',
  'أكمل العمل بتميز',
  'أظهر مبادرة',
];

const QUICK_SUGGESTIONS_NEGATIVE = [
  'تكرر السلوك',
  'رفض الامتثال',
  'أزعج الفصل',
  'لم يحضر الواجب',
];

export function Step4Details({
  details,
  onDetailsChange,
  onContinue,
  behaviorType
}: Step4DetailsProps) {
  const [contextInfo, setContextInfo] = useState({
    period: 0,
    subject: '',
    room: '',
    time: ''
  });

  useEffect(() => {
    async function fetchContext() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: userData } = await supabase
          .from('users')
          .select('person_id')
          .eq('id', user.id)
          .single<{ person_id: number }>();

        if (!userData?.person_id) return;

        const now = new Date();
        const dayOfWeek = now.getDay();
        const currentTime = now.toTimeString().slice(0, 5);

        const { data: scheduleData } = await supabase
          .from('schedules')
          .select('period_number, subject, room')
          .eq('teacher_id', userData.person_id)
          .eq('day_of_week', dayOfWeek)
          .lte('start_time', currentTime)
          .gte('end_time', currentTime)
          .single<{ period_number: number; subject: string; room: string }>();

        if (scheduleData) {
          setContextInfo({
            period: scheduleData.period_number,
            subject: scheduleData.subject,
            room: scheduleData.room,
            time: currentTime
          });
        }
      } catch (err) {
        console.error('Failed to fetch context:', err);
      }
    }

    fetchContext();
  }, []);

  const suggestions = behaviorType === 'positive' ? QUICK_SUGGESTIONS_POSITIVE : QUICK_SUGGESTIONS_NEGATIVE;

  const handleSuggestionClick = (suggestion: string) => {
    const newDetails = details ? `${details} ${suggestion}` : suggestion;
    onDetailsChange(newDetails);
  };

  const canContinue = true; // Details are optional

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
          <FileText className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">Add Context</h2>
        <p className="text-lg text-gray-600">Provide additional details (optional)</p>
      </motion.div>

      {/* Auto-detected Context */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-5 shadow-[0_4px_0_0_#E5E5E5]"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
            <Lightbulb className="w-5 h-5 text-white" />
          </div>
          <h3 className="font-bold text-gray-900">Auto-Detected Context</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-semibold text-gray-600">Period</span>
            </div>
            <p className="text-lg font-bold text-gray-900">
              {contextInfo.period || 'N/A'}
            </p>
          </div>

          <div className="bg-white rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-semibold text-gray-600">Subject</span>
            </div>
            <p className="text-sm font-bold text-gray-900 truncate" dir="rtl">
              {contextInfo.subject || 'N/A'}
            </p>
          </div>

          <div className="bg-white rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-semibold text-gray-600">Room</span>
            </div>
            <p className="text-lg font-bold text-gray-900">
              {contextInfo.room || 'N/A'}
            </p>
          </div>

          <div className="bg-white rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-semibold text-gray-600">Time</span>
            </div>
            <p className="text-lg font-bold text-gray-900">
              {contextInfo.time || new Date().toTimeString().slice(0, 5)}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Notes Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex-1"
      >
        <label className="block text-sm font-bold text-gray-700 mb-3">
          Additional Notes
        </label>
        <textarea
          value={details}
          onChange={(e) => onDetailsChange(e.target.value)}
          placeholder="Add any additional context or details..."
          dir="rtl"
          className="w-full h-40 px-5 py-4 bg-white border-0 rounded-2xl shadow-[0_4px_0_0_#E5E5E5] focus:shadow-[0_6px_0_0_#E5E5E5] focus:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all text-base resize-none placeholder:text-gray-400"
        />
      </motion.div>

      {/* Quick Suggestions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <p className="text-sm font-bold text-gray-700 mb-3">Quick Suggestions</p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((suggestion, index) => (
            <motion.button
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + index * 0.05 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleSuggestionClick(suggestion)}
              className="px-4 py-2 bg-white rounded-xl shadow-[0_2px_0_0_#E5E5E5] hover:shadow-[0_4px_0_0_#E5E5E5] hover:-translate-y-0.5 transition-all text-sm font-semibold text-gray-700"
            >
              {suggestion}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Continue Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="fixed bottom-0 left-0 right-0 px-4 z-50 bg-gradient-to-t from-white via-white to-transparent pt-4"
        style={{
          paddingBottom: 'max(env(safe-area-inset-bottom), 1.5rem)',
        }}
      >
        <div className="max-w-3xl mx-auto">
          <motion.button
            whileHover={canContinue ? { scale: 1.02, y: -2 } : {}}
            whileTap={canContinue ? { scale: 0.98 } : {}}
            onClick={onContinue}
            disabled={!canContinue}
            className={`w-full py-5 rounded-2xl font-bold text-lg transition-all border-0 ${
              canContinue
                ? `bg-gradient-to-r ${
                    behaviorType === 'positive' 
                      ? 'from-emerald-500 to-emerald-600 shadow-[0_6px_0_0_#059669]' 
                      : 'from-orange-500 to-orange-600 shadow-[0_6px_0_0_#EA580C]'
                  } text-white hover:shadow-[0_8px_0_0_rgba(0,0,0,0.15)] hover:-translate-y-0.5 active:shadow-[0_3px_0_0_rgba(0,0,0,0.15)] active:translate-y-0.5`
                : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-[0_4px_0_0_#D1D5DB]'
            }`}
          >
            Continue to Review
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
