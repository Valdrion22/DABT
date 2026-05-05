'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Flag,
  Users,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Timer,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';

interface ReferralsClientProps {
  schoolId: string;
  userId: string;
  userRole: string;
}

export function ReferralsClient({
  const { t, language } = useLanguage();
  schoolId,
  userId,
  userRole,
}: ReferralsClientProps) {
  const router = useRouter();
  const { t, language } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedReferral, setSelectedReferral] = useState<any>(null);

  useUnifiedRealtime({ schoolId, userId, role: userRole });

  const { data: overview, isLoading } = useQuery({
    queryKey: ['referrals-overview', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/leadership/referrals');
      if (!response.ok) throw new Error('Failed to fetch');
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30s
  });

  const stats = overview || {
    totalToday: 0,
    waitingArrival: 0,
    overdueArrival: 0,
    pendingDecision: 0,
    resolved: 0,
    referrals: [],
  };

  // Confirm arrival mutation
  const confirmArrivalMutation = useMutation({
    mutationFn: async (referralId: string) => {
      const response = await fetch(`/api/referrals/${referralId}/confirm-arrival`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method: 'manual' }),
      });
      if (!response.ok) throw new Error('Failed to confirm arrival');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referrals-overview'] });
    },
  });

  // Record decision mutation
  const recordDecisionMutation = useMutation({
    mutationFn: async ({ referralId, decision }: { referralId: string; decision: string }) => {
      const response = await fetch(`/api/referrals/${referralId}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      if (!response.ok) throw new Error('Failed to record decision');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referrals-overview'] });
      setSelectedReferral(null);
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {language === 'ar' ? 'الإحالات الإدارية' : 'Administrative Referrals'}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                {language === 'ar'
                  ? `${stats.totalToday} إحالة اليوم`
                  : `${stats.totalToday} referrals today`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <Timer className="w-5 h-5 text-yellow-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'في الانتظار' : 'Waiting'}
              </p>
            </div>
            <p className="text-3xl font-bold text-yellow-900">{stats.waitingArrival}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'متأخر' : 'Overdue'}
              </p>
            </div>
            <p className="text-3xl font-bold text-orange-900">{stats.overdueArrival}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'قرار مطلوب' : 'Decision Needed'}
              </p>
            </div>
            <p className="text-3xl font-bold text-blue-900">{stats.pendingDecision}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'محلول' : 'Resolved'}
              </p>
            </div>
            <p className="text-3xl font-bold text-green-900">{stats.resolved}</p>
          </div>
        </div>

        {/* Referrals List */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            {language === 'ar' ? 'الإحالات اليوم' : "Today's Referrals"}
          </h2>

          {isLoading ? (
            <div className="text-center py-12 text-slate-500">
              {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
            </div>
          ) : stats.referrals.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              {language === 'ar' ? 'لا توجد إحالات اليوم' : 'No referrals today'}
            </div>
          ) : (
            <div className="space-y-3">
              {stats.referrals.map((referral: any) => {
                const isOverdue = referral.arrival_status === 'overdue';
                const needsDecision = referral.arrived_at && !referral.admin_decision;
                const isResolved = !!referral.admin_decision;

                return (
                  <motion.div
                    key={referral.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-xl transition-colors ${
                      isOverdue
                        ? 'bg-orange-50 border border-orange-200'
                        : needsDecision
                        ? 'bg-blue-50 border border-blue-200'
                        : isResolved
                        ? 'bg-green-50 border border-green-200'
                        : 'bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                        <Flag className="w-6 h-6 text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-semibold text-slate-900">
                              {language === 'ar'
                                ? referral.student_name_ar
                                : referral.student_name_en}
                            </p>
                            <p className="text-sm text-slate-600">
                              {referral.grade}
                              {referral.section} •{' '}
                              {language === 'ar'
                                ? referral.teacher_name_ar
                                : referral.teacher_name_en}
                            </p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              referral.severity_level === 'level_3'
                                ? 'bg-red-100 text-red-700'
                                : referral.severity_level === 'level_2'
                                ? 'bg-orange-100 text-orange-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            {language === 'ar' ? 'مستوى' : 'Level'}{' '}
                            {referral.severity_level.replace('level_', '')}
                          </span>
                        </div>

                        {referral.reason && (
                          <p className="text-sm text-slate-700 mb-3">{referral.reason}</p>
                        )}

                        <div className="flex items-center gap-4 text-xs text-slate-600 mb-3">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(referral.referred_at).toLocaleTimeString(
                              language === 'ar' ? 'ar-SA' : 'en-US',
                              { hour: '2-digit', minute: '2-digit' }
                            )}
                          </span>
                          {referral.arrived_at && (
                            <span className="flex items-center gap-1 text-green-600">
                              <CheckCircle2 className="w-3 h-3" />
                              {language === 'ar' ? 'وصل' : 'Arrived'}
                            </span>
                          )}
                          {isOverdue && referral.delay_minutes && (
                            <span className="flex items-center gap-1 text-orange-600">
                              <AlertTriangle className="w-3 h-3" />
                              {language === 'ar' ? 'تأخر' : 'Delayed'} {referral.delay_minutes}m
                            </span>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                          {!referral.arrived_at && (
                            <Button
                              size="sm"
                              onClick={() => confirmArrivalMutation.mutate(referral.id)}
                              disabled={confirmArrivalMutation.isPending}
                              className="bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
                            >
                              {confirmArrivalMutation.isPending
                                ? (language === 'ar' ? 'جاري التأكيد...' : 'Confirming...')
                                : (language === 'ar' ? 'تأكيد الوصول' : 'Confirm Arrival')}
                            </Button>
                          )}
                          {needsDecision && (
                            <Button
                              size="sm"
                              onClick={() => setSelectedReferral(referral)}
                              className="bg-blue-600 hover:bg-blue-700 text-white"
                            >
                              {language === 'ar' ? 'تسجيل القرار' : 'Record Decision'}
                            </Button>
                          )}
                          {isResolved && (
                            <span className="text-sm text-green-600 font-medium">
                              {language === 'ar' ? 'القرار:' : 'Decision:'}{' '}
                              {referral.admin_decision}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Decision Modal */}
      {selectedReferral && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6"
          >
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {language === 'ar' ? 'تسجيل القرار الإداري' : 'Record Administrative Decision'}
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              {language === 'ar' ? 'الطالب:' : 'Student:'}{' '}
              {language === 'ar'
                ? selectedReferral.student_name_ar
                : selectedReferral.student_name_en}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                recordDecisionMutation.mutate({
                  referralId: selectedReferral.id,
                  decision: formData.get('decision') as string,
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  {language === 'ar' ? 'القرار' : 'Decision'}
                </label>
                <textarea
                  name="decision"
                  required
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  placeholder={
                    language === 'ar'
                      ? 'اكتب القرار الإداري هنا...'
                      : 'Enter administrative decision...'
                  }
                />
              </div>
              <div className="flex gap-3">
                <Button
                  type="button"
                  onClick={() => setSelectedReferral(null)}
                  variant="outline"
                  className="flex-1"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </Button>
                <Button
                  type="submit"
                  disabled={recordDecisionMutation.isPending}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {recordDecisionMutation.isPending
                    ? language === 'ar'
                      ? 'جاري الحفظ...'
                      : 'Saving...'
                    : language === 'ar'
                    ? 'حفظ'
                    : 'Save'}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
