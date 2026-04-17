'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Calendar,
  CheckCircle2,
  AlertCircle, 
  Bell,
  ArrowRight,
  Sparkles,
  BookOpen,
  Zap,
  FileText,
  PartyPopper
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── TYPES ────────────────────────────────────────────────────────────────

interface ScheduleTemplate {
  id: number;
  name: string;
  nameAr: string;
  icon: string;
  color: string;
  periods: number;
  duration: number;
}

interface BulkAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  templates: ScheduleTemplate[];
  onConfirm: (data: BulkAssignmentData) => void;
}

interface BulkAssignmentData {
  startDate: string;
  endDate: string;
  templateId: number;
  excludeWeekends: boolean;
  notifyTeachers: boolean;
}

interface DateChange {
  date: string;
  dayName: string;
  from: string;
  to: string;
}

// ─── HELPER FUNCTIONS ─────────────────────────────────────────────────────

const getTemplateIcon = (icon: string) => {
  switch (icon) {
    case 'book':
      return BookOpen;
    case 'zap':
      return Zap;
    case 'file':
      return FileText;
    case 'party':
      return PartyPopper;
    default:
      return Calendar;
  }
};

const getTemplateColor = (color: string) => {
  switch (color) {
    case 'blue':
      return 'from-blue-500 to-blue-600';
    case 'yellow':
      return 'from-yellow-500 to-yellow-600';
    case 'orange':
      return 'from-orange-500 to-orange-600';
    case 'purple':
      return 'from-purple-500 to-purple-600';
    default:
      return 'from-slate-500 to-slate-600';
  }
};

const generateDateRange = (start: Date, end: Date, excludeWeekends: boolean): Date[] => {
  const dates: Date[] = [];
  const current = new Date(start);
  
  while (current <= end) {
    if (!excludeWeekends || (current.getDay() !== 0 && current.getDay() !== 6)) {
      dates.push(new Date(current));
    }
    current.setDate(current.getDate() + 1);
  }
  
  return dates;
};

// ─── COMPONENT ────────────────────────────────────────────────────────────

