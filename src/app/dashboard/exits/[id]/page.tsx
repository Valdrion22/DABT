'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Clock, CheckCircle, XCircle, AlertTriangle, MapPin, User, Calendar, FileText, ArrowLeft, Activity, Timer, TrendingUp } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useTranslation } from '@/lib/i18n';

interface ExitData {
  id: string;
  school_id: string;
  student_id: number;
  requested_by: string;
  destination_id: string;
  expected_duration_minutes: number;
  requested_at: string;
  expected_return_at: string;
  actual_return_at: string | null;
  status: 'pending' | 'approved' | 'returned' | 'overdue' | 'cancelled';
  notes: string | null;
  created_at: string;
  updated_at: string;
  students?: {
    id: number;
    full_name_en: string | null;
    full_name_ar: string | null;
    student_id_number: string | null;
    photo_url: string | null;
    grade: number;
    section: string;
  };
  exit_destinations?: {
    id: string;
    name_en: string | null;
    name_ar: string | null;
    icon: string | null;
    color: string | null;
  };
}

export default function ExitDetailsPage() {
  const params = useParams();
  const id = params.id as string;
  const { t, isRTL } = useTranslation();
  const [exit, setExit] = useState<ExitData | null>(null);
  const [recentExits, setRecentExits] = useState<ExitData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const loadExitDetails = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('exit_requests')
          .select(`
            *,
            students (
              id,
              full_name_en,
              full_name_ar,
              student_id_number,
              photo_url,
              grade,
              section
            ),
            exit_destinations (
              id,
              name_en,
              name_ar,
              icon,
              color
            )
          `)
          .eq('id', id)
          .single();

        if (fetchError) throw fetchError;
        if (!data) {
          setError('Exit request not found');
          return;
        }

        setExit(data as unknown as ExitData);

        // Fetch recent exits for this student
        if ((data as any).student_id) {
          const { data: recent } = await supabase
            .from('exit_requests')
            .select(`
              *,
              exit_destinations (
                id,
                name_en,
                name_ar
              )
            `)
            .eq('student_id', (data as any).student_id)
            .neq('id', id)
            .order('requested_at', { ascending: false })
            .limit(5);

          if (recent) {
            setRecentExits(recent as unknown as ExitData[]);
          }
        }
      } catch (err) {
        console.error('Error loading exit details:', err);
        setError('Failed to load exit details');
      } finally {
        setIsLoading(false);
      }
    };

    loadExitDetails();
  }, [id, supabase]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'returned':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'overdue':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'cancelled':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      default:
        return 'text-orange-600 bg-orange-50 border-orange-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <Clock className="w-5 h-5" />;
      case 'returned':
        return <CheckCircle className="w-5 h-5" />;
      case 'overdue':
        return <AlertTriangle className="w-5 h-5" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved':
        return isRTL ? 'موافق عليه' : 'Approved';
      case 'returned':
        return isRTL ? 'عاد' : 'Returned';
      case 'overdue':
        return isRTL ? 'متأخر' : 'Overdue';
      case 'cancelled':
        return isRTL ? 'ملغى' : 'Cancelled';
      default:
        return isRTL ? 'قيد الانتظار' : 'Pending';
    }
  };

  const calculateDuration = () => {
    if (!exit?.actual_return_at) return null;
    const requested = new Date(exit.requested_at).getTime();
    const returned = new Date(exit.actual_return_at).getTime();
    const durationMs = returned - requested;
    const minutes = Math.floor(durationMs / 60000);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return hours > 0 ? `${hours}h ${remainingMinutes}m` : `${minutes}m`;
  };

  if (isLoading) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20">
        <div className="mx-auto max-w-[1400px] p-4 md:p-6 lg:p-8 space-y-6">
          <div className="h-10 w-32 bg-gray-200 rounded-xl animate-pulse" />
          <div className="rounded-[32px] bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-600 p-8 md:p-12">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-white/20 rounded-2xl animate-pulse" />
              <div className="space-y-2">
                <div className="h-4 w-32 bg-white/20 rounded animate-pulse" />
                <div className="h-8 w-64 bg-white/20 rounded animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !exit) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20 flex items-center justify-center p-6" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="max-w-md w-full">
          <div className="rounded-3xl bg-white border-2 border-slate-200 shadow-xl p-8 text-center">
            <div className="w-20 h-20 rounded-3xl bg-red-50 border-2 border-red-200 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-red-500" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-3">
              {isRTL ? 'طلب الخروج غير موجود' : 'Exit Request Not Found'}
            </h1>
            <p className="text-slate-600 mb-8 leading-relaxed">
              {isRTL 
                ? 'طلب الخروج الذي تبحث عنه غير موجود أو ليس لديك إذن لعرضه.'
                : "The exit request you're looking for doesn't exist or you don't have permission to view it."
              }
            </p>
            <Link
              href="/dashboard/exits"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all hover:scale-105 active:scale-95"
            >
              <ArrowLeft className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} />
              {isRTL ? 'العودة إلى طلبات الخروج' : 'Back to Exit Requests'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const duration = calculateDuration();
  const studentName = isRTL 
    ? (exit.students?.full_name_ar || exit.students?.full_name_en || 'Student')
    : (exit.students?.full_name_en || exit.students?.full_name_ar || 'Student');
  const destinationName = isRTL
    ? (exit.exit_destinations?.name_ar || exit.exit_destinations?.name_en || 'N/A')
    : (exit.exit_destinations?.name_en || exit.exit_destinations?.name_ar || 'N/A');

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-[1400px] p-4 md:p-6 lg:p-8 space-y-6">
        {/* Back Button */}
        <Link 
          href="/dashboard/exits"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border-2 border-slate-200 hover:border-purple-300 text-slate-700 hover:text-purple-600 font-semibold transition-all hover:shadow-md"
        >
          <ArrowLeft className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
          {isRTL ? 'العودة إلى الخروج' : 'Back to Exits'}
        </Link>

        {/* Hero Header */}
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-600 shadow-2xl shadow-purple-500/20">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl" />
          </div>

          <div className="relative z-10 p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center shadow-lg">
                  <Activity className="w-8 h-8 text-white" />
                </div>
                <div>
                  <p className="text-white/80 text-sm font-semibold uppercase tracking-wider">
                    {isRTL ? 'طلب خروج' : 'Exit Request'}
                  </p>
                  <h1 className="text-white text-3xl md:text-4xl font-bold tracking-tight">
                    {studentName}
                  </h1>
                </div>
              </div>
              
              {/* Status Badge */}
              <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-2xl border-2 font-bold text-lg shadow-lg ${getStatusColor(exit.status)}`}>
                {getStatusIcon(exit.status)}
                {getStatusText(exit.status)}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20">
                <div className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-2">
                  {isRTL ? 'الوجهة' : 'Destination'}
                </div>
                <div className="text-white text-lg font-bold truncate">
                  {destinationName}
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20">
                <div className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-2">
                  {isRTL ? 'الصف' : 'Grade'}
                </div>
                <div className="text-white text-lg font-bold">
                  {exit.students?.grade}-{exit.students?.section}
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20">
                <div className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-2">
                  {isRTL ? 'المدة' : 'Duration'}
                </div>
                <div className="text-white text-lg font-bold">
                  {duration || `${exit.expected_duration_minutes}m`}
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20">
                <div className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-2">
                  {isRTL ? 'معرف الطلب' : 'Request ID'}
                </div>
                <div className="text-white text-xs font-mono truncate">
                  {exit.id.split('-')[0]}...
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Student Info */}
            <div className="rounded-3xl bg-white border-2 border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                    <User className="w-6 h-6 text-purple-600" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isRTL ? 'معلومات الطالب' : 'Student Information'}
                  </h2>
                </div>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {isRTL ? 'الاسم (إنجليزي)' : 'Name (English)'}
                    </p>
                    <p className="text-lg font-bold text-slate-900">{exit.students?.full_name_en || 'N/A'}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {isRTL ? 'الاسم (عربي)' : 'Name (Arabic)'}
                    </p>
                    <p className="text-lg font-bold text-slate-900">{exit.students?.full_name_ar || 'N/A'}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {isRTL ? 'رقم الطالب' : 'Student ID'}
                    </p>
                    <p className="text-lg font-bold text-slate-900">{exit.students?.student_id_number || 'N/A'}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {isRTL ? 'الصف والشعبة' : 'Grade & Section'}
                    </p>
                    <p className="text-lg font-bold text-slate-900">
                      {isRTL ? 'الصف' : 'Grade'} {exit.students?.grade}-{exit.students?.section}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Destination Info */}
            <div className="rounded-3xl bg-white border-2 border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isRTL ? 'الوجهة' : 'Destination'}
                  </h2>
                </div>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {isRTL ? 'الوجهة (إنجليزي)' : 'Destination (English)'}
                    </p>
                    <p className="text-lg font-bold text-slate-900">{exit.exit_destinations?.name_en || 'N/A'}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {isRTL ? 'الوجهة (عربي)' : 'Destination (Arabic)'}
                    </p>
                    <p className="text-lg font-bold text-slate-900">{exit.exit_destinations?.name_ar || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            {exit.notes && (
              <div className="rounded-3xl bg-white border-2 border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-amber-600" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">
                      {isRTL ? 'ملاحظات' : 'Notes'}
                    </h2>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{exit.notes}</p>
                </div>
              </div>
            )}

            {/* Recent Exits */}
            {recentExits.length > 0 && (
              <div className="rounded-3xl bg-white border-2 border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-blue-600" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">
                      {isRTL ? 'الخروج الأخير' : 'Recent Exits'}
                    </h2>
                  </div>
                </div>
                <div className="p-6 space-y-3">
                  {recentExits.map((recentExit) => (
                    <div key={recentExit.id} className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-slate-900">
                          {isRTL 
                            ? (recentExit.exit_destinations?.name_ar || recentExit.exit_destinations?.name_en)
                            : (recentExit.exit_destinations?.name_en || recentExit.exit_destinations?.name_ar)
                          }
                        </span>
                        <span className={`text-xs font-bold px-2 py-1 rounded-lg ${getStatusColor(recentExit.status)}`}>
                          {getStatusText(recentExit.status)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">
                        {new Date(recentExit.requested_at).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Timeline */}
          <div className="lg:col-span-1">
            <div className="rounded-3xl bg-white border-2 border-slate-200 shadow-sm overflow-hidden sticky top-24">
              <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-green-600" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isRTL ? 'الجدول الزمني' : 'Timeline'}
                  </h2>
                </div>
              </div>
              <div className="p-6 space-y-6">
                {/* Requested */}
                <div className="relative pl-8 pb-6 border-l-2 border-purple-200">
                  <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-purple-600 border-2 border-white" />
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    {isRTL ? 'مطلوب' : 'Requested'}
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    {new Date(exit.requested_at).toLocaleString(isRTL ? 'ar-SA' : 'en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>

                {/* Expected Return */}
                {exit.expected_return_at && (
                  <div className="relative pl-8 pb-6 border-l-2 border-purple-200">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-amber-500 border-2 border-white" />
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      {isRTL ? 'العودة المتوقعة' : 'Expected Return'}
                    </p>
                    <p className="text-sm font-bold text-slate-900">
                      {new Date(exit.expected_return_at).toLocaleString(isRTL ? 'ar-SA' : 'en-US', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>
                )}

                {/* Actual Return */}
                {exit.actual_return_at && (
                  <div className="relative pl-8">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-green-600 border-2 border-white" />
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      {isRTL ? 'العودة الفعلية' : 'Actual Return'}
                    </p>
                    <p className="text-sm font-bold text-green-600">
                      {new Date(exit.actual_return_at).toLocaleString(isRTL ? 'ar-SA' : 'en-US', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>
                )}

                {/* Duration Info */}
                <div className="pt-6 border-t-2 border-slate-200">
                  <div className="flex items-center gap-3 p-4 rounded-2xl bg-purple-50 border-2 border-purple-200">
                    <Timer className="w-6 h-6 text-purple-600" />
                    <div>
                      <p className="text-xs font-bold text-purple-600 uppercase tracking-wider">
                        {isRTL ? 'المدة' : 'Duration'}
                      </p>
                      <p className="text-lg font-bold text-purple-900">
                        {duration || `${exit.expected_duration_minutes} ${isRTL ? 'دقيقة' : 'minutes'}`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
 