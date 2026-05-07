'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { X, AlertCircle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface EditStatusModalProps {
  record: any;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditStatusModal({ record, onClose, onSuccess }: EditStatusModalProps) {
  const { language } = useTranslation();
  const [newStatus, setNewStatus] = useState(record.computed_status || 'absent');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  
  const mutation = useMutation({
    mutationFn: async (data: { recordId: string; newStatus: string; reason: string; notes?: string }) => {
      const response = await fetch('/api/attendance-officer/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update status');
      }
      
      return response.json();
    },
    onSuccess: () => {
      onSuccess();
    },
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!reason.trim()) {
      alert(language === 'ar' ? 'يرجى إدخال سبب التعديل' : 'Please enter a reason for the edit');
      return;
    }
    
    mutation.mutate({
      recordId: record.id,
      newStatus,
      reason: reason.trim(),
      notes: notes.trim() || undefined,
    });
  };
  
  const statusOptions = [
    { value: 'present', label: language === 'ar' ? 'حاضر' : 'Present', icon: CheckCircle2, color: 'text-emerald-600' },
    { value: 'absent', label: language === 'ar' ? 'غائب' : 'Absent', icon: XCircle, color: 'text-rose-600' },
    { value: 'absent_without_excuse', label: language === 'ar' ? 'غائب بدون عذر' : 'Absent (No Excuse)', icon: AlertCircle, color: 'text-rose-600' },
    { value: 'excused', label: language === 'ar' ? 'غائب بعذر' : 'Excused', icon: CheckCircle2, color: 'text-blue-600' },
    { value: 'late', label: language === 'ar' ? 'متأخر' : 'Late', icon: Clock, color: 'text-amber-600' },
  ];
  
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-100">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {language === 'ar' ? 'تعديل حالة الحضور' : 'Edit Attendance Status'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {language === 'ar' ? record.students?.full_name_ar : record.students?.full_name_en || record.students?.full_name_ar}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>
          
          {/* Content */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Current Status */}
            <div className="bg-slate-50 rounded-2xl p-4">
              <p className="text-sm font-semibold text-slate-600 mb-2">
                {language === 'ar' ? 'الحالة الحالية' : 'Current Status'}
              </p>
              <p className="text-lg font-bold text-slate-800">
                {statusOptions.find(s => s.value === record.computed_status)?.label || record.computed_status}
              </p>
              {record.original_status && record.original_status !== record.computed_status && (
                <p className="text-sm text-slate-500 mt-1">
                  {language === 'ar' ? 'الحالة الأصلية: ' : 'Original: '}
                  {statusOptions.find(s => s.value === record.original_status)?.label || record.original_status}
                </p>
              )}
            </div>
            
            {/* New Status */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-3">
                {language === 'ar' ? 'الحالة الجديدة' : 'New Status'}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {statusOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setNewStatus(option.value)}
                      className={`p-4 rounded-2xl border-2 transition-all text-left ${
                        newStatus === option.value
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-5 h-5 ${option.color}`} />
                        <span className="font-semibold text-slate-800">{option.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            
            {/* Reason */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                {language === 'ar' ? 'سبب التعديل' : 'Reason for Edit'} *
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                rows={3}
                placeholder={language === 'ar' ? 'اشرح سبب تعديل حالة الحضور...' : 'Explain why you are editing the attendance status...'}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all resize-none"
              />
              <p className="text-xs text-slate-500 mt-1">
                {language === 'ar' ? 'سيتم حفظ هذا السبب في سجل التدقيق' : 'This reason will be saved in the audit log'}
              </p>
            </div>
            
            {/* Notes */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                {language === 'ar' ? 'ملاحظات إضافية' : 'Additional Notes'} ({language === 'ar' ? 'اختياري' : 'Optional'})
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder={language === 'ar' ? 'أي ملاحظات إضافية...' : 'Any additional notes...'}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all resize-none"
              />
            </div>
            
            {/* Warning */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <p className="font-semibold mb-1">
                  {language === 'ar' ? 'تحذير' : 'Warning'}
                </p>
                <p>
                  {language === 'ar' 
                    ? 'سيتم إعادة حساب ملخص الحضور اليومي وعدد التأخيرات بعد هذا التعديل.'
                    : 'Daily attendance summary and late count will be recalculated after this edit.'}
                </p>
              </div>
            </div>
            
            {/* Error */}
            {mutation.isError && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
                <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-rose-800">
                  <p className="font-semibold">{language === 'ar' ? 'خطأ' : 'Error'}</p>
                  <p>{mutation.error instanceof Error ? mutation.error.message : 'Unknown error'}</p>
                </div>
              </div>
            )}
            
            {/* Actions */}
            <div className="flex items-center gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={mutation.isPending}
                className="flex-1 px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors disabled:opacity-50"
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={mutation.isPending || !reason.trim()}
                className="flex-1 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {mutation.isPending ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    {language === 'ar' ? 'جاري الحفظ...' : 'Saving...'}
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    {language === 'ar' ? 'حفظ التعديل' : 'Save Edit'}
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
