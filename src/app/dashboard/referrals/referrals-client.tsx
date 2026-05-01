'use client';

import Link from 'next/link';
import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Flag,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  RefreshCcw,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useTranslation } from '@/lib/i18n';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';

type ArrivalStatus = 'pending' | 'on_time' | 'late' | 'overdue';

interface Referral {
  id: string;
  referred_at: string;
  expected_arrival_at: string;
  arrival_status: ArrivalStatus;
  arrived_at: string | null;
  arrival_method: string | null;
  notes: string | null;
  delay_minutes?: number;
  is_overdue?: boolean;
  students?: {
    id: number;
    full_name_ar: string;
    full_name_en: string | null;
    grade: string;
    section: string;
  };
  teacher?: { full_name_ar: string; full_name_en: string | null } | null;
}

export function ReferralsClient({
  schoolId,
  userId,
}: {
  schoolId: string;
  userId: string;
}) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';

  useUnifiedRealtime({ schoolId, userId, role: 'student_affairs' });
  const Back = isRTL ? ArrowRight : ArrowLeft;
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<ArrivalStatus | 'all'>('pending');

  const { data: referrals = [], isLoading, refetch } = useQuery({
    queryKey: ['referrals', schoolId, filter],
    queryFn: async (): Promise<Referral[]> => {
      const supabase = createClient();
      let q: any = supabase
        .from('administrative_referrals')
        .select(
          `*,
           students!inner(id, full_name_ar, full_name_en, grade, section),
           teacher:users!administrative_referrals_teacher_id_fkey(full_name_en, full_name_ar)`
        )
        .eq('school_id', schoolId)
        .order('referred_at', { ascending: false });
      if (filter !== 'all') q = q.eq('arrival_status', filter);
      const { data } = (await q) as { data: Referral[] | null };
      const now = Date.now();
      return (data ?? []).map((r) => {
        const expected = new Date(r.expected_arrival_at).getTime();
        const delay = Math.floor((now - expected) / 60000);
        return { ...r, delay_minutes: delay, is_overdue: delay > 3 };
      });
    },
    refetchInterval: 30000,
  });

  const markArrived = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const now = new Date();
      const ref = referrals.find((r) => r.id === id);
      const expected = ref ? new Date(ref.expected_arrival_at).getTime() : now.getTime();
      const delay = Math.floor((now.getTime() - expected) / 60000);
      const status: ArrivalStatus =
        delay > 5 ? 'overdue' : delay > 3 ? 'late' : 'on_time';
      const { error } = await supabase
        .from('administrative_referrals')
        .update({
          arrived_at: now.toISOString(),
          arrival_status: status,
          delay_minutes: Math.max(0, delay),
          arrival_method: 'manual_button',
          decided_by: userId,
          decided_at: now.toISOString(),
        })
        .eq('id', id)
        .eq('school_id', schoolId);
      if (error) throw error;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['referrals', schoolId] }),
  });

  const counts = useMemo(
    () => ({
      pending: referrals.filter((r) => r.arrival_status === 'pending').length,
      late: referrals.filter((r) => (r.delay_minutes ?? 0) > 3).length,
    }),
    [referrals]
  );

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50 p-4 md:p-8"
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
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
            <Flag className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              {isRTL ? 'الإحالات الإدارية' : 'Administrative referrals'}
            </h1>
            <p className="text-slate-600 text-sm md:text-base">
              {isRTL
                ? `${counts.pending} قيد الانتظار، ${counts.late} متأخر`
                : `${counts.pending} pending, ${counts.late} late`}
            </p>
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'pending', ar: 'قيد الانتظار', en: 'Pending' },
              { id: 'on_time', ar: 'في الوقت', en: 'On time' },
              { id: 'late', ar: 'متأخر', en: 'Late' },
              { id: 'overdue', ar: 'متأخر جداً', en: 'Overdue' },
              { id: 'all', ar: 'الكل', en: 'All' },
            ] as { id: ArrivalStatus | 'all'; ar: string; en: string }[]
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                filter === f.id
                  ? 'bg-amber-600 text-white shadow'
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
        ) : referrals.length === 0 ? (
          <div className="text-center py-12 rounded-2xl bg-white border border-slate-200">
            <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
            <p className="text-slate-600 text-sm">
              {isRTL ? 'لا توجد إحالات' : 'No referrals'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {referrals.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`rounded-2xl border p-5 shadow-sm ${
                  r.is_overdue
                    ? 'border-rose-300 bg-rose-50/50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <p className="font-bold text-slate-900">
                      {isRTL
                        ? r.students?.full_name_ar
                        : r.students?.full_name_en || r.students?.full_name_ar}
                    </p>
                    <p className="text-xs text-slate-500">
                      {isRTL
                        ? `الصف ${r.students?.grade} - ${r.students?.section}`
                        : `Grade ${r.students?.grade} - ${r.students?.section}`}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                      r.arrival_status === 'pending'
                        ? r.is_overdue
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-700'
                        : r.arrival_status === 'on_time'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {r.arrival_status === 'pending' ? (
                      <Clock className="w-3 h-3" />
                    ) : r.arrival_status === 'on_time' ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <AlertTriangle className="w-3 h-3" />
                    )}
                    {labelStatus(r.arrival_status, isRTL)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <span>
                    {isRTL ? 'المعلم' : 'Teacher'}:{' '}
                    <strong className="text-slate-800">
                      {isRTL
                        ? r.teacher?.full_name_ar ?? '—'
                        : r.teacher?.full_name_en ?? '—'}
                    </strong>
                  </span>
                  <span>
                    {isRTL ? 'متوقع' : 'Expected'}:{' '}
                    <strong className="text-slate-800">
                      {new Date(r.expected_arrival_at).toLocaleTimeString(
                        isRTL ? 'ar-SA' : 'en-US',
                        { hour: '2-digit', minute: '2-digit' }
                      )}
                    </strong>
                  </span>
                </div>
                {r.notes && (
                  <p className="mt-2 text-xs text-slate-500 bg-slate-50 rounded-xl p-2">
                    {r.notes}
                  </p>
                )}
                {r.arrival_status === 'pending' && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => markArrived.mutate(r.id)}
                      disabled={markArrived.isPending}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isRTL ? 'تم الوصول' : 'Mark arrived'}
                    </button>
                    <Link
                      href={`/dashboard/profile/${r.students?.id}`}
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

function labelStatus(s: ArrivalStatus, isRTL: boolean) {
  const map = {
    pending: isRTL ? 'قيد الانتظار' : 'Pending',
    on_time: isRTL ? 'في الوقت' : 'On time',
    late: isRTL ? 'متأخر' : 'Late',
    overdue: isRTL ? 'متأخر جداً' : 'Overdue',
  };
  return map[s];
}
