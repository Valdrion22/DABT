'use client';

import { useState, useEffect } from 'react';
import { ArrowRightLeft, Clock, CheckCircle, XCircle, AlertCircle, Trash2 } from 'lucide-react';
import { LessonSwapModal } from './lesson-swap-modal';
import type { LessonSwapRequest } from '@/types/lesson-swap';
import { getTeacherSchedule, type Schedule } from '@/lib/api/swap';
import { useTranslation, useLanguage } from '@/lib/i18n-stub';

interface LessonSwapSectionProps {
  teacherId: number;
}

export function LessonSwapSection({ teacherId }: LessonSwapSectionProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
  const [swapRequests, setSwapRequests] = useState<LessonSwapRequest[]>([]);
  const [activeTab, setActiveTab] = useState<'sent' | 'received'>('received');
  const [isLoading, setIsLoading] = useState(true);
  const [mySchedule, setMySchedule] = useState<Schedule[]>([]);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(true);
  const { t } = useTranslation();
  const { language } = useLanguage();

  // Load teacher's schedule
  useEffect(() => {
    loadMySchedule();
  }, [teacherId]);

  // Load swap requests
  useEffect(() => {
    fetchSwapRequests();
  }, [activeTab]);

  const loadMySchedule = async () => {
    setIsLoadingSchedule(true);
    try {
      const data = await getTeacherSchedule(teacherId);
      setMySchedule(data);
    } catch (error) {
      console.error('Error loading schedule:', error);
    } finally {
      setIsLoadingSchedule(false);
    }
  };

  const fetchSwapRequests = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/lesson-swap?filter=${activeTab}`);
      const data = await response.json();
      setSwapRequests(data.data || []);
    } catch (error) {
      console.error('Error fetching swap requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSwap = async (data: {
    requester_schedule_id: number;
    target_teacher_id: number;
    target_schedule_id: number;
    swap_type: string;
    start_date: string;
    end_date?: string;
    specific_dates?: string[];
    requester_notes?: string;
  }) => {
    try {
      const response = await fetch('/api/lesson-swap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        fetchSwapRequests();
      }
    } catch (error) {
      console.error('Error creating swap request:', error);
    }
  };

  const handleRespond = async (requestId: number, action: 'approve' | 'reject', notes?: string) => {
    try {
      const response = await fetch(`/api/lesson-swap/${requestId}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, response_notes: notes }),
      });

      if (response.ok) {
        fetchSwapRequests();
      }
    } catch (error) {
      console.error('Error responding to swap request:', error);
    }
  };

  const handleCancel = async (requestId: number) => {
    try {
      const response = await fetch(`/api/lesson-swap/${requestId}/cancel`, {
        method: 'POST',
      });

      if (response.ok) {
        fetchSwapRequests();
      }
    } catch (error) {
      console.error('Error cancelling swap request:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const configs = {
      pending: { bg: '#FEF3C7', color: '#92400E', icon: Clock },
      approved: { bg: '#D1FAE5', color: '#065F46', icon: CheckCircle },
      rejected: { bg: '#FEE2E2', color: '#991B1B', icon: XCircle },
      cancelled: { bg: '#F1F5F9', color: '#475569', icon: XCircle },
      expired: { bg: '#FEE2E2', color: '#991B1B', icon: AlertCircle },
    };

    const config = configs[status as keyof typeof configs] || configs.pending;
    const Icon = config.icon;

    return (
      <span
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
        style={{ background: config.bg, color: config.color }}
      >
        <Icon className="w-3.5 h-3.5" />
        {t(`lessonSwap.status.${status}`)}
      </span>
    );
  };

  const getSwapTypeLabel = (type: string) => {
    return t(`lessonSwap.swapType.${type}`);
  };

  return (
    <>
      <section className="group relative overflow-hidden rounded-[22px] bg-white/95 backdrop-blur-xl backdrop-saturate-150 border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08),0_4px_24px_-4px_rgba(0,0,0,0.04),0_0_0_1px_rgba(0,0,0,0.02)]">
        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-slate-100/60">
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-violet-50 to-purple-50">
              <ArrowRightLeft className="w-5 h-5 text-violet-600" strokeWidth={2.5} />
            </div>
            <h2 className="text-base font-bold text-slate-700">{t('lessonSwap.title')}</h2>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={isLoadingSchedule || mySchedule.length === 0}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
          >
            {isLoadingSchedule ? t('lessonSwap.loading') : t('lessonSwap.newRequest')}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100">
          <button
            onClick={() => setActiveTab('received')}
            className={`flex-1 px-6 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'received'
                ? 'text-violet-600 border-b-2 border-violet-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t('lessonSwap.received')}
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            className={`flex-1 px-6 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'sent'
                ? 'text-violet-600 border-b-2 border-violet-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t('lessonSwap.sent')}
          </button>
        </div>

        {/* Content */}
        <div className="px-7 py-5">
          {isLoading ? (
            <div className="text-center py-8 text-slate-400">{t('lessonSwap.loading')}</div>
          ) : swapRequests.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <ArrowRightLeft className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-slate-500 font-medium">
                {activeTab === 'received' ? t('lessonSwap.noReceived') : t('lessonSwap.noSent')}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {swapRequests.map((request: LessonSwapRequest) => (
                <div
                  key={request.id}
                  className="p-5 rounded-xl border border-slate-200 hover:border-violet-200 hover:bg-violet-50/30 transition-all"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-sm font-bold text-slate-800" dir="rtl">
                        {activeTab === 'received'
                          ? `${t('lessonSwap.requestFrom')} ${request.requester_teacher_name}`
                          : `${t('lessonSwap.requestTo')} ${request.target_teacher_name}`}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {new Date(request.created_at).toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                    {getStatusBadge(request.status)}
                  </div>

                  {/* Swap Details */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="p-3 rounded-lg bg-blue-50 border border-blue-100">
                      <p className="text-xs text-blue-600 font-semibold mb-1">
                        {activeTab === 'received' ? t('lessonSwap.teacherLesson') : t('lessonSwap.myLesson')}
                      </p>
                      <p className="text-sm font-bold text-blue-900" dir="rtl">
                        {request.requester_lesson.subject} - {t('schedule.period')} {request.requester_lesson.period_number}
                      </p>
                      <p className="text-xs text-blue-700 mt-1">
                        {request.requester_lesson.start_time} - {request.requester_lesson.end_time}
                      </p>
                    </div>

                    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                      <p className="text-xs text-emerald-600 font-semibold mb-1">
                        {activeTab === 'received' ? t('lessonSwap.myLesson') : t('lessonSwap.teacherLesson')}
                      </p>
                      <p className="text-sm font-bold text-emerald-900" dir="rtl">
                        {request.target_lesson.subject} - {t('schedule.period')} {request.target_lesson.period_number}
                      </p>
                      <p className="text-xs text-emerald-700 mt-1">
                        {request.target_lesson.start_time} - {request.target_lesson.end_time}
                      </p>
                    </div>
                  </div>

                  {/* Swap Type & Date */}
                  <div className="flex items-center gap-4 mb-4 text-xs text-slate-600">
                    <span className="px-2 py-1 rounded bg-slate-100 font-medium">
                      {getSwapTypeLabel(request.swap_type)}
                    </span>
                    <span>
                      {new Date(request.start_date).toLocaleDateString('ar-SA')}
                      {request.end_date && ` - ${new Date(request.end_date).toLocaleDateString('ar-SA')}`}
                    </span>
                  </div>

                  {/* Notes */}
                  {request.requester_notes && (
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 mb-4">
                      <p className="text-xs text-slate-500 mb-1">{t('lessonSwap.notes')}:</p>
                      <p className="text-sm text-slate-700" dir="rtl">
                        {request.requester_notes}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  {activeTab === 'received' && request.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRespond(request.id, 'approve')}
                        className="flex-1 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
                      >
                        {t('lessonSwap.approve')}
                      </button>
                      <button
                        onClick={() => handleRespond(request.id, 'reject')}
                        className="flex-1 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 transition-colors"
                      >
                        {t('lessonSwap.reject')}
                      </button>
                    </div>
                  )}

                  {activeTab === 'sent' && ['pending', 'approved'].includes(request.status) && (
                    <button
                      onClick={() => handleCancel(request.id)}
                      className="w-full px-4 py-2 rounded-lg text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      {t('lessonSwap.cancel')}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Modal */}
      <LessonSwapModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentTeacherId={teacherId}
        mySchedule={mySchedule}
        onSubmit={handleCreateSwap}
      />
    </>
  );
}
