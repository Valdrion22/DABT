'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  User, 
  AlertCircle,
  CheckCircle2, 
  Send,
  Calendar,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── TYPES ────────────────────────────────────────────────────────────────

interface Teacher {
  id: number;
  name: string;
  nameAr: string;
  subject: string;
  avatar?: string;
  isAvailable: boolean;
  conflictReason?: string;
}

interface SchedulePeriod {
  periodNumber: number;
  subject: string;
  class: string;
  startTime: string;
  endTime: string;
  teacherId: number;
  teacherName: string;
}

interface TeacherReplacementModalProps {
  isOpen: boolean;
  onClose: () => void;
  period: SchedulePeriod | null;
  date: Date;
  availableTeachers?: Teacher[];
  onConfirm: (replacement: ReplacementData) => void;
}

interface ReplacementData {
  originalTeacherId: number;
  replacementTeacherId: number;
  type: 'temporary' | 'permanent';
  reason: string;
  notifyReplacement: boolean;
  notifyParents: boolean;
  notifyOriginal: boolean;
}

const commonReasons = [
  { en: 'Teacher absent - sick leave', ar: 'المعلم غائب - إجازة مرضية' },
  { en: 'Teacher absent - personal leave', ar: 'المعلم غائب - إجازة شخصية' },
  { en: 'Teacher absent - emergency', ar: 'المعلم غائب - طوارئ' },
  { en: 'Schedule adjustment', ar: 'تعديل الجدول' },
  { en: 'Other (specify below)', ar: 'أخرى (حدد أدناه)' },
];

// ─── COMPONENT ────────────────────────────────────────────────────────────

