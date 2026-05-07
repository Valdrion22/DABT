'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Flag, Clock, CheckCircle2, User, AlertTriangle, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n';

interface AdministrativeReferralsProps {
  schoolId: string;
}

export function AdministrativeReferrals({ schoolId }: AdministrativeReferralsProps) {
  const { language } = useTranslation();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data: referrals, isLoading } = useQuery({
    queryKey: ['administrative-referrals', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/student-affairs/referrals');
      if (!response.ok) throw new Error('Failed to fetch referrals');
      const result = await response.json();
      return result.data;
    },
    refetchInterval: 30000,
  });

  const markArrivedMutation = useMutation({
    mutationFn: async ({ referralId, method }: { referralId: string; method: 'scan' | 'manual' }) => {
      const response = await fetch(`/api/student-affairs/referrals/${referralId}/arrive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ arrival_method: method }),
      });
      if (!response.ok) throw new Error('Failed to mark arrived');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['administrative-referrals'] });
    },
  });

  const filteredReferrals = referrals?.filter((ref: any) => {
    if (statusFilter === 'all') return true;
    return ref.arrival_status === statusFilter;
  }) || [];

  const pendingCount = referrals?.filter((r: any) => r.arrival_status === 'pending').length || 0;
  const onTimeCount = referrals?.filter((r: any) => r.arrival_status === 'on_time').length || 0;
  const lateCount = referrals?.filter((r: any) => r.arrival_status === 'late').length || 0;
  const overdueCount = referrals?.filter((r: any) => r.arrival_status === 'overdue').length || 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border-2 border-blue-200 p-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">
                {language === 'ar' ? 'معلق' : 'Pending'}
              </p>
              <p className="text-2xl font-bold text-blue-600">{pendingCount}</p>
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
                {language === 'ar' ? 'في الوقت' : 'On Time'}
              </p>
              <p className="text-2xl font-bold text-green-600">{onTimeCount}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl border-2 border-orange-200 p-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">
                {language === 'ar' ? 'متأخر' : 'Late'}
              </p>
              <p className="text-2xl font-bold text-orange-600">{lateCount}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl border-2 border-red-200 p-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">
                {language === 'ar' ? 'متأخر جداً' : 'Overdue'}
              </p>
              <p className="text-2xl font-bold text-red-600">{overdueCount}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('all')}
          >
            {language === 'ar' ? 'الكل' : 'All'}
          </Button>
          <Button
            variant={statusFilter === 'pending' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('pending')}
          >
            {language === 'ar' ? 'معلق' : 'Pending'}
          </Button>
          <Button
            variant={statusFilter === 'late' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('late')}
          >
            {language === 'ar' ? 'متأخر' : 'Late'}
          </Button>
          <Button
            variant={statusFilter === 'overdue' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('overdue')}
          >
            {language === 'ar' ? 'متأخر جداً' : 'Overdue'}
          </Button>
        </div>
      </div>

      {/* Referrals List */}
      {filteredReferrals.length > 0 ? (
        <div className="space-y-4">
          {filteredReferrals.map((referral: any, index: number) => (
            <ReferralCard
              key={referral.id}
              referral={referral}
              index={index}
              language={language}
              onMarkArrived={(method) => markArrivedMutation.mutate({ referralId: referral.id, method })}
              isMarking={markArrivedMutation.isPending}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <Flag className="w-12 h-12 mx-auto mb-4 text-slate-300" />
          <p className="text-slate-600">
            {language === 'ar' ? 'لا توجد إحالات' : 'No referrals'}
          </p>
        </div>
      )}
    </div>
  );
}

function ReferralCard({ referral, index, language, onMarkArrived, isMarking }: {
  referral: any;
  index: number;
  language: string;
  onMarkArrived: (method: 'scan' | 'manual') => void;
  isMarking: boolean;
}) {
  const student = referral.students;
  const teacher = referral.referred_by_user;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' };
      case 'on_time':
        return { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700' };
      case 'late':
        return { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' };
      case 'overdue':
        return { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700' };
      default:
        return { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700' };
    }
  };

  const colors = getStatusColor(referral.arrival_status);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`${colors.bg} rounded-2xl border-2 ${colors.border} p-6`}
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

        <span className={`px-3 py-1 rounded-full ${colors.bg} ${colors.text} text-sm font-semibold`}>
          {referral.arrival_status.toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <User className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {language === 'ar' ? 'أحيل بواسطة: ' : 'Referred by: '}
            {language === 'ar' ? teacher?.full_name_ar : teacher?.full_name_en}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {language === 'ar' ? 'الإحالة: ' : 'Referred: '}
            {new Date(referral.referred_at).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {language === 'ar' ? 'الوصول المتوقع: ' : 'Expected: '}
            {new Date(referral.expected_arrival_at).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>

        {referral.delay_minutes > 0 && (
          <div className="flex items-center gap-2 text-sm">
            <AlertTriangle className={`w-4 h-4 ${colors.text}`} />
            <span className={`font-semibold ${colors.text}`}>
              {language === 'ar' 
                ? `تأخر ${referral.delay_minutes} دقيقة`
                : `${referral.delay_minutes} min late`}
            </span>
          </div>
        )}
      </div>

      {referral.reason && (
        <div className="p-3 rounded-xl bg-slate-100 mb-4">
          <p className="text-sm text-slate-700">
            <span className="font-semibold">{language === 'ar' ? 'السبب: ' : 'Reason: '}</span>
            {referral.reason}
          </p>
        </div>
      )}

      {referral.arrival_status === 'pending' && (
        <div className="flex gap-2">
          <Button
            onClick={() => onMarkArrived('scan')}
            disabled={isMarking}
            className="flex-1 bg-purple-600 hover:bg-purple-700"
          >
            <QrCode className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'مسح البطاقة' : 'Scan Card'}
          </Button>
          <Button
            onClick={() => onMarkArrived('manual')}
            disabled={isMarking}
            variant="outline"
            className="flex-1"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'وصل' : 'Arrived'}
          </Button>
        </div>
      )}

      {referral.arrival_status !== 'pending' && referral.arrived_at && (
        <div className="flex items-center gap-2 text-sm text-green-700">
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {language === 'ar' ? 'وصل في: ' : 'Arrived at: '}
            {new Date(referral.arrived_at).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
      )}
    </motion.div>
  );
}
