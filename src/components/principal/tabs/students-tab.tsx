/**
 * Students Tab - Principal Dashboard
 * 
 * Complete student search and profile system
 * Premium iOS 17-inspired design with real API integration
 * 
 * @version 2.0.0
 */

'use client';

import { memo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, 
  Clock,
  AlertTriangle,
  CheckCircle, 
  Download,
  X,
  Calendar,
  TrendingUp,
  TrendingDown,
  User, 
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/use-language';
import { useAuth } from '@/lib/contexts/auth-context';
import { createClient } from '@/lib/supabase/client';
import { useQuery } from '@tanstack/react-query';
import type { TimelineEvent } from '@/lib/services/principal-api.service';
import { useTranslation, useLanguage } from '@/lib/i18n-stub';

// Simplified Student type for fast loading
interface Student {
  id: number;
  name: string;
  nameAr: string;
  grade: string;
  section: string;
  studentId: string;
  attendance: 'present' | 'absent' | 'late';
  exitsToday: number;
  behaviorIncidents: number;
  riskScore: number;
  currentStatus: 'in-class' | 'out' | 'missing';
}

export const StudentsTab = memo(function StudentsTab() {
  const { t } = useLanguage();
  const { session } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<number | undefined>();
  const [selectedSection, setSelectedSection] = useState<string | undefined>();
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Clean API using new data layer
  const { data: rawStudents = [], isLoading } = useQuery({
    queryKey: ['students', 'search', session?.schoolId, debouncedSearch, selectedGrade, selectedSection],
    queryFn: async () => {
      if (!session?.schoolId) return [];
      
      const supabase = createClient();
      
      let query = supabase
        .from('students')
        .select('id, student_id_number, full_name_ar, full_name_en, grade, section, is_active')
        .eq('school_id', session.schoolId)
        .eq('is_active', true);
      
      if (selectedGrade) query = query.eq('grade', selectedGrade);
      if (selectedSection) query = query.eq('section', selectedSection);
      
      if (debouncedSearch && debouncedSearch.length >= 2) {
        query = query.or(
          `full_name_ar.ilike.%${debouncedSearch}%,full_name_en.ilike.%${debouncedSearch}%,student_id_number.ilike.%${debouncedSearch}%`
        );
      }
      
      const { data, error } = await query.order('full_name_ar').limit(100);
      if (error) throw error;
      
      return data;
    },
    enabled: !!session?.schoolId,
    staleTime: 30000,
  });

  // Transform to display format
  const students: Student[] = rawStudents.map((s: any) => ({
    id: s.id,
    name: s.full_name_en || s.full_name_ar,
    nameAr: s.full_name_ar,
    grade: s.grade.toString(),
    section: s.section,
    studentId: s.student_id_number || s.id.toString(),
    attendance: 'present',
    exitsToday: 0,
    behaviorIncidents: 0,
    riskScore: 0,
    currentStatus: 'in-class',
  }));

  // Timeline query (clean implementation)
  const { data: timeline = [], isLoading: isLoadingTimeline } = useQuery({
    queryKey: ['timeline', 'student', selectedStudent?.id],
    queryFn: async () => {
      if (!selectedStudent) return [];
      
      const supabase = createClient();
      const today = new Date().toISOString().split('T')[0];
      
      const { data: exits, error } = await supabase
        .from('exit_passes')
        .select(`
          id,
          requested_at,
          expected_return_at,
          returned_at,
          status,
          destinations (name_en, name_ar),
          destination_custom
        `)
        .eq('student_id', selectedStudent.id)
        .gte('requested_at', `${today}T00:00:00`)
        .lte('requested_at', `${today}T23:59:59`)
        .order('requested_at', { ascending: true })
        .limit(50);
      
      if (error) throw error;
      
      const timelineEvents: TimelineEvent[] = [];
      
      (exits || []).forEach((exit: any) => {
        timelineEvents.push({
          id: `exit-${exit.id}`,
          time: new Date(exit.requested_at).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          type: 'exit',
          description: `Left for ${exit.destinations?.name_en || exit.destination_custom || 'destination'}`,
          location: exit.destinations?.name_en || exit.destination_custom,
          status: 'normal',
        });
        
        if (exit.returned_at) {
          timelineEvents.push({
            id: `return-${exit.id}`,
            time: new Date(exit.returned_at).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }),
            type: 'return',
            description: 'Returned to class',
            status: 'normal',
          });
        }
      });
      
      return timelineEvents;
    },
    enabled: !!selectedStudent,
    staleTime: 10000,
  });

  const getRiskScoreColor = (score: number) => {
    if (score >= 70) return { bg: 'bg-red-100', text: 'text-red-700', bar: 'bg-red-500' };
    if (score >= 40) return { bg: 'bg-orange-100', text: 'text-orange-700', bar: 'bg-orange-500' };
    return { bg: 'bg-green-100', text: 'text-green-700', bar: 'bg-green-500' };
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in-class':
        return { bg: 'bg-green-100', text: 'text-green-700', label: t('students.inClass') };
      case 'out':
        return { bg: 'bg-orange-100', text: 'text-orange-700', label: t('students.out') };
      case 'missing':
        return { bg: 'bg-red-100', text: 'text-red-700', label: t('students.missing') };
      default:
        return { bg: 'bg-slate-100', text: 'text-slate-700', label: t('students.unknown') };
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{t('students.studentSearch')}</h2>
          <p className="text-sm text-slate-500 mt-1">{t('students.searchAndViewProfiles')}</p>
        </div>

        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('students.searchByNameOrId')}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none transition-all"
            />
          </div>
          
          <select
            value={selectedGrade || ''}
            onChange={(e) => setSelectedGrade(e.target.value ? Number(e.target.value) : undefined)}
            className="px-4 py-3 rounded-xl border border-slate-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none transition-all"
          >
            <option value="">{t('students.allGrades')}</option>
            {[7, 8, 9, 10, 11, 12].map(grade => (
              <option key={grade} value={grade}>{t('students.grade')} {grade}</option>
            ))}
          </select>
          
          <select
            value={selectedSection || ''}
            onChange={(e) => setSelectedSection(e.target.value || undefined)}
            className="px-4 py-3 rounded-xl border border-slate-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none transition-all"
          >
            <option value="">{t('students.allSections')}</option>
            {['A', 'B', 'C', 'D'].map(section => (
              <option key={section} value={section}>{t('students.section')} {section}</option>
            ))}
          </select>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-600">
            {isLoading ? t('students.searching') : `${students.length} ${students.length !== 1 ? t('students.studentsFound') : t('students.studentFound')}`}
          </p>
          {students.length > 0 && (
            <button className="text-sm font-semibold text-violet-600 hover:text-violet-800 flex items-center gap-1">
              <Download className="w-4 h-4" />
              {t('students.exportList')}
            </button>
          )}
        </div>
      </div>

      {/* Student Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-48 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : students.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <User className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">{t('students.noStudents')}</h3>
          <p className="text-slate-500">{t('students.noStudentsDescription')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {students.map((student) => {
              const riskColors = getRiskScoreColor(student.riskScore);
              const statusBadge = getStatusBadge(student.currentStatus);
              
              return (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="group relative overflow-hidden p-5 bg-white rounded-[20px] border border-slate-200 hover:border-violet-300 hover:shadow-lg transition-all duration-300 cursor-pointer"
                  onClick={() => setSelectedStudent(student)}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-900 truncate mb-1">{student.name}</h3>
                      <p className="text-sm text-slate-500" dir="rtl">{student.nameAr}</p>
                    </div>
                    <span className={cn("px-2 py-1 rounded-lg text-xs font-bold", statusBadge.bg, statusBadge.text)}>
                      {statusBadge.label}
                    </span>
                  </div>

                  {/* Student Info */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">{t('students.grade')}</span>
                      <span className="font-semibold text-slate-900">{student.grade}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">{t('students.fields.studentId')}</span>
                      <span className="font-mono text-slate-900">{student.studentId}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">{t('students.exitsToday')}</span>
                      <span className="font-semibold text-slate-900">{student.exitsToday}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">{t('students.behavior')}</span>
                      <span className="font-semibold text-slate-900">{student.behaviorIncidents}</span>
                    </div>
                  </div>

                  {/* Risk Score */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 font-medium">{t('students.riskScore')}</span>
                      <span className={cn("font-bold", riskColors.text)}>{student.riskScore}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${student.riskScore}%` }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className={cn("h-full rounded-full", riskColors.bar)}
                      />
                    </div>
                  </div>

                  {/* View Timeline Button */}
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <button className="w-full flex items-center justify-center gap-2 py-2 text-sm font-semibold text-violet-600 hover:text-violet-800 transition-colors">
                      <Calendar className="w-4 h-4" />
                      {t('students.viewTimeline')}
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Timeline Modal */}
      <AnimatePresence>
        {selectedStudent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedStudent(null)}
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
                  <h3 className="text-xl font-bold text-slate-900">{selectedStudent.name}</h3>
                  <p className="text-sm text-slate-500 mt-1">{t('students.todayTimeline')}</p>
                </div>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Timeline Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
                {isLoadingTimeline ? (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 rounded-full border-4 border-violet-200 border-t-violet-600 animate-spin mx-auto mb-4" />
                    <p className="text-slate-600">{t('students.loadingTimeline')}</p>
                  </div>
                ) : timeline.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                    <p className="text-slate-600">{t('students.noActivityToday')}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {timeline.map((event, idx) => (
                      <div key={event.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                            event.status === 'critical' && "bg-red-100 text-red-600",
                            event.status === 'warning' && "bg-orange-100 text-orange-600",
                            event.status === 'normal' && "bg-blue-100 text-blue-600"
                          )}>
                            <Clock className="w-5 h-5" />
                          </div>
                          {idx < timeline.length - 1 && (
                            <div className="w-0.5 flex-1 bg-slate-200 min-h-[40px]" />
                          )}
                        </div>
                        <div className="flex-1 pb-6">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-sm font-semibold text-slate-900">{event.time}</span>
                            <span className={cn(
                              "px-2 py-0.5 rounded-full text-xs font-bold",
                              event.status === 'critical' && "bg-red-100 text-red-700",
                              event.status === 'warning' && "bg-orange-100 text-orange-700",
                              event.status === 'normal' && "bg-blue-100 text-blue-700"
                            )}>
                              {event.type}
                            </span>
                          </div>
                          <p className="text-slate-700 font-medium">{event.description}</p>
                          {event.location && (
                            <p className="text-sm text-slate-500 mt-1">{event.location}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

interface StudentCardProps {
  student: Student;
  onViewTimeline: (student: Student) => void;
  onViewRecord: (student: Student) => void;
}

function StudentCard({ student, onViewTimeline, onViewRecord }: StudentCardProps) {
  const { language } = useLanguage();

  const getRiskColor = (score: number) => {
    if (score >= 70) return { bg: 'bg-red-100', text: 'text-red-700', label: 'High' };
    if (score >= 40) return { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Medium' };
    return { bg: 'bg-green-100', text: 'text-green-700', label: 'Low' };
  };

  const getStatusColor = (status: string) => {
    if (status === 'in-class') return 'bg-green-100 text-green-700';
    if (status === 'out') return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  const riskConfig = getRiskColor(student.riskScore);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg transition-all"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {language === 'ar' ? student.nameAr : student.name}
          </h3>
          <p className="text-sm text-slate-600">
            {student.grade} • ID: {student.studentId}
          </p>
        </div>
        <div className={cn('px-2.5 py-1 rounded-full text-xs font-semibold', getStatusColor(student.currentStatus))}>
          {student.currentStatus.replace('-', ' ')}
        </div>
      </div>

      {/* Today's Status */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Attendance</span>
          <span className={cn(
            'font-semibold',
            student.attendance === 'present' && 'text-green-600',
            student.attendance === 'late' && 'text-yellow-600',
            student.attendance === 'absent' && 'text-red-600'
          )}>
            {student.attendance === 'present' && '✅ Present'}
            {student.attendance === 'late' && '⏰ Late'}
            {student.attendance === 'absent' && '❌ Absent'}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Exits Today</span>
          <span className="font-semibold text-slate-900">{student.exitsToday}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Behavior Incidents</span>
          <span className={cn(
            'font-semibold',
            student.behaviorIncidents > 0 ? 'text-red-600' : 'text-slate-900'
          )}>
            {student.behaviorIncidents}
          </span>
        </div>
      </div>

      {/* Risk Score */}
      <div className={cn('p-3 rounded-lg mb-4', riskConfig.bg)}>
        <div className="flex items-center justify-between">
          <span className={cn('text-sm font-medium', riskConfig.text)}>
            Risk Score: {riskConfig.label}
          </span>
          <span className={cn('text-lg font-bold', riskConfig.text)}>
            {student.riskScore}/100
          </span>
        </div>
        <div className="mt-2 h-2 bg-white/50 rounded-full overflow-hidden">
          <div
            className={cn('h-full transition-all', riskConfig.text.replace('text-', 'bg-'))}
            style={{ width: `${student.riskScore}%` }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={() => onViewTimeline(student)}
          className="flex-1 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
        >
          Timeline
        </button>
        <button
          onClick={() => onViewRecord(student)}
          className="flex-1 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition-colors"
        >
          Full Record
        </button>
      </div>
    </motion.div>
  );
}

interface TimelineModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
  timeline: TimelineEvent[];
}

function TimelineModal({ isOpen, onClose, student, timeline }: TimelineModalProps) {
  const { language } = useLanguage();

  if (!isOpen) return null;

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'arrival': return CheckCircle;
      case 'class-entry': return CheckCircle;
      case 'exit': return TrendingUp;
      case 'return': return TrendingDown;
      case 'behavior': return AlertTriangle;
      case 'dismissal': return CheckCircle;
      default: return Clock;
    }
  };

  const getEventColor = (status: string) => {
    if (status === 'critical') return 'text-red-600 bg-red-50';
    if (status === 'warning') return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {language === 'ar' ? student.nameAr : student.name}
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Today&apos;s Timeline
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>
        </div>

        {/* Timeline */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-200" />

            {/* Events */}
            <div className="space-y-4">
              {timeline.map((event, _index) => {
                const Icon = getEventIcon(event.type);
                const colorClass = getEventColor(event.status);

                return (
                  <div key={event.id} className="relative flex gap-4">
                    {/* Icon */}
                    <div className={cn('relative z-10 w-12 h-12 rounded-full flex items-center justify-center', colorClass)}>
                      <Icon className="w-5 h-5" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 pb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-slate-900">
                          {event.time}
                        </span>
                        <span className="text-xs text-slate-500">•</span>
                        <span className="text-xs text-slate-500 capitalize">
                          {event.type.replace('-', ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700">
                        {event.description}
                      </p>
                      {event.location && (
                        <p className="text-xs text-slate-500 mt-1">
                          📍 {event.location}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 font-medium text-slate-700 transition-colors"
            >
              Close
            </button>
            <button
              className="px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 font-medium text-white transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