export function TeacherReplacementModal({
  isOpen,
  onClose,
  period,
  date,
  availableTeachers = [],
  onConfirm
}: TeacherReplacementModalProps) {
  const [step, setStep] = useState(1);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [replacementType, setReplacementType] = useState<'temporary' | 'permanent'>('temporary');
  const [reason, setReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [notifications, setNotifications] = useState({
    replacement: true,
    parents: true,
    original: true
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedTeacher(null);
      setReplacementType('temporary');
      setReason('');
      setCustomReason('');
      setNotifications({ replacement: true, parents: true, original: true });
      setShowSuccess(false);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setIsSubmitting(true);

    const replacementData: ReplacementData = {
      originalTeacherId: period?.teacherId || 0,
      replacementTeacherId: selectedTeacher?.id || 0,
      type: replacementType,
      reason: reason === 'Other (specify below)' ? customReason : reason,
      notifyReplacement: notifications.replacement,
      notifyParents: notifications.parents,
      notifyOriginal: notifications.original
    };
    
    onConfirm(replacementData);
    setIsSubmitting(false);
    setShowSuccess(true);
    
    // Auto close after success
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  if (!period) return null;

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Success State */}
              {showSuccess ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-12 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                    className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/50"
                  >
                    <CheckCircle2 className="w-12 h-12 text-white" />
                  </motion.div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    Replacement Confirmed!
                  </h2>
                  <p className="text-slate-600">
                    {selectedTeacher?.name} will take this class
                    {replacementType === 'temporary' ? ' today' : ' permanently'}
                  </p>
                </motion.div>
              ) : (
                <>
                  {/* Header */}
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-6 text-white">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                          <User className="w-6 h-6" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold">Replace Teacher</h2>
                          <p className="text-blue-100 text-sm">
                            Period {period.periodNumber} • {formatDate(date)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Current Assignment */}
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-blue-100 text-sm mb-1">Current Teacher</p>
                          <p className="font-semibold text-lg">{period.teacherName}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-blue-100 text-sm mb-1">Class</p>
                          <p className="font-semibold">{period.class}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-blue-100 text-sm mb-1">Time</p>
                          <p className="font-semibold">
                            {period.startTime} - {period.endTime}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-8">
                    {/* Step Indicator */}
                    <div className="flex items-center gap-2 mb-8">
                      {[1, 2, 3].map(s => (
                        <div
                          key={s}
                          className={cn(
                            'flex-1 h-2 rounded-full transition-all',
                            s <= step ? 'bg-blue-500' : 'bg-slate-200'
                          )}
                        />
                      ))}
                    </div>

                    {/* Step 1: Select Teacher */}
                    {step === 1 && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                      >
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">
                          Select Replacement Teacher
                        </h3>

                        <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                          {availableTeachers.map(teacher => (
                            <motion.button
                              key={teacher.id}
                              whileHover={{ scale: teacher.isAvailable ? 1.01 : 1 }}
                              whileTap={{ scale: teacher.isAvailable ? 0.99 : 1 }}
                              onClick={() => teacher.isAvailable && setSelectedTeacher(teacher)}
                              disabled={!teacher.isAvailable}
                              className={cn(
                                'w-full p-4 rounded-2xl border-2 transition-all text-left',
                                selectedTeacher?.id === teacher.id
                                  ? 'border-blue-500 bg-blue-50'
                                  : teacher.isAvailable
                                  ? 'border-slate-200 hover:border-slate-300 bg-white'
                                  : 'border-slate-100 bg-slate-50 opacity-60 cursor-not-allowed'
                              )}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div
                                    className={cn(
                                      'w-12 h-12 rounded-xl flex items-center justify-center text-white font-semibold',
                                      teacher.isAvailable
                                        ? 'bg-gradient-to-br from-blue-400 to-blue-600'
                                        : 'bg-slate-300'
                                    )}
                                  >
                                    {teacher.name.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="font-semibold text-slate-900">
                                      {teacher.name}
                                    </p>
                                    <p className="text-sm text-slate-500">
                                      {teacher.subject} Teacher
                                    </p>
                                  </div>
                                </div>
                                <div>
                                  {teacher.isAvailable ? (
                                    <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1 rounded-full text-sm font-medium">
                                      <CheckCircle2 className="w-4 h-4" />
                                      Available
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2 text-red-600 bg-red-50 px-3 py-1 rounded-full text-sm font-medium">
                                      <AlertCircle className="w-4 h-4" />
                                      Unavailable
                                    </div>
                                  )}
                                </div>
                              </div>
                              {!teacher.isAvailable && teacher.conflictReason && (
                                <p className="text-sm text-red-600 mt-2 pl-15">
                                  {teacher.conflictReason}
                                </p>
                              )}
                            </motion.button>
                          ))}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 mt-6">
                          <button
                            onClick={onClose}
                            className="flex-1 px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => setStep(2)}
                            disabled={!selectedTeacher}
                            className={cn(
                              'flex-1 px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2',
                              selectedTeacher
                                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:shadow-lg hover:shadow-blue-500/50'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            )}
                          >
                            Continue
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 2: Replacement Type & Reason */}
                    {step === 2 && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                      >
                        {/* Replacement Type */}
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">
                          Replacement Type
                        </h3>

                        <div className="grid grid-cols-2 gap-3 mb-6">
                          <button
                            onClick={() => setReplacementType('temporary')}
                            className={cn(
                              'p-4 rounded-2xl border-2 transition-all',
                              replacementType === 'temporary'
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-slate-200 hover:border-slate-300'
                            )}
                          >
                            <div className="flex items-center gap-3 mb-2">
                              <Calendar className="w-5 h-5 text-blue-500" />
                              <span className="font-semibold">Today Only</span>
                            </div>
                            <p className="text-sm text-slate-600">
                              Temporary replacement for this specific date
                            </p>
                          </button>

                          <button
                            onClick={() => setReplacementType('permanent')}
                            className={cn(
                              'p-4 rounded-2xl border-2 transition-all',
                              replacementType === 'permanent'
                                ? 'border-purple-500 bg-purple-50'
                                : 'border-slate-200 hover:border-slate-300'
                            )}
                          >
                            <div className="flex items-center gap-3 mb-2">
                              <Sparkles className="w-5 h-5 text-purple-500" />
                              <span className="font-semibold">Permanent</span>
                            </div>
                            <p className="text-sm text-slate-600">
                              Replace for all future occurrences
                            </p>
                          </button>
                        </div>

                        {/* Reason */}
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">
                          Reason for Replacement
                        </h3>

                        <div className="space-y-2 mb-6">
                          {commonReasons.map((r, idx) => (
                            <button
                              key={idx}
                              onClick={() => setReason(r.en)}
                              className={cn(
                                'w-full p-3 rounded-xl border-2 text-left transition-all',
                                reason === r.en
                                  ? 'border-blue-500 bg-blue-50'
                                  : 'border-slate-200 hover:border-slate-300'
                              )}
                            >
                              <p className="font-medium text-slate-900">{r.en}</p>
                              <p className="text-sm text-slate-500">{r.ar}</p>
                            </button>
                          ))}
                        </div>

                        {reason === 'Other (specify below)' && (
                          <textarea
                            value={customReason}
                            onChange={e => setCustomReason(e.target.value)}
                            placeholder="Please specify the reason..."
                            className="w-full p-4 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none resize-none h-24 mb-6"
                          />
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                          <button
                            onClick={() => setStep(1)}
                            className="px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
                          >
                            Back
                          </button>
                          <button
                            onClick={() => setStep(3)}
                            disabled={!reason || (reason === 'Other (specify below)' && !customReason)}
                            className={cn(
                              'flex-1 px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2',
                              reason && (reason !== 'Other (specify below)' || customReason)
                                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:shadow-lg hover:shadow-blue-500/50'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            )}
                          >
                            Continue
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 3: Notifications & Confirm */}
                    {step === 3 && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                      >
                        {/* Summary */}
                        <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-6 mb-6">
                          <h3 className="font-semibold text-slate-900 mb-4">
                            Replacement Summary
                          </h3>
                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <span className="text-slate-600">Original Teacher</span>
                              <span className="font-semibold">{period.teacherName}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">Replacement</span>
                              <span className="font-semibold text-blue-600">
                                {selectedTeacher?.name}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">Type</span>
                              <span className="font-semibold capitalize">
                                {replacementType}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">Reason</span>
                              <span className="font-semibold text-right max-w-xs">
                                {reason === 'Other (specify below)' ? customReason : reason}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Notifications */}
                        <h3 className="font-semibold text-slate-900 mb-4">
                          Notifications
                        </h3>

                        <div className="space-y-3 mb-6">
                          <label className="flex items-center justify-between p-4 rounded-xl border-2 border-slate-200 cursor-pointer hover:border-slate-300 transition-colors">
                            <div className="flex items-center gap-3">
                              <Send className="w-5 h-5 text-blue-500" />
                              <div>
                                <p className="font-medium">Notify Replacement Teacher</p>
                                <p className="text-sm text-slate-500">
                                  Send notification to {selectedTeacher?.name}
                                </p>
                              </div>
                            </div>
                            <input
                              type="checkbox"
                              checked={notifications.replacement}
                              onChange={e =>
                                setNotifications({ ...notifications, replacement: e.target.checked })
                              }
                              className="w-5 h-5 rounded text-blue-500"
                            />
                          </label>

                          <label className="flex items-center justify-between p-4 rounded-xl border-2 border-slate-200 cursor-pointer hover:border-slate-300 transition-colors">
                            <div className="flex items-center gap-3">
                              <Send className="w-5 h-5 text-green-500" />
                              <div>
                                <p className="font-medium">Notify Students&apos; Parents</p>
                                <p className="text-sm text-slate-500">
                                  Send WhatsApp message to parents
                                </p>
                              </div>
                            </div>
                            <input
                              type="checkbox"
                              checked={notifications.parents}
                              onChange={e =>
                                setNotifications({ ...notifications, parents: e.target.checked })
                              }
                              className="w-5 h-5 rounded text-blue-500"
                            />
                          </label>

                          {replacementType === 'temporary' && (
                            <label className="flex items-center justify-between p-4 rounded-xl border-2 border-slate-200 cursor-pointer hover:border-slate-300 transition-colors">
                              <div className="flex items-center gap-3">
                                <Send className="w-5 h-5 text-purple-500" />
                                <div>
                                  <p className="font-medium">Notify Original Teacher</p>
                                  <p className="text-sm text-slate-500">
                                    Send notification to {period.teacherName}
                                  </p>
                                </div>
                              </div>
                              <input
                                type="checkbox"
                                checked={notifications.original}
                                onChange={e =>
                                  setNotifications({ ...notifications, original: e.target.checked })
                                }
                                className="w-5 h-5 rounded text-blue-500"
                              />
                            </label>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                          <button
                            onClick={() => setStep(2)}
                            className="px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
                          >
                            Back
                          </button>
                          <button
                            onClick={handleConfirm}
                            disabled={isSubmitting}
                            className="flex-1 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-green-500 to-green-600 text-white hover:shadow-lg hover:shadow-green-500/50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {isSubmitting ? (
                              <>
                                <motion.div
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                                />
                                Confirming...
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-5 h-5" />
                                Confirm Replacement
                              </>
                            )}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
