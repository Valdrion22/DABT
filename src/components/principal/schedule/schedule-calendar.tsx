'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  BookOpen,
  Zap,
  FileText,
  PartyPopper,
  Home,
  Check,
  X,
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

interface ScheduleAssignment {
  date: string;
  templateId: number;
}

interface ScheduleCalendarProps {
  templates?: ScheduleTemplate[];
  assignments?: ScheduleAssignment[];
  onDateSelect?: (date: Date) => void;
  onTemplateAssign?: (date: Date, templateId: number) => void;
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
      return CalendarIcon;
  }
};

const getTemplateColor = (color: string) => {
  switch (color) {
    case 'blue':
      return {
        bg: 'bg-blue-100',
        text: 'text-blue-600',
        border: 'border-blue-300',
        gradient: 'from-blue-500 to-blue-600',
      };
    case 'yellow':
      return {
        bg: 'bg-yellow-100',
        text: 'text-yellow-600',
        border: 'border-yellow-300',
        gradient: 'from-yellow-500 to-yellow-600',
      };
    case 'orange':
      return {
        bg: 'bg-orange-100',
        text: 'text-orange-600',
        border: 'border-orange-300',
        gradient: 'from-orange-500 to-orange-600',
      };
    case 'purple':
      return {
        bg: 'bg-purple-100',
        text: 'text-purple-600',
        border: 'border-purple-300',
        gradient: 'from-purple-500 to-purple-600',
      };
    default:
      return {
        bg: 'bg-slate-100',
        text: 'text-slate-600',
        border: 'border-slate-300',
        gradient: 'from-slate-500 to-slate-600',
      };
  }
};

const formatDateKey = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

// ─── COMPONENT ────────────────────────────────────────────────────────────

