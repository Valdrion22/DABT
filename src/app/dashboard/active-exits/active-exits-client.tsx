'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';
import { useCSRFToken, withCSRFHeaders } from '@/lib/hooks/use-csrf-token';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  LogOut,
  Clock,
  AlertTriangle,
  CheckCircle2,
  User,
  MapPin,
  Heart,
  ArrowLeft,
  ArrowRight,
  RefreshCcw,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useTranslation } from '@/lib/i18n';
import type { ActiveExitRow } from '@/lib/api/server/queries/student-affairs';

interface ActiveExitsClientProps {
  schoolId: string;
  userId: string;
  initialExits: ActiveExitRow[];
}

type StatusFilter = 'all' | 'approved' | 'overdue';

export function ActiveExitsClient({
  schoolId,
  userId,
  initialExits,
}: ActiveExitsClientProps) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';
  const Back = isRTL ? ArrowRight : ArrowLeft;
  const queryClient = useQueryClient();
  const { data: csrfToken } = useCSRFToken();

  const [filter, setFilter] = useState<StatusFilter>('all');

  // Enable realtime updates
  useUnifiedRealtime({
    schoolId,
    userId,
    role: 'student_affairs',
  });

  const { data: exits = initialExits, refetch } = useQuery({
    queryKey: ['active-exits', schoolId],
    queryFn: async (): Promise<ActiveExitRow[]> => {
      const supabase = createClient();
      const { data } = await (supabase
        .from('exit_requests')
        .select(
          `*,
           students!inner(id, full_name_ar, full_name_en, grade, section),
           requested_by_user:users!exit_requests_requested_by_fkey(full_name_en, full_name_ar),
           destination:exit_destinations!exit_requests_destination_id_fkey(name_en, name_ar)`
        )
        .eq('school_id', schoolId)
        .in('status', ['approved', 'overdue'])
        .order('requested_at', { ascending: false }) as any);
      const now = Date.now();
      return (data ?? []).map((e: any) => {
        const expected = new Date(e.expected_return_at).getTime();
        const delay = Math.max(0, Math.floor((now - expected) / 60000));
        return { ...e, delay_minutes: delay, is_overdue: delay > 0 };
      });
    },
    initialData: initialExits,
    refetchInterval: 10000, // Poll every 10s as backup to realtime
  });

  const markReturned = useMutation({
    mutationFn: async (exitId: string) => {
      const res = await fetch(`/api/exits/${exitId}/return`, {
        method: 'POST',
        headers: withCSRFHeaders(csrfToken, { 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          verification_method: 'manual_button',
          verified_by: userId,
        }),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({ error: 'Failed to mark returned' }));
        throw new Error(error.error || 'Failed to mark returned');
      }
      return res.json();
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['active-exits', schoolId] }),
  });

  const filtered = useMemo(
    () => exits.filter((e) => (filter === 'all' ? true : e.status === filter)),
    [exits, filter]
  );

  const counts = useMemo(
    () => ({
      total: exits.length,
      approved: exits.filter((e) => e.status === 'approved').length,
      overdue: exits.filter((e) => e.status === 'overdue' || e.is_overdue).length,
    }),
    [exits]
  );

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50 p-4 md:p-8"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-6xl mx-auto space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <Back className="w-4 h-4" />
          {isRTL ? 'العودة للوحة' : 'Back to dashboard'}
        </Link>

        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
              <LogOut className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                {isRTL ? 'الخروج النشط' : 'Active exits'}
              </h1>
              <p className="text-slate-600 text-sm">
                {isRTL
                  ? `${filtered.length} حالة مطابقة من ${exits.length}`
                  : `${filtered.length} matching of ${exits.length}`}
              </p>
            </div>
          </div>
          <button
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold hover:border-slate-300"
          >
            <RefreshCcw className="w-4 h-4" />
            {isRTL ? 'تحديث' : 'Refresh'}
          </button>
        </header>

        <section className="grid grid-cols-3 gap-3">
          <Stat
            label={isRTL ? 'إجمالي النشط' : 'Total active'}
            value={counts.total}
            icon={<LogOut className="w-4 h-4" />}
            tone="bg-blue-100 text-blue-700"
          />
          <Stat
            label={isRTL ? 'معتمد' : 'Approved'}
            value={counts.approved}
            icon={<CheckCircle2 className="w-4 h-4" />}
            tone="bg-emerald-100 text-emerald-700"
          />
          <Stat
            label={isRTL ? 'متأخر' : 'Overdue'}
            value={counts.overdue}
            icon={<AlertTriangle className="w-4 h-4" />}
            tone="bg-rose-100 text-rose-700"
          />
        </section>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', ar: 'الكل', en: 'All' },
              { id: 'approved', ar: 'معتمد', en: 'Approved' },
              { id: 'overdue', ar: 'متأخر', en: 'Overdue' },
            ] as { id: StatusFilter; ar: string; en: string }[]
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                filter === f.id
                  ? 'bg-purple-600 text-white shadow'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
              }`}
            >
              {isRTL ? f.ar : f.en}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12 rounded-2xl bg-white border border-slate-200">
            <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
            <p className="text-slate-600 text-sm">
              {isRTL ? 'لا يوجد خروج نشط' : 'No active exits'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((exit, i) => (
              <ExitCard
                key={exit.id}
                exit={exit}
                index={i}
                isRTL={isRTL}
                onMarkReturned={() => markReturned.mutate(exit.id)}
                pending={markReturned.isPending}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm"
    >
      <div className={`w-9 h-9 rounded-xl ${tone} flex items-center justify-center mb-2`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-slate-900 tabular-nums">{value}</p>
      <p className="text-xs text-slate-500 font-semibold mt-0.5">{label}</p>
    </motion.div>
  );
}

function ExitCard({
  exit,
  index,
  isRTL,
  onMarkReturned,
  pending,
}: {
  exit: ActiveExitRow;
  index: number;
  isRTL: boolean;
  onMarkReturned: () => void;
  pending: boolean;
}) {
  const tone =
    exit.delay_minutes >= 15
      ? 'border-rose-300 bg-rose-50/40'
      : exit.delay_minutes >= 10
      ? 'border-orange-300 bg-orange-50/40'
      : exit.delay_minutes > 0
      ? 'border-amber-300 bg-amber-50/40'
      : 'border-slate-200 bg-white';
  const student = exit.students;
  const teacher = exit.requested_by_user;
  const dest = exit.destination;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className={`rounded-2xl border ${tone} p-5 shadow-sm`}
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 text-white font-bold flex items-center justify-center">
            {(isRTL ? student.full_name_ar : student.full_name_en || student.full_name_ar).charAt(0)}
          </div>
          <div>
            <p className="font-bold text-slate-900">
              {isRTL ? student.full_name_ar : student.full_name_en || student.full_name_ar}
            </p>
            <p className="text-xs text-slate-500">
              {isRTL ? `الصف ${student.grade} - ${student.section}` : `Grade ${student.grade} - ${student.section}`}
            </p>
          </div>
        </div>
        {exit.is_overdue && (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-rose-100 text-rose-700">
            {isRTL ? 'متأخر' : 'Overdue'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <Row icon={<MapPin className="w-3.5 h-3.5" />} text={isRTL ? dest?.name_ar ?? '—' : dest?.name_en ?? '—'} />
        <Row
          icon={<User className="w-3.5 h-3.5" />}
          text={isRTL ? teacher?.full_name_ar ?? '—' : teacher?.full_name_en ?? '—'}
        />
        <Row
          icon={<Clock className="w-3.5 h-3.5" />}
          text={`${isRTL ? 'الخروج' : 'Out'}: ${formatTime(exit.requested_at, isRTL)}`}
        />
        <Row
          icon={<Clock className="w-3.5 h-3.5" />}
          text={`${isRTL ? 'متوقع' : 'Expected'}: ${formatTime(exit.expected_return_at, isRTL)}`}
        />
      </div>

      {exit.delay_minutes > 0 && (
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
          <AlertTriangle className="w-3.5 h-3.5" />
          {isRTL ? `تأخر ${exit.delay_minutes} دقيقة` : `${exit.delay_minutes} min late`}
        </div>
      )}

      {exit.health_card_applied && (
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-100 text-purple-700 text-xs font-bold">
          <Heart className="w-3.5 h-3.5" />
          {isRTL ? 'بطاقة صحية مطبقة' : 'Health card applied'}
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <button
          onClick={onMarkReturned}
          disabled={pending}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-50"
        >
          <CheckCircle2 className="w-4 h-4" />
          {isRTL ? 'تأكيد العودة' : 'Mark returned'}
        </button>
        <Link
          href={`/dashboard/profile/${exit.students.id}`}
          className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold hover:border-slate-300"
        >
          {isRTL ? 'الملف' : 'Profile'}
        </Link>
      </div>
    </motion.div>
  );
}

function Row({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-slate-600">
      <span className="text-slate-400">{icon}</span>
      <span>{text}</span>
    </div>
  );
}

function formatTime(iso: string, isRTL: boolean) {
  return new Date(iso).toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
