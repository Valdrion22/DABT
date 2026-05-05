'use client';

import { useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { Calendar, Clock, Settings, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ScheduleControlPanelProps {
  schoolId: string;
  onScheduleChange?: () => void;
}

export function ScheduleControlPanel({ schoolId, onScheduleChange }: ScheduleControlPanelProps) {
  const { t, language } = useTranslation();
  const [showModal, setShowModal] = useState(false);
  const [selectedType, setSelectedType] = useState<'holiday' | 'short_day' | 'custom_end' | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [customEndTime, setCustomEndTime] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedType || !selectedDate) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/leadership/schedule/override', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate,
          day_type: selectedType === 'holiday' ? 'full_holiday' : selectedType === 'short_day' ? 'short_day' : 'custom_end_time',
          custom_end_time: selectedType === 'custom_end' ? customEndTime : undefined,
          reason,
        }),
      });

      if (!response.ok) throw new Error('Failed to create override');

      setShowModal(false);
      setSelectedType(null);
      setSelectedDate('');
      setCustomEndTime('');
      setReason('');
      onScheduleChange?.();
    } catch (error) {
      console.error('Error creating schedule override:', error);
      alert(language === 'ar' ? 'Failed to create override' : 'Failed to create override');
    } finally {
      setIsSubmitting(false);
    }
  };

  const quickActions = [
    {
      id: 'holiday',
      label: language === 'ar' ? 'يوم عطلة كامل' : 'Full Holiday',
      icon: Calendar,
      color: 'bg-red-100 text-red-700 border-red-200',
      description: language === 'ar' ? 'لا دراسة اليوم' : 'No school today',
    },
    {
      id: 'short_day',
      label: language === 'ar' ? 'يوم قصير' : 'Short Day',
      icon: Clock,
      color: 'bg-orange-100 text-orange-700 border-orange-200',
      description: language === 'ar' ? 'حصص أقل' : 'Fewer periods',
    },
    {
      id: 'custom_end',
      label: language === 'ar' ? 'وقت انتهاء مخصص' : 'Custom End Time',
      icon: Settings,
      color: 'bg-blue-100 text-blue-700 border-blue-200',
      description: language === 'ar' ? 'تعديل وقت الانتهاء' : 'Modify end time',
    },
  ];

  return (
    <>
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {language === 'ar' ? 'التحكم في اليوم الدراسي' : 'School Day Control'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {language === 'ar' ? 'تعديل الجدول الدراسي لليوم' : 'Modify today\'s schedule'}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
            <Calendar className="w-6 h-6 text-purple-600" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {quickActions.map((action) => (
            <button
              key={action.id}
              onClick={() => {
                setSelectedType(action.id as any);
                setShowModal(true);
              }}
              className={`p-4 rounded-xl border-2 ${action.color} hover:scale-105 transition-transform text-left`}
            >
              <action.icon className="w-6 h-6 mb-2" />
              <p className="font-semibold text-sm mb-1">{action.label}</p>
              <p className="text-xs opacity-75">{action.description}</p>
            </button>
          ))}
        </div>

        <div className="mt-4 p-3 rounded-xl bg-blue-50 border border-blue-100 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-medium mb-1">
              {language === 'ar' ? 'تأثير التغييرات' : 'Impact of Changes'}
            </p>
            <p className="text-xs text-blue-700">
              {language === 'ar'
                ? 'التغييرات تؤثر على نظام الحضور، الخروج، والتأخير تلقائياً'
                : 'Changes automatically affect attendance, exit, and late systems'}
            </p>
          </div>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800">
                  {language === 'ar' ? 'تعديل اليوم الدراسي' : 'Modify School Day'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    {language === 'ar' ? 'التاريخ' : 'Date'}
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                {selectedType === 'custom_end' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      {language === 'ar' ? 'وقت الانتهاء' : 'End Time'}
                    </label>
                    <input
                      type="time"
                      value={customEndTime}
                      onChange={(e) => setCustomEndTime(e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    {language === 'ar' ? 'السبب' : 'Reason'}
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                    placeholder={language === 'ar' ? 'اختياري' : 'Optional'}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 font-medium"
                  >
                    {language === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!selectedDate || isSubmitting}
                    className="flex-1 px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        {language === 'ar' ? 'تطبيق' : 'Apply'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
