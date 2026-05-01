'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Clock, AlertTriangle, CheckCircle2, User, MapPin, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LateReturnAlertsProps {
  schoolId: string;
  isRTL: boolean;
}

export function LateReturnAlerts({ schoolId, isRTL }: LateReturnAlertsProps) {
  const queryClient = useQueryClient();

  const { data: alerts, isLoading } = useQuery({
    queryKey: ['late-return-alerts', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/student-affairs/late-returns');
      if (!response.ok) throw new Error('Failed to fetch late returns');
      const result = await response.json();
      return result.data;
    },
    refetchInterval: 30000,
  });

  const resolveMutation = useMutation({
    mutationFn: async (exitId: string) => {
      const response = await fetch(`/api/exits/${exitId}/return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method: 'manual_button', verification_method: 'manual_button' }),
      });
      if (!response.ok) throw new Error('Failed to resolve');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['late-return-alerts'] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const urgentAlerts = alerts?.filter((a: any) => a.delay_minutes >= 15) || [];
  const extendedAlerts = alerts?.filter((a: any) => a.delay_minutes >= 10 && a.delay_minutes < 15) || [];
  const noticeAlerts = alerts?.filter((a: any) => a.delay_minutes < 10) || [];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border-2 border-red-200 p-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">
                {isRTL ? 'متابعة عاجلة' : 'Urgent Follow-up'}
              </p>
              <p className="text-2xl font-bold text-red-600">{urgentAlerts.length}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border-2 border-orange-200 p-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">
                {isRTL ? 'تأخير ممتد' : 'Extended Delay'}
              </p>
              <p className="text-2xl font-bold text-orange-600">{extendedAlerts.length}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl border-2 border-yellow-200 p-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">
                {isRTL ? 'إشعار تأخير' : 'Late Notice'}
              </p>
              <p className="text-2xl font-bold text-yellow-600">{noticeAlerts.length}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Urgent Alerts */}
      {urgentAlerts.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-red-900">
            {isRTL ? 'متابعة عاجلة (15+ دقيقة)' : 'Urgent Follow-up (15+ minutes)'}
          </h2>
          {urgentAlerts.map((alert: any, index: number) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              index={index}
              level="urgent"
              isRTL={isRTL}
              onResolve={() => resolveMutation.mutate(alert.id)}
              isResolving={resolveMutation.isPending}
            />
          ))}
        </div>
      )}

      {/* Extended Alerts */}
      {extendedAlerts.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-orange-900">
            {isRTL ? 'تأخير ممتد (10-15 دقيقة)' : 'Extended Delay (10-15 minutes)'}
          </h2>
          {extendedAlerts.map((alert: any, index: number) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              index={index}
              level="extended"
              isRTL={isRTL}
              onResolve={() => resolveMutation.mutate(alert.id)}
              isResolving={resolveMutation.isPending}
            />
          ))}
        </div>
      )}

      {/* Notice Alerts */}
      {noticeAlerts.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-yellow-900">
            {isRTL ? 'إشعار تأخير (<10 دقائق)' : 'Late Notice (<10 minutes)'}
          </h2>
          {noticeAlerts.map((alert: any, index: number) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              index={index}
              level="notice"
              isRTL={isRTL}
              onResolve={() => resolveMutation.mutate(alert.id)}
              isResolving={resolveMutation.isPending}
            />
          ))}
        </div>
      )}

      {alerts && alerts.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-green-500" />
          <p className="text-slate-600">
            {isRTL ? 'لا توجد تنبيهات تأخير' : 'No late return alerts'}
          </p>
        </div>
      )}
    </div>
  );
}

function AlertCard({ alert, index, level, isRTL, onResolve, isResolving }: any) {
  const student = alert.students;
  const teacher = alert.requested_by_user;
  const destination = alert.destination;

  const levelColors = {
    urgent: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700' },
    extended: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
    notice: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700' },
  };

  const colors = levelColors[level as keyof typeof levelColors];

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
            {(isRTL ? student.full_name_ar : student.full_name_en).charAt(0)}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              {isRTL ? student.full_name_ar : student.full_name_en}
            </h3>
            <p className="text-sm text-slate-600">
              {student.grade} - {student.section}
            </p>
          </div>
        </div>

        <div className={`px-4 py-2 rounded-full ${colors.bg} ${colors.text} font-bold`}>
          {alert.delay_minutes} {isRTL ? 'دقيقة' : 'min'}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <MapPin className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {isRTL ? destination?.name_ar : destination?.name_en}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <User className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {isRTL ? teacher?.full_name_ar : teacher?.full_name_en}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {isRTL ? 'الخروج: ' : 'Exit: '}
            {new Date(alert.requested_at).toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {isRTL ? 'المتوقع: ' : 'Expected: '}
            {new Date(alert.expected_return_at).toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
      </div>

      {alert.health_card_applied && (
        <div className="flex items-center gap-2 text-sm text-purple-700 mb-4">
          <Heart className="w-4 h-4" />
          <span className="font-semibold">
            {isRTL ? 'بطاقة صحية مطبقة' : 'Health card applied'}
          </span>
        </div>
      )}

      <div className="flex gap-2">
        <Button
          onClick={onResolve}
          disabled={isResolving}
          className="flex-1 bg-green-600 hover:bg-green-700"
        >
          <CheckCircle2 className="w-4 h-4 mr-2" />
          {isRTL ? 'حل' : 'Resolve'}
        </Button>
        <Button
          variant="outline"
          onClick={() => window.open(`/dashboard/student-affairs/profile/${student.id}`, '_blank')}
        >
          {isRTL ? 'الملف' : 'Profile'}
        </Button>
      </div>
    </motion.div>
  );
}
