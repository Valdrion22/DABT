'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { X, Calendar, LogOut, AlertTriangle, Shield, Clock, CheckCircle2, User, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

interface UnifiedStudentTimelineProps {
  studentId: number;
  isOpen: boolean;
  onClose: () => void;
}

export function UnifiedStudentTimeline({ studentId, isOpen, onClose }: UnifiedStudentTimelineProps) {
  const { t, language } = useTranslation();
  const [activeTab, setActiveTab] = useState<'all' | 'attendance' | 'exits' | 'behavior' | 'cards'>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['student-timeline', studentId],
    queryFn: async () => {
      const response = await fetch(`/api/leadership/student-timeline/${studentId}`);
      if (!response.ok) throw new Error('Failed to fetch timeline');
      return response.json();
    },
    enabled: isOpen && !!studentId,
  });

  const student = data?.student;
  const timeline = data?.timeline || [];

  const filteredTimeline = activeTab === 'all' 
    ? timeline 
    : timeline.filter((item: any) => item.type === activeTab);

  const getIcon = (type: string) => {
    switch (type) {
      case 'attendance': return Calendar;
      case 'exits': return LogOut;
      case 'behavior': return AlertTriangle;
      case 'cards': return Shield;
      default: return Clock;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'attendance': return 'bg-green-100 text-green-700 border-green-200';
      case 'exits': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'behavior': return 'bg-red-100 text-red-700 border-red-200';
      case 'cards': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const tabs = [
    { id: 'all', label: language === 'ar' ? 'الكل' : 'All', count: timeline.length },
    { id: 'attendance', label: language === 'ar' ? 'الحضور' : 'Attendance', count: timeline.filter((t: any) => t.type === 'attendance').length },
    { id: 'exits', label: language === 'ar' ? 'الخروج' : 'Exits', count: timeline.filter((t: any) => t.type === 'exits').length },
    { id: 'behavior', label: language === 'ar' ? 'السلوك' : 'Behavior', count: timeline.filter((t: any) => t.type === 'behavior').length },
    { id: 'cards', label: language === 'ar' ? 'البطاقات' : 'Cards', count: timeline.filter((t: any) => t.type === 'cards').length },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-2xl font-bold">
                    {student?.full_name_en?.charAt(0) || 'S'}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                      {language === 'ar' ? student?.full_name_ar : student?.full_name_en}
                    </h2>
                    <p className="text-slate-600">
                      {student?.grade}{student?.section} • {language === 'ar' ? 'رقم الطالب' : 'ID'}: {student?.student_id_number}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="w-10 h-10 rounded-lg hover:bg-slate-100 flex items-center justify-center transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-4 gap-3">
                <div className="bg-green-50 rounded-xl p-3 border border-green-100">
                  <p className="text-xs text-green-700 mb-1">{language === 'ar' ? 'الحضور' : 'Attendance'}</p>
                  <p className="text-xl font-bold text-green-900">{data?.stats?.attendance_rate || 0}%</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                  <p className="text-xs text-blue-700 mb-1">{language === 'ar' ? 'الخروج' : 'Exits'}</p>
                  <p className="text-xl font-bold text-blue-900">{data?.stats?.total_exits || 0}</p>
                </div>
                <div className="bg-red-50 rounded-xl p-3 border border-red-100">
                  <p className="text-xs text-red-700 mb-1">{language === 'ar' ? 'السلوك' : 'Behavior'}</p>
                  <p className="text-xl font-bold text-red-900">{data?.stats?.total_incidents || 0}</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-3 border border-purple-100">
                  <p className="text-xs text-purple-700 mb-1">{language === 'ar' ? 'المخاطر' : 'Risk'}</p>
                  <p className="text-xl font-bold text-purple-900">{Math.round((student?.risk_score || 0) * 100)}%</p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="px-6 pt-4 border-b border-slate-200">
              <div className="flex gap-2 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-4 py-2 rounded-t-lg font-medium text-sm whitespace-nowrap transition-colors ${
                      activeTab === tab.id
                        ? 'bg-purple-100 text-purple-700 border-b-2 border-purple-600'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </div>
            </div>

            {/* Timeline */}
            <div className="flex-1 overflow-y-auto p-6">
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="animate-pulse flex gap-4">
                      <div className="w-10 h-10 bg-slate-200 rounded-full"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                        <div className="h-3 bg-slate-100 rounded w-1/2"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredTimeline.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Clock className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>{language === 'ar' ? 'لا توجد سجلات' : 'No records found'}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredTimeline.map((item: any, index: number) => {
                    const Icon = getIcon(item.type);
                    const colorClass = getColor(item.type);

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex gap-4"
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 border-2 ${colorClass}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 bg-slate-50 rounded-xl p-4 border border-slate-200">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-semibold text-slate-900">{item.title}</p>
                              <p className="text-sm text-slate-600">{item.description}</p>
                            </div>
                            <span className="text-xs text-slate-500 whitespace-nowrap">
                              {format(new Date(item.timestamp), 'MMM d, h:mm a')}
                            </span>
                          </div>
                          {item.metadata && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {Object.entries(item.metadata).map(([key, value]) => (
                                <span key={key} className="text-xs px-2 py-1 rounded-full bg-slate-200 text-slate-700">
                                  {key}: {String(value)}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>{language === 'ar' ? 'إجمالي السجلات' : 'Total Records'}: {timeline.length}</span>
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 font-medium"
                >
                  {language === 'ar' ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
