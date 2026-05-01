'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  RefreshCcw,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useTranslation } from '@/lib/i18n';

type AlertStatus = 'pending' | 'resolved' | 'dismissed';

interface LateAlert {
  id: string;
  alerted_at: string;
  status: AlertStatus;
  delay_minutes?: number | null;
  exit_request_id: string;
  students?: {
    id: number;
    full_name_ar: string;
    full_name_en: string | null;
    grade: string;
    section: string;
  };
  exit_requests?: {
    id: string;
    expected_return_at: string;
    destination: { name_en: string | null; name_ar: string } | null;
  };
  teacher?: { full_name_ar: string; full_name_en: string | null } | null;
}

export function LateReturnsClient({
  schoolId,
  userId,
}: {
  schoolId: string;
  userId: string;
}) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';
  const Back = isRTL ? ArrowRight : ArrowLeft;
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<AlertStatus>('pending');

  const { data: alerts = [], isLoading, refetch } = useQuery({
    queryKey: ['late-return-alerts', schoolId, statusFilter],
    queryFn: async (): Promise<LateAlert[]> => {
      const supabase = createClient();
      const { data } = await (supabase
        .from('late_return_alerts')
        .select(
          `*,
           students!inner(id, full_name_ar, full_name_en, grade, section),
           exit_requests!inner(
             id, expected_return_at,
             destination:exit_destinations!exit_requests_destination_id_fkey(name_en, name_ar)
           ),
           teacher:users!late_return_alerts_teacher_id_fkey(full_name_en, full_name_ar)`
        )
        .eq('school_id', schoolId)
        .eq('status', statusFilter)
        .order('alerted_at', { ascending: false }) as any);
      return (data ?? []) as LateAlert[];
    },
    refetchInterval: 30000,
  });

  const resolve = useMutation({
    mutationFn: async (alertId: string) => {
      const supabase = createClient();
      const { error } = await supabase
        .from('late_return_alerts')
        .update({
          status: 'resolved',
          resolved_at: new Date().toISOString(),
          resolved_by: userId,
        })
        .eq('id', alertId)
        .eq('school_id', schoolId);
      if (error) throw error;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['late-return-alerts', schoolId] }),
  });

  const urgent = alerts.filter((a) => (a.delay_minutes ?? 0) >= 15).length;

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-rose-50 p-4 md:p-8"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <Back className="w-4 h-4" />
          {isRTL ? 'العودة للوحة' : 'Back to dashboard'}
        </Link>

        <header className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/30">
            <AlertTriangle className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              {isRTL ? 'تنبيهات التأخر في العودة' : 'Late return alerts'}
            </h1>
            <p className="text-slate-600 text-sm md:text-base">
              {isRTL
                ? `${alerts.length} تنبيه — ${urgent} عاجل`
                : `${alerts.length} alerts — ${urgent} urgent`}
            </p>
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'pending', ar: 'قيد المتابعة', en: 'Pending' },
              { id: 'resolved', ar: 'محلول', en: 'Resolved' },
              { id: 'dismissed', ar: 'تجاهل', en: 'Dismissed' },
            ] as { id: AlertStatus; ar: string; en: string }[]
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                statusFilter === f.id
                  ? 'bg-rose-600 text-white shadow'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
              }`}
            >
              {isRTL ? f.ar : f.en}
            </button>
          ))}
          <button
            onClick={() => refetch()}
            className="ms-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold hover:border-slate-300"
          >
            <RefreshCcw className="w-4 h-4" />
            {isRTL ? 'تحديث' : 'Refresh'}
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-slate-500 text-sm">
            {isRTL ? 'جاري التحميل...' : 'Loading...'}
          </div>
        ) : alerts.length === 0 ? (
          <div className="text-center py-12 rounded-2xl bg-white border border-slate-200">
            <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
            <p className="text-slate-600 text-sm">
              {isRTL ? 'لا توجد تنبيهات' : 'No alerts'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`rounded-2xl border p-5 shadow-sm ${
                  (a.delay_minutes ?? 0) >= 15
                    ? 'border-rose-300 bg-rose-50/50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="font-bold text-slate-900">
                      {isRTL
                        ? a.students?.full_name_ar
                        : a.students?.full_name_en || a.students?.full_name_ar}
                    </p>
                    <p className="text-xs text-slate-500">
                      {isRTL
                        ? `الصف ${a.students?.grade} - ${a.students?.section}`
                        : `Grade ${a.students?.grade} - ${a.students?.section}`}
                    </p>
                  </div>
                  {a.delay_minutes != null && (
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                        a.delay_minutes >= 15
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      {isRTL ? `${a.delay_minutes}د` : `${a.delay_minutes} min`}
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-600 grid grid-cols-2 gap-2">
                  <span>
                    {isRTL ? 'الوجهة' : 'Destination'}:{' '}
                    <strong className="text-slate-800">
                      {isRTL
                        ? a.exit_requests?.destination?.name_ar ?? '—'
                        : a.exit_requests?.destination?.name_en ?? '—'}
                    </strong>
                  </span>
                  <span>
                    {isRTL ? 'المعلم' : 'Teacher'}:{' '}
                    <strong className="text-slate-800">
                      {isRTL
                        ? a.teacher?.full_name_ar ?? '—'
                        : a.teacher?.full_name_en ?? '—'}
                    </strong>
                  </span>
                </div>
                {statusFilter === 'pending' && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => resolve.mutate(a.id)}
                      disabled={resolve.isPending}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isRTL ? 'تم الحل' : 'Resolve'}
                    </button>
                    <Link
                      href={`/dashboard/profile/${a.students?.id}`}
                      className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold hover:border-slate-300"
                    >
                      {isRTL ? 'الملف' : 'Profile'}
                    </Link>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