export function BulkAssignmentModal({
  isOpen,
  onClose,
  templates,
  onConfirm
}: BulkAssignmentModalProps) {
  const [step, setStep] = useState(1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<ScheduleTemplate | null>(null);
  const [excludeWeekends, setExcludeWeekends] = useState(true);
  const [notifyTeachers, setNotifyTeachers] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Calculate preview data
  const previewDates = startDate && endDate && selectedTemplate
    ? generateDateRange(new Date(startDate), new Date(endDate), excludeWeekends)
    : [];

  const affectedTeachers = previewDates.length;
  const totalClasses = previewDates.length * Math.max(selectedTemplate?.periods || 0, 1);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setStartDate('');
      setEndDate('');
      setSelectedTemplate(null);
      setExcludeWeekends(true);
      setNotifyTeachers(true);
      setShowSuccess(false);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setIsSubmitting(true);

    const data: BulkAssignmentData = {
      startDate,
      endDate,
      templateId: selectedTemplate?.id || 0,
      excludeWeekends,
      notifyTeachers
    };
    
    onConfirm(data);
    setIsSubmitting(false);
    setShowSuccess(true);
    
    // Auto close after success
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              {/* Success State */}
              {showSuccess ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-12 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                    className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/50"
                  >
                    <CheckCircle2 className="w-12 h-12 text-white" />
                  </motion.div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    Schedule Assigned!
                  </h2>
                  <p className="text-slate-600">
                    {previewDates.length} days updated successfully
                  </p>
                </motion.div>
              ) : (
                <>
                  {/* Header */}
                  <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 px-8 py-6 text-white">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                          <Sparkles className="w-6 h-6" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold">Bulk Schedule Assignment</h2>
                          <p className="text-indigo-100 text-sm">
                            Assign template to multiple dates at once
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-8">
                    {/* Step Indicator */}
                    <div className="flex items-center gap-2 mb-8">
                      {[1, 2, 3].map(s => (
                        <div
                          key={s}
                          className={cn(
                            'flex-1 h-2 rounded-full transition-all',
                            s <= step ? 'bg-indigo-500' : 'bg-slate-200'
                          )}
                        />
                      ))}
                    </div>

                    {/* Step 1: Date Range */}
                    {step === 1 && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                      >
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">
                          Select Date Range
                        </h3>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                              Start Date
                            </label>
                            <input
                              type="date"
                              value={startDate}
                              onChange={e => setStartDate(e.target.value)}
                              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                              End Date
                            </label>
                            <input
                              type="date"
                              value={endDate}
                              onChange={e => setEndDate(e.target.value)}
                              min={startDate}
                              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none"
                            />
                          </div>
                        </div>

                        <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-slate-200 cursor-pointer hover:border-slate-300 transition-colors">
                          <input
                            type="checkbox"
                            checked={excludeWeekends}
                            onChange={e => setExcludeWeekends(e.target.checked)}
                            className="w-5 h-5 rounded text-indigo-500"
                          />
                          <div>
                            <p className="font-medium text-slate-900">Exclude Weekends</p>
                            <p className="text-sm text-slate-500">
                              Skip Fridays and Saturdays
                            </p>
                          </div>
                        </label>

                        {startDate && endDate && (
                          <div className="mt-6 p-4 bg-indigo-50 rounded-xl border border-indigo-200">
                            <p className="text-sm text-indigo-900 font-medium">
                              📅 {previewDates.length} days will be affected
                            </p>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-3 mt-6">
                          <button
                            onClick={onClose}
                            className="flex-1 px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => setStep(2)}
                            disabled={!startDate || !endDate}
                            className={cn(
                              'flex-1 px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2',
                              startDate && endDate
                                ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white hover:shadow-lg hover:shadow-indigo-500/50'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            )}
                          >
                            Continue
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 2: Select Template */}
                    {step === 2 && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                      >
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">
                          Select Schedule Template
                        </h3>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                          {templates.map(template => {
                            const Icon = getTemplateIcon(template.icon);
                            const gradient = getTemplateColor(template.color);

                            return (
                              <motion.button
                                key={template.id}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setSelectedTemplate(template)}
                                className={cn(
                                  'p-6 rounded-2xl border-2 transition-all text-left',
                                  selectedTemplate?.id === template.id
                                    ? 'border-indigo-500 bg-indigo-50'
                                    : 'border-slate-200 hover:border-slate-300'
                                )}
                              >
                                <div className="flex items-center gap-3 mb-3">
                                  <div
                                    className={cn(
                                      'w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br',
                                      gradient
                                    )}
                                  >
                                    <Icon className="w-6 h-6 text-white" />
                                  </div>
                                  <div>
                                    <p className="font-semibold text-slate-900">
                                      {template.name}
                                    </p>
                                    <p className="text-sm text-slate-500">
                                      {template.nameAr}
                                    </p>
                                  </div>
                                </div>
                                <div className="text-sm text-slate-600">
                                  {template.periods > 0
                                    ? `${template.periods} periods × ${template.duration} min`
                                    : 'Custom schedule'}
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                          <button
                            onClick={() => setStep(1)}
                            className="px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
                          >
                            Back
                          </button>
                          <button
                            onClick={() => setStep(3)}
                            disabled={!selectedTemplate}
                            className={cn(
                              'flex-1 px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2',
                              selectedTemplate
                                ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white hover:shadow-lg hover:shadow-indigo-500/50'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            )}
                          >
                            Continue
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 3: Preview & Confirm */}
                    {step === 3 && selectedTemplate && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                      >
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">
                          Review Changes
                        </h3>

                        {/* Summary */}
                        <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-6 mb-6">
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                              <p className="text-sm text-slate-600 mb-1">Date Range</p>
                              <p className="font-semibold text-slate-900">
                                {formatDate(new Date(startDate))} → {formatDate(new Date(endDate))}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600 mb-1">Template</p>
                              <p className="font-semibold text-indigo-600">
                                {selectedTemplate.name}
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200">
                            <div>
                              <p className="text-sm text-slate-600 mb-1">Days Affected</p>
                              <p className="text-2xl font-bold text-slate-900">
                                {previewDates.length}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600 mb-1">Teachers</p>
                              <p className="text-2xl font-bold text-slate-900">
                                {affectedTeachers}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600 mb-1">Classes</p>
                              <p className="text-2xl font-bold text-slate-900">
                                {totalClasses}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Preview List */}
                        <div className="mb-6">
                          <p className="text-sm font-medium text-slate-700 mb-3">
                            Preview (First 5 days):
                          </p>
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {previewDates.slice(0, 5).map((date, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200"
                              >
                                <span className="text-sm font-medium text-slate-900">
                                  {formatDate(date)}
                                </span>
                                <div className="flex items-center gap-2 text-sm">
                                  <span className="text-slate-500">→</span>
                                  <span className="font-semibold text-indigo-600">
                                    {selectedTemplate.name}
                                  </span>
                                </div>
                              </div>
                            ))}
                            {previewDates.length > 5 && (
                              <p className="text-sm text-slate-500 text-center py-2">
                                + {previewDates.length - 5} more days
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Notifications */}
                        <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-slate-200 cursor-pointer hover:border-slate-300 transition-colors mb-6">
                          <input
                            type="checkbox"
                            checked={notifyTeachers}
                            onChange={e => setNotifyTeachers(e.target.checked)}
                            className="w-5 h-5 rounded text-indigo-500"
                          />
                          <div className="flex items-center gap-2">
                            <Bell className="w-5 h-5 text-indigo-500" />
                            <div>
                              <p className="font-medium text-slate-900">Notify All Teachers</p>
                              <p className="text-sm text-slate-500">
                                Send schedule change notification
                              </p>
                            </div>
                          </div>
                        </label>

                        {/* Warning */}
                        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 mb-6">
                          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-medium text-amber-900 mb-1">
                              This will affect {previewDates.length} days
                            </p>
                            <p className="text-sm text-amber-700">
                              All teachers will be notified of the schedule changes.
                              This action cannot be undone in bulk.
                            </p>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                          <button
                            onClick={() => setStep(2)}
                            className="px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
                          >
                            Back
                          </button>
                          <button
                            onClick={handleConfirm}
                            disabled={isSubmitting}
                            className="flex-1 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-green-500 to-green-600 text-white hover:shadow-lg hover:shadow-green-500/50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {isSubmitting ? (
                              <>
                                <motion.div
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                                />
                                Applying Changes...
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-5 h-5" />
                                Confirm Assignment
                              </>
                            )}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
