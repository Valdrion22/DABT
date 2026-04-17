'use client';

import { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Users, QrCode, Lock, Bell, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import type { Database } from '@/lib/supabase/types';

type ExitRequest = Database['public']['Tables']['exit_requests']['Row'];
type Student = Database['public']['Tables']['students']['Row'];

interface ExitRecord {
  id: string;
  studentName: string;
  initials: string;
  destination: string;
  time: string;
  status: 'verified' | 'pending' | 'overdue';
  grade: number;
  section: string;
}

interface TransitDestination {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

// Destination mapping
const DESTINATION_MAP: Record<string, string> = {
  clinic: 'العيادة',
  office: 'مكتب الإدارة',
  library: 'المكتبة',
  lab: 'المختبر',
  sports: 'الملعب الرياضي',
  home: 'المنزل',
};

interface ExitsClientProps {
  exitRequests: ExitRequest[];
  students: Student[];
}

export function ExitsClient({ exitRequests: initialExitRequests, students }: ExitsClientProps) {
  const [exitRequests] = useState<ExitRequest[]>(initialExitRequests);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Calculate statistics
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayRequests = exitRequests.filter((req) => {
      const reqDate = new Date(req.requested_at);
      return reqDate >= today && reqDate < tomorrow;
    });

    const inTransit = todayRequests.filter((req) => req.status === 'approved').length;
    const pending = todayRequests.filter((req) => req.status === 'pending').length;
    const overdue = todayRequests.filter((req) => req.status === 'overdue').length;
    const returned = todayRequests.filter((req) => req.status === 'returned').length;

    // Group by destination
    const destinationCounts: Record<string, number> = {};
    todayRequests
      .filter((req) => req.status === 'approved')
      .forEach((req) => {
        const dest = DESTINATION_MAP[req.destination_id] || req.destination_id;
        destinationCounts[dest] = (destinationCounts[dest] || 0) + 1;
      });

    return {
      inTransit,
      pending,
      overdue,
      returned,
      total: todayRequests.length,
      destinationCounts,
    };
  }, [exitRequests, currentTime]);

  const studentsInTransit = stats.inTransit;
  const transitPercentage = stats.total > 0 ? Math.round((stats.inTransit / stats.total) * 100) : 0;

  const transitDestinations: TransitDestination[] = useMemo(() => {
    const destinations = Object.entries(stats.destinationCounts).map(([name, count]) => ({
      name,
      count,
      percentage: stats.inTransit > 0 ? Math.round((count / stats.inTransit) * 100) : 0,
      color: 'bg-purple-500',
    }));

    // Sort by count descending
    return destinations.sort((a, b) => b.count - a.count).slice(0, 5);
  }, [stats]);

  const recentDepartures: ExitRecord[] = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return exitRequests
      .filter((req) => {
        const reqDate = new Date(req.requested_at);
        return reqDate >= today && reqDate < tomorrow && req.status !== 'cancelled';
      })
      .sort((a, b) => new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime())
      .slice(0, 10)
      .map((req) => {
        const student = students.find((s) => s.id === req.student_id);
        const nameParts = student?.full_name_ar?.split(' ') || ['غير', 'معروف'];
        const initials =
          nameParts.length >= 2 ? `${nameParts[0][0]}${nameParts[1][0]}` : nameParts[0].substring(0, 2);

        const requestTime = new Date(req.requested_at);
        const timeStr = requestTime.toLocaleTimeString('ar-SA', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        });

        let status: 'verified' | 'pending' | 'overdue' = 'pending';
        if (req.status === 'returned') status = 'verified';
        else if (req.status === 'overdue') status = 'overdue';
        else if (req.status === 'approved') status = 'verified';

        return {
          id: req.id,
          studentName: student?.full_name_ar || 'غير معروف',
          initials,
          destination: DESTINATION_MAP[req.destination_id] || req.destination_id,
          time: timeStr,
          status,
          grade: student?.grade || 0,
          section: student?.section || '',
        };
      });
  }, [exitRequests, students, currentTime]);

  return (
    <div className="w-full min-h-screen p-6 md:p-8 pb-20 lg:pb-8" style={{ position: 'relative', zIndex: 0 }}>
      <div className="mx-auto max-w-[1600px] space-y-8">
        {/* Hero Section */}
        <section
          className="hidden xl:block relative overflow-hidden rounded-3xl"
          style={{
            background: 'linear-gradient(135deg, #5B21B6 0%, #7C3AED 50%, #8B5CF6 100%)',
          }}
        >
          <div className="relative grid grid-cols-1 xl:grid-cols-[1fr_auto] gap-10 items-center p-10 xl:p-12">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest mb-4 text-white/60">
                بوابة إدارة الخروج
              </p>
              <h1 className="font-bold leading-tight text-5xl mb-4 text-white">خروج آمن وسريع للطلاب</h1>
              <p className="text-lg text-white/75">
                حالياً <strong className="text-white font-semibold">{studentsInTransit} طالب</strong> في الخارج مع{' '}
                <strong className="text-white font-semibold">مراقبة جميع البوابات</strong>.
                {stats.pending > 0 && (
                  <>
                    {' '}
                    و <strong className="text-amber-200 font-semibold">{stats.pending} طلب</strong> قيد الانتظار.
                  </>
                )}
              </p>
            </div>

            {/* Transit Status Card */}
            <div
              className="w-full xl:w-[340px] rounded-2xl p-6"
              style={{
                background: 'rgba(255,255,255,0.11)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.18)',
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold uppercase tracking-wide bg-white/22 text-white">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  النظام آمن
                </span>
              </div>

              <p className="text-lg font-semibold text-white mb-1">مراقبة فورية</p>
              <p className="text-base mb-5 text-white/60">جميع بوابات الخروج متزامنة</p>

              <div className="mb-2 flex justify-between text-sm text-white/70">
                <span>سعة الخروج</span>
                <span className="font-semibold text-white">{transitPercentage}%</span>
              </div>
              <div className="h-2 w-full rounded-full mb-5 bg-white/18">
                <div
                  className="h-2 rounded-full bg-white transition-all duration-500"
                  style={{ width: `${transitPercentage}%` }}
                />
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-2 mb-5">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{stats.total}</div>
                  <div className="text-xs text-white/60">إجمالي</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-amber-200">{stats.pending}</div>
                  <div className="text-xs text-white/60">انتظار</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-200">{stats.returned}</div>
                  <div className="text-xs text-white/60">عاد</div>
                </div>
              </div>

              <button
                className="w-full h-11 rounded-xl text-base font-semibold transition-all duration-150 hover:opacity-90 active:scale-[0.98] bg-white text-purple-600"
                type="button"
                onClick={() => (window.location.href = '/dashboard/exits/map')}
              >
                عرض الخريطة المباشرة
              </button>
            </div>
          </div>
        </section>

        {/* Top Actions Row */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Primary Action */}
          <div className="flex flex-col gap-6">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-2">الإجراء الرئيسي</h2>
            <button
              onClick={() => (window.location.href = '/dashboard/exits/new?newexit=temp&step=0')}
              className="group flex flex-col items-center justify-center p-12 bg-white/95 rounded-3xl shadow-sm border border-white/60 hover:shadow-lg transition-all duration-500 hover:-translate-y-1 active:scale-[0.98] h-full"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-violet-500 to-purple-600 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-purple-500/30 group-hover:scale-110 transition-transform duration-500">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <h3 className="font-bold text-3xl mb-2 tracking-tight text-slate-900">تصريح خروج جديد</h3>
              <p className="text-slate-500 text-center max-w-[240px]">إنشاء تصريح خروج موثق جديد</p>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-col gap-6">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-2">إجراءات سريعة</h2>
            <div className="grid grid-cols-1 gap-4">
              <button
                onClick={() => (window.location.href = '/dashboard/exits/new?newexit=scan&step=0')}
                className="flex items-center gap-4 p-5 bg-white/95 rounded-2xl border border-white/60 shadow-sm hover:shadow-lg hover:border-purple-200 transition-all duration-500 hover:-translate-y-1 text-left"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-cyan-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <QrCode className="w-6 h-6" strokeWidth={2} />
                </div>
                <div>
                  <p className="font-bold text-slate-900">مسح الهوية الرقمية</p>
                  <p className="text-xs text-slate-500">خروج سريع عبر رمز QR</p>
                </div>
              </button>

              <button
                onClick={() => (window.location.href = '/dashboard/exits/new?newexit=group&step=0')}
                className="flex items-center gap-4 p-5 bg-white/95 rounded-2xl border border-white/60 shadow-sm hover:shadow-lg hover:border-purple-200 transition-all duration-500 hover:-translate-y-1 text-left"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-purple-50 to-violet-50 text-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6" strokeWidth={2} />
                </div>
                <div>
                  <p className="font-bold text-slate-900">خروج جماعي</p>
                  <p className="text-xs text-slate-500">معالجة دفعات الفصول/الحافلات</p>
                </div>
              </button>
            </div>

            {/* Emergency Action */}
            <div className="mt-2">
              <button
                onClick={() => (window.location.href = '/dashboard/exits/emergency')}
                className="w-full flex flex-col items-center gap-2 p-6 bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-2xl shadow-lg shadow-red-500/30 transition-all duration-300 active:scale-[0.98]"
              >
                <div className="flex items-center gap-3">
                  <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                  <span className="text-xl font-bold">خروج طوارئ فوري</span>
                </div>
                <p className="text-red-100 text-[11px] font-medium text-center">
                  يتجاوز جميع النماذج. يمكن تحديث التفاصيل لاحقاً.
                </p>
              </button>
            </div>
          </div>
        </section>

        {/* Monitoring Row */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Real-time Monitoring */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-2">المراقبة الفورية</h2>
            <div className="p-8 bg-white/95 rounded-3xl shadow-sm border border-white/60 flex flex-col h-full">
              <div className="flex items-center justify-between mb-8">
                <div className="flex flex-col">
                  <span className="text-4xl font-bold text-purple-600">{studentsInTransit}</span>
                  <span className="text-sm font-semibold text-slate-600">طلاب في الخارج</span>
                </div>
                <div className="relative flex items-center justify-center">
                  <svg className="w-16 h-16 transform -rotate-90">
                    <circle
                      className="text-slate-100"
                      cx="32"
                      cy="32"
                      fill="transparent"
                      r="28"
                      stroke="currentColor"
                      strokeWidth="6"
                    />
                    <circle
                      className="text-purple-600"
                      cx="32"
                      cy="32"
                      fill="transparent"
                      r="28"
                      stroke="currentColor"
                      strokeDasharray="176"
                      strokeDashoffset={176 - (176 * transitPercentage) / 100}
                      strokeWidth="6"
                    />
                  </svg>
                  <span className="absolute text-[10px] font-bold text-slate-900">{transitPercentage}%</span>
                </div>
              </div>

              {/* Statistics Cards */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span className="text-xs font-semibold text-amber-900">قيد الانتظار</span>
                  </div>
                  <span className="text-2xl font-bold text-amber-600">{stats.pending}</span>
                </div>

                {stats.overdue > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                      <span className="text-xs font-semibold text-red-900">متأخر</span>
                    </div>
                    <span className="text-2xl font-bold text-red-600">{stats.overdue}</span>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {transitDestinations.length > 0 ? (
                  transitDestinations.map((dest, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-slate-500">{dest.name}</span>
                        <span className="font-bold text-slate-900">{dest.count} طالب</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={cn(dest.color, 'h-full transition-all')}
                          style={{ width: `${dest.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-slate-400 text-sm">لا يوجد طلاب في الخارج حالياً</div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Departures Table */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-2">آخر عمليات الخروج</h2>
            <div className="bg-white/95 rounded-3xl shadow-sm border border-white/60 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">الطالب</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">الوجهة</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">الوقت</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">
                        الحالة
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentDepartures.length > 0 ? (
                      recentDepartures.map((record) => (
                        <tr
                          key={record.id}
                          className="hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={() => (window.location.href = `/dashboard/exits/${record.id}`)}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center font-bold text-[10px] text-purple-700">
                                {record.initials}
                              </div>
                              <div>
                                <div className="font-semibold text-sm text-slate-900">{record.studentName}</div>
                                <div className="text-xs text-slate-500">
                                  {record.grade}/{record.section}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">{record.destination}</td>
                          <td className="px-6 py-4 text-sm text-slate-600" dir="ltr">
                            {record.time}
                          </td>
                          <td className="px-6 py-4 text-right">
                            {record.status === 'verified' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-50 text-green-600 text-[10px] font-bold uppercase tracking-wide">
                                <CheckCircle2 className="w-3 h-3" />
                                تم
                              </span>
                            )}
                            {record.status === 'pending' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 text-[10px] font-bold uppercase tracking-wide">
                                <Clock className="w-3 h-3" />
                                انتظار
                              </span>
                            )}
                            {record.status === 'overdue' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-bold uppercase tracking-wide">
                                <AlertTriangle className="w-3 h-3" />
                                متأخر
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                          لا توجد طلبات خروج اليوم
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Emergency Readiness */}
        <section className="flex flex-col gap-6">
          <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-2">الاستعداد للطوارئ</h2>
          <div className="bg-white/70 backdrop-blur-sm border border-red-200 rounded-3xl p-8 flex flex-col md:flex-row items-center gap-8 shadow-sm">
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs font-bold text-green-600 uppercase tracking-widest">حالة النظام: آمن</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">بروتوكولات الإغلاق جاهزة</h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                جميع بوابات الخروج متزامنة مع مركز الأمن المركزي. مسارات الخروج الطارئة واضحة وتجاوزات النظام جاهزة
                للموظفين المصرح لهم.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 w-full md:w-auto">
              <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:opacity-90 transition-all shadow-lg active:scale-95">
                <Lock className="w-5 h-5" />
                إغلاق كامل
              </button>
              <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-white border border-slate-200 font-bold rounded-2xl hover:bg-slate-50 transition-all shadow-sm active:scale-95 text-slate-900">
                <Bell className="w-5 h-5" />
                إخطار جميع الموظفين
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
