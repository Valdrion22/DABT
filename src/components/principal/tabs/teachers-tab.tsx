/**
 * Teachers Tab - Principal Dashboard
 * 
 * Monitor teacher performance and manage schedules
 * Premium iOS 17-inspired design with real API integration
 * 
 * @version 2.0.0
 */

'use client';

import { memo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Calendar,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  Clock,
  Users,
  X,
  TrendingUp,
  TrendingDown,
  Activity,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/use-language';
import { useAuth } from '@/lib/contexts/auth-context';
import { createClient } from '@/lib/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { TeacherReplacementModal } from '@/components/principal/modals/teacher-replacement-modal';
import { useTranslation, useLanguage } from '@/lib/i18n-stub';

// Optimized Teacher type for direct Supabase queries
interface Teacher {
  id: number;
  name: string;
  nameAr: string;
  subject: string;
  subjectAr: string;
  grade: string;
  attendanceRate: number;
  exitApprovals: number;
  behaviorReports: number;
  responseTime: number;
  currentClass?: string;
  studentsOut: number;
  alerts: number;
}

export const TeachersTab = memo(function TeachersTab() {
  const { t } = useLanguage();
  const { session } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [showSchedule, setShowSchedule] = useState(false);
  const [showReplacementModal, setShowReplacementModal] = useState(false);
  const [selectedPeriod, _setSelectedPeriod] = useState<any>(null);

  // Optimized Supabase query with React Query caching
  const { data: teachers = [], isLoading } = useQuery({
    queryKey: ['teachers', session?.schoolId],
    queryFn: async () => {
      if (!session?.schoolId) return [];
      
      const supabase = createClient();
      const now = new Date().toISOString();
      const today = new Date().toISOString().split('T')[0];
      
      // Fetch teachers with aggregated metrics in a single query
      const { data: teachersData, error: teachersDataError } = await supabase.from('users')
        .select(`
          id,
          full_name_en,
          full_name_ar,
          subject,
          subject_ar,
          grade
        `)
        .eq('school_id', session.schoolId)
        .eq('role', 'teacher')
        .eq('is_active', true)
        .order('full_name_en')
        .limit(100);

      if (teachersDataError) {
        console.error('Error fetching teachers:', teachersDataError);
        return [];
      }

      if (!teachersData || teachersData.length === 0) return [];

      // Fetch exit requests for all teachers (for metrics calculation)
      const teacherIds = teachersData.map((t: any) => t.id);
      const { data: exitsData, error: exitsDataError } = await supabase.from('exit_requests')
        .select('id, teacher_id, status, requested_at, approved_at, returned_at, expected_return_at')
        .eq('school_id', session.schoolId)
        .in('teacher_id', teacherIds)
        .gte('requested_at', `${today}T00:00:00`)
        .limit(1000);

      // Fetch behavior incidents reported by teachers
      const { data: behaviorsData, error: behaviorsDataError } = await supabase.from('behavior_incidents')
        .select('id, reported_by')
        .eq('school_id', session.schoolId)
        .in('reported_by', teacherIds)
        .gte('incident_time', `${today}T00:00:00`)
        .limit(1000);

      // Process teachers with metrics
      const processedTeachers: Teacher[] = teachersData.map((teacher: any) => {
        const teacherExits = (exitsData as any[] || []).filter((e: any) => e.teacher_id === teacher.id);
        const teacherBehaviors = (behaviorsData as any[] || []).filter((b: any) => b.reported_by === teacher.id);
        
        // Calculate exit approvals
        const exitApprovals = teacherExits.filter((e: any) => e.status === 'approved').length;
        
        // Calculate behavior reports
        const behaviorReports = teacherBehaviors.length;
        
        // Calculate average response time (time to approve exits)
        const responseTimes = teacherExits
          .filter((e: any) => e.approved_at && e.requested_at)
          .map((e: any) => {
            const requested = new Date(e.requested_at).getTime();
            const approved = new Date(e.approved_at!).getTime();
            return (approved - requested) / 60000; // minutes
          });
        const responseTime = responseTimes.length > 0
          ? Math.round(responseTimes.reduce((a: number, b: number) => a + b, 0) / responseTimes.length)
          : 0;
        
        // Calculate students currently out
        const studentsOut = teacherExits.filter((e: any) => 
          e.status === 'approved' && 
          (!e.returned_at || new Date(e.returned_at) > new Date(now))
        ).length;
        
        return {
          id: teacher.id,
          name: teacher.full_name_en,
          nameAr: teacher.full_name_ar,
          subject: teacher.subject || 'General',
          subjectAr: teacher.subject_ar || 'عام',
          grade: teacher.grade || 'Multiple',
          attendanceRate: 95.0, // Placeholder - would need attendance data
          exitApprovals,
          behaviorReports,
          responseTime,
          studentsOut,
          alerts: 0, // Placeholder
        };
      });

      return processedTeachers;
    },
    enabled: !!session?.schoolId,
    staleTime: 30000, // Cache for 30 seconds
    refetchInterval: 60000, // Auto-refresh every minute
  });

  // Filter teachers by search
  const filteredTeachers = teachers.filter(teacher => 
    teacher.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    teacher.nameAr.includes(searchQuery) ||
    teacher.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get performance indicator
  const getPerformanceIndicator = (teacher: Teacher) => {
    const score = teacher.attendanceRate;
    if (score >= 95) return { color: 'text-green-600', bg: 'bg-green-100', label: t('teachers.excellent', 'teachers.excellent'), icon: TrendingUp };
    if (score >= 85) return { color: 'text-blue-600', bg: 'bg-blue-100', label: t('teachers.good', 'teachers.good'), icon: CheckCircle };
    if (score >= 75) return { color: 'text-orange-600', bg: 'bg-orange-100', label: t('teachers.fair', 'teachers.fair'), icon: AlertCircle };
    return { color: 'text-red-600', bg: 'bg-red-100', label: t('teachers.needsAttention', 'teachers.needsAttention'), icon: TrendingDown };
  };

  // Handle send message (optimized)
  const handleSendMessage = async (teacher: Teacher) => {
    try {
      const supabase = createClient();
      
      // Create a notification record (assuming you have a notifications table)
      const { error } = await supabase
        .from('notifications')
        .insert({
          user_id: teacher.id,
          title: 'Message from Principal',
          message: 'You have a new message from the principal',
          type: 'alert',
          created_at: new Date().toISOString(),
        } as any);

      if (error) {
        console.error('Failed to send message:', error);
        // Show error notification to user
      } else {
        // Show success notification
        console.log('Message sent successfully to', teacher.name);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <motion.div
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-slate-600 font-semibold">{t('teachers.loadingTeachers', 'teachers.loadingTeachers')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{t('teachers.teacherManagement', 'teachers.teacherManagement')}</h2>
          <p className="text-sm text-slate-500 mt-1">{t('teachers.monitorPerformance', 'teachers.monitorPerformance')}</p>
        </div>

        {/* Search Bar */}
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('teachers.searchTeachers', 'teachers.searchTeachers')}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
            />
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-semibold text-blue-600 uppercase">{t('teachers.totalTeachers', 'teachers.totalTeachers')}</span>
            </div>
            <p className="text-2xl font-bold text-blue-900">{teachers.length}</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-xs font-semibold text-green-600 uppercase">{t('teachers.activeNow', 'teachers.activeNow')}</span>
            </div>
            <p className="text-2xl font-bold text-green-900">
              {teachers.filter(t => t.currentClass).length}
            </p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-orange-600" />
              <span className="text-xs font-semibold text-orange-600 uppercase">{t('teachers.needsReview', 'teachers.needsReview')}</span>
            </div>
            <p className="text-2xl font-bold text-orange-900">
              {teachers.filter(t => t.attendanceRate < 85).length}
            </p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-purple-50 to-violet-50 border border-purple-100">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-purple-600" />
              <span className="text-xs font-semibold text-purple-600 uppercase">{t('teachers.avgResponse', 'teachers.avgResponse')}</span>
            </div>
            <p className="text-2xl font-bold text-purple-900">
              {Math.round(teachers.reduce((acc, t) => acc + t.responseTime, 0) / teachers.length)}m
            </p>
          </div>
        </div>
      </div>

      {/* Teacher Cards Grid */}
      {filteredTeachers.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <Users className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">{t('teachers.noTeachersFound', 'teachers.noTeachersFound')}</h3>
          <p className="text-slate-500">{t('teachers.tryAdjustingSearch', 'teachers.tryAdjustingSearch')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredTeachers.map((teacher) => {
              const performance = getPerformanceIndicator(teacher);
              const PerformanceIcon = performance.icon;
              
              return (
                <motion.div
                  key={teacher.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="group relative overflow-hidden p-5 bg-white rounded-[20px] border border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-900 truncate mb-1">{teacher.name}</h3>
                      <p className="text-sm text-slate-500 truncate" dir="rtl">{teacher.nameAr}</p>
                    </div>
                    <div className={cn("p-2 rounded-lg", performance.bg)}>
                      <PerformanceIcon className={cn("w-4 h-4", performance.color)} />
                    </div>
                  </div>

                  {/* Subject & Grade */}
                  <div className="flex items-center gap-2 mb-4">
                    <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-semibold">
                      {teacher.subject}
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                      {teacher.grade}
                    </span>
                  </div>

                  {/* Metrics */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">{t('teachers.attendanceRate', 'teachers.attendanceRate')}</span>
                      </div>
                      <span className={cn("font-bold", performance.color)}>
                        {teacher.attendanceRate.toFixed(1)}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">{t('teachers.exitApprovals', 'teachers.exitApprovals')}</span>
                      </div>
                      <span className="font-semibold text-slate-900">{teacher.exitApprovals}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">{t('teachers.behaviorReports', 'teachers.behaviorReports')}</span>
                      </div>
                      <span className="font-semibold text-slate-900">{teacher.behaviorReports}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">{t('teachers.responseTime', 'teachers.responseTime')}</span>
                      </div>
                      <span className="font-semibold text-slate-900">{teacher.responseTime}m</span>
                    </div>
                  </div>

                  {/* Current Status */}
                  {teacher.currentClass && (
                    <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                          <span className="text-sm font-semibold text-green-900">{t('teachers.teachingNow', 'teachers.teachingNow')}</span>
                        </div>
                        <span className="text-sm font-bold text-green-700">{teacher.currentClass}</span>
                      </div>
                      {teacher.studentsOut > 0 && (
                        <p className="text-xs text-green-600 mt-1">
                          {teacher.studentsOut} {teacher.studentsOut > 1 ? t('teachers.studentsOut', 'teachers.studentsOut') : t('teachers.studentOut', 'teachers.studentOut')}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => handleSendMessage(teacher)}
                      className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors text-sm font-semibold"
                    >
                      <MessageSquare className="w-4 h-4" />
                      {t('teachers.message', 'teachers.message')}
                    </button>
                    <button
                      onClick={() => {
                        setSelectedTeacher(teacher);
                        setShowSchedule(true);
                      }}
                      className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-purple-100 text-purple-700 hover:bg-purple-200 transition-colors text-sm font-semibold"
                    >
                      <Calendar className="w-4 h-4" />
                      {t('teachers.schedule.title', 'teachers.schedule.title')}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Schedule Modal */}
      <AnimatePresence>
        {showSchedule && selectedTeacher && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowSchedule(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{selectedTeacher.name}</h3>
                  <p className="text-sm text-slate-500 mt-1">{t('teachers.todaySchedule', 'teachers.todaySchedule')}</p>
                </div>
                <button
                  onClick={() => setShowSchedule(false)}
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Schedule Content */}
              <div className="p-6">
                <div className="text-center py-12 text-slate-400">
                  <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>{t('teachers.scheduleDataLoading', 'teachers.scheduleDataLoading')}</p>
                  <p className="text-sm mt-2">{t('teachers.teacherId', 'teachers.teacherId')}: {selectedTeacher.id}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Teacher Replacement Modal */}
      <TeacherReplacementModal
        isOpen={showReplacementModal}
        onClose={() => setShowReplacementModal(false)}
        period={selectedPeriod}
        date={new Date()}
        onConfirm={(data: any) => {
          console.log('Replacement confirmed:', data);
          setShowReplacementModal(false);
        }}
      />
    </div>
  );
});
