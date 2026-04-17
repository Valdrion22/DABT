'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, Clock, Users, ArrowRightLeft, AlertCircle } from 'lucide-react';
import type { SwapType } from '@/types/lesson-swap';
import { getTeachers, getTeacherSchedule, type Teacher, type Schedule } from '@/lib/api/swap';

interface LessonSwapModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTeacherId: number;
  mySchedule: Schedule[];
  onSubmit: (data: {
    requester_schedule_id: number;
    target_teacher_id: number;
    target_schedule_id: number;
    swap_type: SwapType;
    start_date: string;
    end_date?: string;
    specific_dates?: string[];
    requester_notes?: string;
  }) => Promise<void>;
}

export function LessonSwapModal({
  isOpen,
  onClose,
  currentTeacherId,
  mySchedule,
  onSubmit,
}: LessonSwapModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedMyLesson, setSelectedMyLesson] = useState<Schedule | null>(null);
  const [targetTeacher, setTargetTeacher] = useState<Teacher | null>(null);
  const [targetLesson, setTargetLesson] = useState<Schedule | null>(null);
  const [swapType, setSwapType] = useState<SwapType>('today_only');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [targetSchedule, setTargetSchedule] = useState<Schedule[]>([]);
  const [isLoadingTeachers, setIsLoadingTeachers] = useState(false);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);

  // Load teachers when modal opens
  useEffect(() => {
    if (isOpen) {
      loadTeachers();
    }
  }, [isOpen, currentTeacherId]);

  // Load target teacher schedule when teacher is selected
  useEffect(() => {
    if (targetTeacher) {
      loadTargetSchedule();
    }
  }, [targetTeacher]);

  const loadTeachers = async () => {
    setIsLoadingTeachers(true);
    try {
      const data = await getTeachers(currentTeacherId);
      setTeachers(data);
    } catch (error) {
      console.error('Error loading teachers:', error);
    } finally {
      setIsLoadingTeachers(false);
    }
  };

  const loadTargetSchedule = async () => {
    if (!targetTeacher) return;
    
    setIsLoadingSchedule(true);
    try {
      const data = await getTeacherSchedule(targetTeacher.id);
      setTargetSchedule(data);
    } catch (error) {
      console.error('Error loading target schedule:', error);
    } finally {
      setIsLoadingSchedule(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedMyLesson || !targetTeacher || !targetLesson) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        requester_schedule_id: selectedMyLesson.id,
        target_teacher_id: targetTeacher.id,
        target_schedule_id: targetLesson.id,
        swap_type: swapType,
        start_date: startDate,
        end_date: swapType === 'permanent' ? endDate : undefined,
        requester_notes: notes,
      });
      onClose();
      resetForm();
    } catch (error) {
      console.error('Error submitting swap request:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setSelectedMyLesson(null);
    setTargetTeacher(null);
    setTargetLesson(null);
    setSwapType('today_only');
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate('');
    setNotes('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[24px] shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-50 to-purple-50 flex items-center justify-center">
              <ArrowRightLeft className="w-5 h-5 text-violet-600" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">طلب تبديل حصة</h2>
              <p className="text-sm text-slate-500">Lesson Swap Request</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    step >= s
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  {s}
                </div>
                {s < 3 && (
                  <div
                    className={`flex-1 h-1 mx-2 rounded-full transition-all ${
                      step > s ? 'bg-violet-600' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-slate-600">
            <span>حصتي</span>
            <span>المعلم والحصة</span>
            <span>التفاصيل</span>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 overflow-y-auto max-h-[calc(90vh-240px)]">
          {/* Step 1: Select My Lesson */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-violet-600" />
                <h3 className="text-base font-bold text-slate-800">اختر حصتك للتبديل</h3>
              </div>
              <div className="space-y-3">
                {mySchedule.map((lesson) => (
                  <button
                    key={lesson.id}
                    onClick={() => setSelectedMyLesson(lesson)}
                    className={`w-full p-4 rounded-xl border-2 text-right transition-all ${
                      selectedMyLesson?.id === lesson.id
                        ? 'border-violet-600 bg-violet-50'
                        : 'border-slate-200 hover:border-violet-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center">
                          <span className="text-lg font-bold text-blue-600">
                            {lesson.period_number}
                          </span>
                        </div>
                        <div>
                          <p className="text-base font-bold text-slate-800" dir="rtl">
                            {lesson.subject}
                          </p>
                          <p className="text-sm text-slate-500">
                            {lesson.start_time} - {lesson.end_time} • {lesson.room}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm text-slate-600" dir="rtl">
                        {lesson.class_name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Select Target Teacher & Lesson */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5 text-violet-600" />
                  <h3 className="text-base font-bold text-slate-800">اختر المعلم</h3>
                </div>
                {isLoadingTeachers ? (
                  <div className="text-center py-8 text-slate-500">جاري التحميل...</div>
                ) : teachers.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">لا يوجد معلمون متاحون</div>
                ) : (
                <div className="grid grid-cols-2 gap-3">
                  {teachers.map((teacher) => (
                    <button
                      key={teacher.id}
                      onClick={() => setTargetTeacher(teacher)}
                      className={`p-4 rounded-xl border-2 text-center transition-all ${
                        targetTeacher?.id === teacher.id
                          ? 'border-violet-600 bg-violet-50'
                          : 'border-slate-200 hover:border-violet-300 bg-white'
                      }`}
                    >
                      <p className="text-base font-bold text-slate-800" dir="rtl">
                        {teacher.name}
                      </p>
                    </button>
                  ))}
                </div>
                )}
              </div>

              {targetTeacher && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="w-5 h-5 text-violet-600" />
                    <h3 className="text-base font-bold text-slate-800">اختر حصة المعلم</h3>
                  </div>
                  {isLoadingSchedule ? (
                    <div className="text-center py-8 text-slate-500">جاري تحميل الجدول...</div>
                  ) : targetSchedule.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">لا توجد حصص متاحة</div>
                  ) : (
                  <div className="space-y-3">
                    {targetSchedule.map((lesson) => (
                      <button
                        key={lesson.id}
                        onClick={() => setTargetLesson(lesson)}
                        className={`w-full p-4 rounded-xl border-2 text-right transition-all ${
                          targetLesson?.id === lesson.id
                            ? 'border-violet-600 bg-violet-50'
                            : 'border-slate-200 hover:border-violet-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-50 to-green-50 flex items-center justify-center">
                              <span className="text-lg font-bold text-emerald-600">
                                {lesson.period_number}
                              </span>
                            </div>
                            <div>
                              <p className="text-base font-bold text-slate-800" dir="rtl">
                                {lesson.subject}
                              </p>
                              <p className="text-sm text-slate-500">
                                {lesson.start_time} - {lesson.end_time} • {lesson.room}
                              </p>
                            </div>
                          </div>
                          <span className="text-sm text-slate-600" dir="rtl">
                            {lesson.class_name}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Swap Details */}
          {step === 3 && (
            <div className="space-y-6">
              {/* Swap Summary */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-5 h-5 text-violet-600" />
                  <h3 className="text-sm font-bold text-violet-900">ملخص التبديل</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-violet-700">حصتك:</span>
                    <span className="font-bold text-violet-900" dir="rtl">
                      {selectedMyLesson?.subject} - حصة {selectedMyLesson?.period_number}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-violet-700">حصة المعلم:</span>
                    <span className="font-bold text-violet-900" dir="rtl">
                      {targetLesson?.subject} - حصة {targetLesson?.period_number}
                    </span>
                  </div>
                </div>
              </div>

              {/* Swap Type */}
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-3">
                  نوع التبديل
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'today_only', label: 'اليوم فقط', desc: 'One-time swap for today' },
                    { value: 'specific_days', label: 'أيام محددة', desc: 'Swap for selected dates' },
                    { value: 'permanent', label: 'دائم', desc: 'Ongoing until end date' },
                  ].map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setSwapType(type.value as SwapType)}
                      className={`w-full p-3 rounded-lg border-2 text-right transition-all ${
                        swapType === type.value
                          ? 'border-violet-600 bg-violet-50'
                          : 'border-slate-200 hover:border-violet-300 bg-white'
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-800" dir="rtl">
                        {type.label}
                      </p>
                      <p className="text-xs text-slate-500">{type.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Selection */}
              {swapType === 'permanent' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-2">
                      من تاريخ
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-violet-600 focus:ring-2 focus:ring-violet-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-2">
                      إلى تاريخ
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-violet-600 focus:ring-2 focus:ring-violet-100"
                    />
                  </div>
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-2">
                  ملاحظات (اختياري)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أضف أي ملاحظات للمعلم الآخر..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-violet-600 focus:ring-2 focus:ring-violet-100 resize-none"
                  rows={3}
                  dir="rtl"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={() => {
              if (step === 1) {
                onClose();
                resetForm();
              } else {
                setStep((prev) => (prev - 1) as 1 | 2 | 3);
              }
            }}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            {step === 1 ? 'إلغاء' : 'رجوع'}
          </button>
          <button
            onClick={() => {
              if (step === 3) {
                handleSubmit();
              } else {
                setStep((prev) => (prev + 1) as 1 | 2 | 3);
              }
            }}
            disabled={
              (step === 1 && !selectedMyLesson) ||
              (step === 2 && (!targetTeacher || !targetLesson)) ||
              isSubmitting
            }
            className="px-6 py-2 rounded-lg text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
          >
            {step === 3 ? (isSubmitting ? 'جاري الإرسال...' : 'إرسال الطلب') : 'التالي'}
          </button>
        </div>
      </div>
    </div>
  );
}
