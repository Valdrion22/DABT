'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { X, History, User, Calendar, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AuditTrailDrawerProps {
  record: any;
  onClose: () => void;
}

export function AuditTrailDrawer({ record, onClose }: AuditTrailDrawerProps) {
  const { language } = useTranslation();
  
  const { data: auditLog, isLoading } = useQuery({
    queryKey: ['audit-log', record.id],
    queryFn: async () => {
      const response = await fetch(`/api/attendance-officer/audit?recordId=${record.id}`);
      if (!response.ok) throw new Error('Failed to fetch audit log');
      return response.json();
    },
  });
  
  const logs = auditLog?.data || [];
  
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />
        
        {/* Drawer */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="relative bg-white w-full max-w-2xl h-full shadow-2xl overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-slate-100 p-6 z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center">
                  <History className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {language === 'ar' ? 'سجل التعديلات' : 'Audit Trail'}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {language === 'ar' ? record.students?.full_name_ar : record.students?.full_name_en || record.students?.full_name_ar}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            
            {/* Student Info */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-500 mb-1">{language === 'ar' ? 'الفصل' : 'Class'}</p>
                <p className="font-semibold text-slate-800">
                  Grade {record.students?.grade} - {record.students?.section}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-500 mb-1">{language === 'ar' ? 'التاريخ' : 'Date'}</p>
                <p className="font-semibold text-slate-800">
                  {new Date(record.date).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-500 mb-1">{language === 'ar' ? 'الحالة الحالية' : 'Current Status'}</p>
                <p className="font-semibold text-slate-800 capitalize">{record.computed_status}</p>
              </div>
            </div>
          </div>
          
          {/* Content */}
          <div className="p-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-12">
                <History className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">
                  {language === 'ar' ? 'لا توجد تعديلات' : 'No edits recorded'}
                </p>
                <p className="text-sm text-slate-400 mt-2">
                  {language === 'ar' 
                    ? 'لم يتم تعديل هذا السجل بعد'
                    : 'This record has not been edited yet'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {logs.map((log: any, index: number) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-slate-50 rounded-2xl p-5 border border-slate-100"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                          <User className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">
                            {log.changed_by_user?.full_name_ar || log.changed_by_user?.full_name_en || 'Unknown User'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {language === 'ar' ? 'مسؤول الحضور' : 'Attendance Officer'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(log.created_at).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
                        </p>
                        <p className="text-xs text-slate-400">
                          {new Date(log.created_at).toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US')}
                        </p>
                      </div>
                    </div>
                    
                    {/* Status Change */}
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-sm font-bold capitalize">
                        {log.old_status}
                      </span>
                      <ArrowRight className="w-5 h-5 text-slate-400" />
                      <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-sm font-bold capitalize">
                        {log.new_status}
                      </span>
                    </div>
                    
                    {/* Reason */}
                    <div className="bg-white rounded-xl p-4 border border-slate-200">
                      <p className="text-xs font-semibold text-slate-500 mb-2">
                        {language === 'ar' ? 'السبب' : 'Reason'}
                      </p>
                      <p className="text-sm text-slate-700">{log.change_reason}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