export function ScheduleCalendar({
  templates = [],
  assignments = [],
  onDateSelect,
  onTemplateAssign,
}: ScheduleCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 3, 1)); // April 2026
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [quickMenuPosition, setQuickMenuPosition] = useState({ x: 0, y: 0 });

  // Get calendar days for current month
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const days: Array<{
      date: Date;
      isCurrentMonth: boolean;
      isToday: boolean;
      isWeekend: boolean;
      assignment?: ScheduleAssignment;
    }> = [];
    
    // Add days from previous month
    const firstDayOfWeek = firstDay.getDay();
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month, -i);
      days.push({
        date,
        isCurrentMonth: false,
        isToday: false,
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
      });
    }
    
    // Add days of current month
    const today = new Date();
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const date = new Date(year, month, i);
      const dateKey = formatDateKey(date);
      const assignment = assignments.find(a => a.date === dateKey);
      
      days.push({
        date,
        isCurrentMonth: true,
        isToday: date.toDateString() === today.toDateString(),
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        assignment,
      });
    }
    
    // Add days from next month
    const remainingDays = 42 - days.length; // 6 rows × 7 days
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i);
      days.push({
        date,
        isCurrentMonth: false,
        isToday: false,
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
      });
    }
    
    return days;
  }, [currentDate]);

  const handleDateClick = (date: Date, event: React.MouseEvent) => {
    const day = date.getDay();
    if (day === 0 || day === 6) return; // Skip weekends
    
    setSelectedDate(date);
    setQuickMenuPosition({ x: event.clientX, y: event.clientY });
    setShowQuickMenu(true);
    onDateSelect?.(date);
  };

  const handleTemplateSelect = (templateId: number) => {
    if (selectedDate) {
      onTemplateAssign?.(selectedDate, templateId);
      setShowQuickMenu(false);
      setSelectedDate(null);
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
      return newDate;
    });
  };

  const monthName = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-8 py-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Schedule Calendar</h2>
            <p className="text-slate-300 text-sm mt-1">
              Click any day to assign a schedule template
            </p>
          </div>
          
          {/* Legend */}
          <div className="flex items-center gap-4">
            {templates.map(template => {
              const Icon = getTemplateIcon(template.icon);
              const colors = getTemplateColor(template.color);
              return (
                <div key={template.id} className="flex items-center gap-2">
                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', colors.bg)}>
                    <Icon className={cn('w-4 h-4', colors.text)} />
                  </div>
                  <span className="text-sm text-slate-300">{template.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigateMonth('prev')}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <h3 className="text-xl font-semibold">{monthName}</h3>
          
          <button
            onClick={() => navigateMonth('next')}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-8">
        {/* Week Days Header */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {weekDays.map(day => (
            <div
              key={day}
              className="text-center text-sm font-semibold text-slate-500 py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((day, index) => {
            const template = day.assignment
              ? templates.find(t => t.id === day.assignment?.templateId)
              : null;
            const Icon = template ? getTemplateIcon(template.icon) : null;
            const colors = template ? getTemplateColor(template.color) : null;

            return (
              <motion.button
                key={index}
                whileHover={day.isCurrentMonth && !day.isWeekend ? { scale: 1.05 } : {}}
                whileTap={day.isCurrentMonth && !day.isWeekend ? { scale: 0.95 } : {}}
                onClick={e => day.isCurrentMonth && !day.isWeekend && handleDateClick(day.date, e)}
                disabled={!day.isCurrentMonth || day.isWeekend}
                className={cn(
                  'relative aspect-square rounded-2xl border-2 transition-all overflow-hidden',
                  day.isCurrentMonth && !day.isWeekend
                    ? 'cursor-pointer hover:shadow-lg'
                    : 'cursor-default',
                  day.isToday
                    ? 'border-blue-500 ring-2 ring-blue-500/50'
                    : day.isWeekend
                    ? 'border-slate-100 bg-slate-50'
                    : 'border-slate-200',
                  template && !day.isWeekend && colors
                    ? `${colors.bg} ${colors.border}`
                    : ''
                )}
              >
                {/* Date Number */}
                <div
                  className={cn(
                    'absolute top-2 left-2 w-7 h-7 rounded-lg flex items-center justify-center text-sm font-semibold',
                    day.isToday
                      ? 'bg-blue-500 text-white'
                      : day.isWeekend
                      ? 'text-slate-400'
                      : day.isCurrentMonth
                      ? 'text-slate-700'
                      : 'text-slate-300'
                  )}
                >
                  {day.date.getDate()}
                </div>

                {/* Template Icon */}
                {template && Icon && colors && !day.isWeekend && (
                  <div className="absolute bottom-2 right-2">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br shadow-lg',
                        colors.gradient
                      )}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                  </div>
                )}

                {/* Weekend Icon */}
                {day.isWeekend && (
                  <div className="absolute bottom-2 right-2">
                    <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center">
                      <Home className="w-5 h-5 text-slate-400" />
                    </div>
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Quick Menu Popup */}
      <AnimatePresence>
        {showQuickMenu && selectedDate && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50"
              onClick={() => setShowQuickMenu(false)}
            />

            {/* Menu */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              className="fixed z-50 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
              style={{
                left: Math.min(quickMenuPosition.x, window.innerWidth - 320),
                top: Math.min(quickMenuPosition.y, window.innerHeight - 400),
              }}
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4 text-white">
                <p className="text-sm text-blue-100">Assign Schedule</p>
                <p className="text-lg font-semibold">
                  {selectedDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>

              {/* Template Options */}
              <div className="p-4 space-y-2">
                {templates.map(template => {
                  const Icon = getTemplateIcon(template.icon);
                  const colors = getTemplateColor(template.color);
                  const currentAssignment = assignments.find(
                    a => a.date === formatDateKey(selectedDate)
                  );
                  const isCurrent = currentAssignment?.templateId === template.id;

                  return (
                    <motion.button
                      key={template.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleTemplateSelect(template.id)}
                      className={cn(
                        'w-full p-4 rounded-xl border-2 transition-all flex items-center justify-between',
                        isCurrent
                          ? `${colors.bg} ${colors.border}`
                          : 'border-slate-200 hover:border-slate-300'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br',
                            colors.gradient
                          )}
                        >
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="text-left">
                          <p className="font-semibold text-slate-900">{template.name}</p>
                          <p className="text-sm text-slate-500">
                            {template.periods > 0
                              ? `${template.periods} periods × ${template.duration} min`
                              : 'Custom schedule'}
                          </p>
                        </div>
                      </div>
                      {isCurrent && (
                        <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Close Button */}
              <div className="px-4 pb-4">
                <button
                  onClick={() => setShowQuickMenu(false)}
                  className="w-full py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
