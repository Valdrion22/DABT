'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { MapPin, Clock, AlertTriangle, User } from 'lucide-react';
import { motion } from 'framer-motion';

interface ActiveExitsMonitorProps {
  schoolId: string;
}

export function ActiveExitsMonitor({ schoolId }: ActiveExitsMonitorProps) {
  const { language } = useTranslation();

  const { data: activeExits, isLoading } = useQuery({
    queryKey: ['active-exits', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/student-affairs/active-exits');
      if (!response.ok) throw new Error('Failed to fetch active exits');
      const result = await response.json();
      return result.data;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const overdueExits = activeExits?.filter((exit: any) => exit.is_overdue) || [];
  const normalExits = activeExits?.filter((exit: any) => !exit.is_overdue) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            {language === 'ar' ? 'الخروجات النشطة' : 'Active Exits'}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {language === 'ar' 
              ? `${activeExits?.length || 0} طالب خارج المدرسة حالياً`
              : `${activeExits?.length || 0} students currently outside`}
          </p>
        </div>
      </div>

      {/* Overdue Exits */}
      {overdueExits.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h3 className="font-bold text-red-700">
              {language === 'ar' ? 'متأخرون عن العودة' : 'Late Returns'}
            </h3>
            <span className="px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
              {overdueExits.length}
            </span>
          </div>
          <div className="space-y-2">
            {overdueExits.map((exit: any, index: number) => (
              <ExitCard key={exit.id} exit={exit} index={index} isOverdue />
            ))}
          </div>
        </div>
      )}

      {/* Normal Exits */}
      {normalExits.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold text-slate-700">
            {language === 'ar' ? 'خروجات عادية' : 'Normal Exits'}
          </h3>
          <div className="space-y-2">
            {normalExits.map((exit: any, index: number) => (
              <ExitCard key={exit.id} exit={exit} index={index} />
            ))}
          </div>
        </div>
      )}

      {!activeExits || activeExits.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <MapPin className="w-12 h-12 mx-auto mb-4 text-slate-300" />
          <p className="text-slate-600">
            {language === 'ar' ? 'لا توجد خروجات نشطة' : 'No active exits'}
          </p>
        </div>
      ) : null}
    </div>
  );
}

function ExitCard({ exit, index, isOverdue = false }: { exit: any; index: number; isOverdue?: boolean }) {
  const { language } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`p-4 rounded-xl border-2 ${
        isOverdue 
          ? 'border-red-200 bg-red-50' 
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            isOverdue ? 'bg-red-100' : 'bg-purple-100'
          }`}>
            <User className={`w-5 h-5 ${isOverdue ? 'text-red-600' : 'text-purple-600'}`} />
          </div>
          <div>
            <h4 className="font-bold text-slate-800">
              {language === 'ar' ? exit.students.full_name_ar : exit.students.full_name_en}
            </h4>
            <p className="text-sm text-slate-600">
              {language === 'ar' ? `${exit.students.grade} - ${exit.students.section}` : `Grade ${exit.students.grade} - ${exit.students.section}`}
            </p>
          </div>
        </div>
        {isOverdue && (
          <span className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-semibold">
            {language === 'ar' ? `+${exit.delay_minutes} دقيقة` : `+${exit.delay_minutes} min`}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {language === 'ar' ? exit.destination?.name_ar : exit.destination?.name_en}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700">
            {new Date(exit.expected_return_at).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
      </div>

      {exit.requested_by_user && (
        <div className="mt-3 pt-3 border-t border-slate-200">
          <p className="text-xs text-slate-600">
            {language === 'ar' ? 'المعلم: ' : 'Teacher: '}
            {language === 'ar' ? exit.requested_by_user.full_name_ar : exit.requested_by_user.full_name_en}
          </p>
        </div>
      )}
    </motion.div>
  );
}
