'use client';

import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { motion } from 'framer-motion';
import { LogOut, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useTranslation } from '@/lib/i18n';
interface ExitRequest {
  id: string;
  student_id: number;
  status: string;
  expected_return_at: string;
  requested_at: string;
  student: {
    full_name_ar: string;
    full_name_en: string;
    grade: number;
    section: string;
  };
  exit_destinations: {
    name_ar: string;
    name_en: string;
  };
}

interface ActiveExitsComponentProps {
  schoolId: string;
  isRTL?: boolean;
}

export function ActiveExitsComponent({
  schoolId,
  isRTL = true
}: ActiveExitsComponentProps) {
  const { t, language } = useTranslation();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every second for real-time countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch active exits
  const { data: exits = [], isLoading } = useQuery<ExitRequest[]>({
    queryKey: ['student-affairs-active-exits', schoolId],
    queryFn: async () => {
      if (!schoolId) return [];
      
      const supabase = createClient();
      
      const { data, error } = await supabase
        .from('exit_requests')
        .select(`
          id,
          student_id,
          status,
          expected_return_at,
          requested_at,
          students!inner(
            full_name_ar,
            full_name_en,
            grade,
            section
          ),
          exit_destinations!inner(
            name_ar,
            name_en
          )
        `)
        .eq('school_id', schoolId)
        .in('status', ['approved', 'outside', 'overdue'])
        .order('expected_return_at', { ascending: true });
      
      if (error) throw error;
      
      return (data || []).map(exit => ({
        ...exit,
        student: Array.isArray(exit.students) ? exit.students[0] : exit.students,
        exit_destinations: Array.isArray(exit.exit_destinations) ? exit.exit_destinations[0] : exit.exit_destinations,
      })) as ExitRequest[];
    },
    refetchInterval: 10000, // Refresh every 10 seconds
    enabled: !!schoolId,
  });

  // Calculate remaining time and lateness
  const calculateTimeInfo = (expectedReturn: string) => {
    const expected = new Date(expectedReturn);
    const diffMs = expected.getTime() - currentTime.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);
    
    const isLate = diffMinutes < 0;
    const absMinutes = Math.abs(diffMinutes);
    
    return {
      isLate,
      minutes: absMinutes,
      severity: isLate ? (absMinutes > 30 ? 'critical' : absMinutes > 10 ? 'high' : 'medium') : 'normal',
    };
  };

  // Split exits into active (on time) and late
  const activeExits = exits.filter(exit => {
    const timeInfo = calculateTimeInfo(exit.expected_return_at);
    return !timeInfo.isLate;
  });

  const lateExits = exits
    .filter(exit => {
      const timeInfo = calculateTimeInfo(exit.expected_return_at);
      return timeInfo.isLate;
    })
    .sort((a, b) => {
      // Sort by lateness: most late first
      const aTime = calculateTimeInfo(a.expected_return_at);
      const bTime = calculateTimeInfo(b.expected_return_at);
      return bTime.minutes - aTime.minutes;
    });

  // Filter late exits: show critical/high at top, hide medium (< 20 min) at bottom
  const criticalLateExits = lateExits.filter(exit => {
    const timeInfo = calculateTimeInfo(exit.expected_return_at);
    return timeInfo.severity === 'critical' || timeInfo.severity === 'high';
  });

  const minorLateExits = lateExits.filter(exit => {
    const timeInfo = calculateTimeInfo(exit.expected_return_at);
    return timeInfo.severity === 'medium';
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-8 shadow-sm border-2 border-slate-200">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3" />
          <div className="h-20 bg-slate-200 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border-2 border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b-2 border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
            <LogOut className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {t.exits.active_exits}
            </h2>
            <p className="text-sm text-slate-600">
              {exits.length > 0 
                ? t.exits.students_outside_now
                : t.exits.no_students_outside_now
              }
            </p>
          </div>
        </div>
      </div>

      {/* Content Grid: Active Exits (Left) | Late Returns (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        {/* Active Exits - Students with remaining time */}
        <div className="p-6">
          <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            {t.exits.on_time}
            <span className="text-xs text-slate-500">({activeExits.length})</span>
          </h3>
          
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {activeExits.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm">{t.exits.no_students}</p>
              </div>
            ) : (
              activeExits.map((exit) => {
                const timeInfo = calculateTimeInfo(exit.expected_return_at);
                const nameParts = exit.student.full_name_ar.split(' ');
                const initials = nameParts.length >= 2 
                  ? `${nameParts[0][0]}${nameParts[1][0]}` 
                  : nameParts[0].substring(0, 2);

                return (
                  <motion.div
                    key={exit.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-green-50/50 border border-green-200 rounded-xl hover:shadow-md transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg flex-shrink-0">
                        <span className="text-white font-bold text-sm">{initials}</span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-900 text-sm mb-1">
                          {exit.student.full_name_ar}
                        </h4>
                        <p className="text-xs text-slate-600 mb-2">
                          {t.exits.grade} {exit.student.grade}/{exit.student.section} • {exit.exit_destinations.name_ar}
                        </p>
                        
                        <div className="flex items-center gap-2 text-xs">
                          <Clock className="w-3 h-3 text-green-600" />
                          <span className="font-semibold text-green-700">
                            {timeInfo.minutes} {t.exits.min_remaining}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Late Returns - Students who are late */}
        <div className="p-6">
          <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            {t.exits.late_returns}
            <span className="text-xs text-slate-500">({lateExits.length})</span>
          </h3>
          
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {lateExits.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm">{t.exits.no_late_returns}</p>
              </div>
            ) : (
              <>
                {/* Critical/High Late (> 10 min) - Show at top */}
                {criticalLateExits.map((exit) => {
                  const timeInfo = calculateTimeInfo(exit.expected_return_at);
                  const nameParts = exit.student.full_name_ar.split(' ');
                  const initials = nameParts.length >= 2 
                    ? `${nameParts[0][0]}${nameParts[1][0]}` 
                    : nameParts[0].substring(0, 2);

                  const severityColors: Record<string, string> = {
                    critical: 'bg-red-100 border-red-300',
                    high: 'bg-orange-100 border-orange-300',
                    medium: 'bg-yellow-100 border-yellow-300',
                    normal: 'bg-green-100 border-green-300',
                  };

                  const severityTextColors: Record<string, string> = {
                    critical: 'text-red-700',
                    high: 'text-orange-700',
                    medium: 'text-yellow-700',
                    normal: 'text-green-700',
                  };

                  return (
                    <motion.div
                      key={exit.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 border rounded-xl hover:shadow-md transition-all ${severityColors[timeInfo.severity]}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg flex-shrink-0">
                          <span className="text-white font-bold text-sm">{initials}</span>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-slate-900 text-sm mb-1">
                            {exit.student.full_name_ar}
                          </h4>
                          <p className="text-xs text-slate-600 mb-2">
                            {t.exits.grade} {exit.student.grade}/{exit.student.section} • {exit.exit_destinations.name_ar}
                          </p>
                          
                          <div className="flex items-center gap-2 text-xs">
                            <AlertTriangle className={`w-3 h-3 ${severityTextColors[timeInfo.severity]}`} />
                            <span className={`font-semibold ${severityTextColors[timeInfo.severity]}`}>
                              {timeInfo.minutes} {t.exits.min_late}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {/* Minor Late (< 20 min) - Show at bottom with less emphasis */}
                {minorLateExits.length > 0 && (
                  <div className="pt-4 border-t border-slate-200">
                    <p className="text-xs text-slate-500 mb-3">
                      {t.exits.minor_delays_20_min}
                    </p>
                    {minorLateExits.map((exit) => {
                      const timeInfo = calculateTimeInfo(exit.expected_return_at);
                      const nameParts = exit.student.full_name_ar.split(' ');
                      const initials = nameParts.length >= 2 
                        ? `${nameParts[0][0]}${nameParts[1][0]}` 
                        : nameParts[0].substring(0, 2);

                      return (
                        <motion.div
                          key={exit.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-3 bg-yellow-50/50 border border-yellow-200 rounded-lg hover:shadow-sm transition-all mb-2"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center shadow flex-shrink-0">
                              <span className="text-white font-bold text-xs">{initials}</span>
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-slate-900 text-xs">
                                {exit.student.full_name_ar}
                              </h4>
                              <p className="text-[10px] text-slate-500">
                                {timeInfo.minutes} {t.exits.min_late}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
