'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { useRouter } from 'next/navigation';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';
import { useCSRFToken, withCSRFHeaders } from '@/lib/hooks/use-csrf-token';
import { Button } from '@/components/ui/button';
import { 
  LogOut, Clock, AlertTriangle, CheckCircle2, 
  User, MapPin, Heart, ArrowLeft 
} from 'lucide-react';
import { motion } from 'framer-motion';

interface ActiveExitsClientProps {
  schoolId: string;
  userId: string;
}

export function ActiveExitsClient({ schoolId, userId }: ActiveExitsClientProps) {
  const { language } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: csrfToken } = useCSRFToken();
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useUnifiedRealtime({ schoolId, userId, role: 'student_affairs' });

  const { data: exits, isLoading, refetch } = useQuery({
    queryKey: ['active-exits', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/student-affairs/active-exits');
      if (!response.ok) throw new Error('Failed to fetch active exits');
      const result = await response.json();
      return result.data;
    },
    refetchInterval: 30000, // Refresh every 30s
  });

  const markReturnedMutation = useMutation({
    mutationFn: async (exitId: string) => {
      const response = await fetch(`/api/exits/${exitId}/return`, {
        method: 'POST',
        headers: withCSRFHeaders(csrfToken, { 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          method: 'manual_button',
          verification_method: 'manual_button',
          verified_by: userId,
        }),
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Failed to mark returned' }));
        throw new Error(error.error || 'Failed to mark returned');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['active-exits'] });
    },
  });

  const filteredExits = exits?.filter((exit: any) => {
    if (statusFilter === 'all') return true;
    return exit.status === statusFilter;
  }) || [];

  const approvedCount = exits?.filter((e: any) => e.status === 'approved').length || 0;
  const overdueCount = exits?.filter((e: any) => e.status === 'overdue').length || 0;

  const getDelayColor = (delayMinutes: number) => {
    if (delayMinutes === 0) return 'text-green-600';
    if (delayMinutes < 10) return 'text-yellow-600';
    if (delayMinutes < 15) return 'text-orange-600';
    return 'text-red-600';
  };

  const getDelayBg = (delayMinutes: number) => {
    if (delayMinutes === 0) return 'bg-green-50 border-green-200';
    if (delayMinutes < 10) return 'bg-yellow-50 border-yellow-200';
    if (delayMinutes < 15) return 'bg-orange-50 border-orange-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {language === 'ar' ? 'الخروج النشط' : 'Active Exits'}
            </h1>
            <p className="text-slate-600 mt-1">
              {language === 'ar' 
                ? `${filteredExits.length} خروج نشط`
                : `${filteredExits.length} active exits`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => refetch()}>
              {language === 'ar' ? 'تحديث' : 'Refresh'}
            </Button>
            <Button variant="outline" onClick={() => router.push('/dashboard/student-affairs')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'عودة' : 'Back'}
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border-2 border-slate-200 p-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <LogOut className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">
                  {language === 'ar' ? 'إجمالي النشط' : 'Total Active'}
                </p>
                <p className="text-2xl font-bold text-slate-800">{exits?.length || 0}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl border-2 border-green-200 p-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">
                  {language === 'ar' ? 'معتمد' : 'Approved'}
                </p>
                <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl border-2 border-red-200 p-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">
                  {language === 'ar' ? 'متأخر' : 'Overdue'}
                </p>
                <p className="text-2xl font-bold text-red-600">{overdueCount}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex gap-2">
            <Button
              variant={statusFilter === 'all' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('all')}
            >
              {language === 'ar' ? 'الكل' : 'All'}
            </Button>
            <Button
              variant={statusFilter === 'approved' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('approved')}
            >
              {language === 'ar' ? 'معتمد' : 'Approved'}
            </Button>
            <Button
              variant={statusFilter === 'overdue' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('overdue')}
            >
              {language === 'ar' ? 'متأخر' : 'Overdue'}
            </Button>
          </div>
        </div>

        {/* Exits List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : filteredExits.length > 0 ? (
          <div className="space-y-4">
            {filteredExits.map((exit: any, index: number) => (
              <ExitCard
                key={exit.id}
                exit={exit}
                index={index}
                language={language}
                onMarkReturned={() => markReturnedMutation.mutate(exit.id)}
                isMarking={markReturnedMutation.isPending}
                getDelayColor={getDelayColor}
                getDelayBg={getDelayBg}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <LogOut className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-600">
              {language === 'ar' ? 'لا توجد خروج نشط' : 'No active exits'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function ExitCard({ 
  exit, 
  index, 
  language, 
  onMarkReturned, 
  isMarking,
  getDelayColor,
  getDelayBg,
}: any) {
  const student = exit.students;
  const teacher = exit.requested_by_user;
  const destination = exit.destination;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`bg-white rounded-2xl border-2 p-6 ${getDelayBg(exit.delay_minutes)}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white font-bold text-xl">
            {(language === 'ar' ? student.full_name_ar : student.full_name_en).charAt(0)}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              {language === 'ar' ? student.full_name_ar : student.full_name_en}
            </h3>
            <p className="text-sm text-slate-600">
              {student.grade} - {student.section}
            </p>
          </div>
        </div>

        {exit.is_overdue && (
          <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm font-semibold">
            {language === 'ar' ? 'متأخر' : 'Overdue'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <MapPin className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {language === 'ar' ? destination?.name_ar : destination?.name_en}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <User className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {language === 'ar' ? teacher?.full_name_ar : teacher?.full_name_en}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {language === 'ar' ? 'الخروج: ' : 'Exit: '}
            {new Date(exit.requested_at).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {language === 'ar' ? 'العودة المتوقعة: ' : 'Expected: '}
            {new Date(exit.expected_return_at).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
      </div>

      {exit.delay_minutes > 0 && (
        <div className={`p-3 rounded-xl mb-4 ${getDelayBg(exit.delay_minutes)}`}>
          <div className="flex items-center gap-2">
            <AlertTriangle className={`w-5 h-5 ${getDelayColor(exit.delay_minutes)}`} />
            <span className={`font-semibold ${getDelayColor(exit.delay_minutes)}`}>
              {language === 'ar' 
                ? `تأخر ${exit.delay_minutes} دقيقة`
                : `${exit.delay_minutes} minutes late`}
            </span>
          </div>
        </div>
      )}

      {exit.health_card_applied && (
        <div className="flex items-center gap-2 text-sm text-purple-700 mb-4">
          <Heart className="w-4 h-4" />
          <span className="font-semibold">
            {language === 'ar' ? 'بطاقة صحية مطبقة' : 'Health card applied'}
          </span>
        </div>
      )}

      <div className="flex gap-2">
        <Button
          onClick={onMarkReturned}
          disabled={isMarking}
          className="flex-1 bg-green-600 hover:bg-green-700"
        >
          <CheckCircle2 className="w-4 h-4 mr-2" />
          {language === 'ar' ? 'تأكيد العودة' : 'Mark Returned'}
        </Button>
        <Button
          variant="outline"
          onClick={() => window.open(`/dashboard/student-affairs/profile/${student.id}`, '_blank')}
        >
          {language === 'ar' ? 'الملف' : 'Profile'}
        </Button>
      </div>
    </motion.div>
  );
}
