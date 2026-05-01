'use client';

/**
 * Student Timeline Component
 * Unified event stream replacing separate queries
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  MapPin, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  User,
  Calendar,
  Filter
} from 'lucide-react';
import { getStudentTimeline, type TimelineEvent } from '@/lib/api/timeline';

interface StudentTimelineProps {
  studentId: number;
  limit?: number;
  showFilters?: boolean;
  isRTL?: boolean;
}

const EVENT_ICONS = {
  attendance: Clock,
  exit: MapPin,
  behavior: AlertTriangle,
  admin_referral: User,
  late_return: XCircle,
  scan: CheckCircle,
  health_card: Calendar,
  exit_card: Calendar
};

const EVENT_COLORS = {
  attendance: 'blue',
  exit: 'purple',
  behavior: 'amber',
  admin_referral: 'rose',
  late_return: 'red',
  scan: 'emerald',
  health_card: 'cyan',
  exit_card: 'indigo'
};

const SEVERITY_COLORS = {
  info: 'slate',
  low: 'blue',
  medium: 'amber',
  high: 'orange',
  critical: 'red'
};

export function StudentTimeline({ 
  studentId, 
  limit = 50, 
  showFilters = false,
  isRTL = true 
}: StudentTimelineProps) {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    loadTimeline();
  }, [studentId, selectedTypes]);

  async function loadTimeline() {
    setIsLoading(true);
    try {
      const result = await getStudentTimeline(studentId, {
        limit,
        eventTypes: selectedTypes.length > 0 ? selectedTypes : undefined
      });
      
      setEvents(result.events);
      setHasMore(result.hasMore);
    } catch (error) {
      console.error('Failed to load timeline:', error);
      setEvents([]);
    } finally {
      setIsLoading(false);
    }
  }

  function toggleFilter(type: string) {
    setSelectedTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200">
        <Clock className="w-12 h-12 mx-auto mb-3 text-slate-300" />
        <p className="text-sm text-slate-400 font-medium">
          {isRTL ? 'لا توجد أحداث' : 'No events found'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      {showFilters && (
        <div className="flex flex-wrap gap-2">
          {Object.keys(EVENT_ICONS).map(type => (
            <button
              key={type}
              onClick={() => toggleFilter(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedTypes.includes(type)
                  ? `bg-${EVENT_COLORS[type as keyof typeof EVENT_COLORS]}-500 text-white`
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {type.replace('_', ' ')}
            </button>
          ))}
        </div>
      )}

      {/* Timeline */}
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute right-4 top-0 bottom-0 w-0.5 bg-slate-200" />

        <AnimatePresence>
          {events.map((event, index) => {
            const Icon = EVENT_ICONS[event.event_type as keyof typeof EVENT_ICONS] || Clock;
            const color = EVENT_COLORS[event.event_type as keyof typeof EVENT_COLORS] || 'slate';
            const severityColor = SEVERITY_COLORS[event.severity];
            
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="relative pl-12 pb-6 last:pb-0"
              >
                {/* Icon */}
                <div className={`absolute right-0 w-8 h-8 rounded-full bg-${color}-500 flex items-center justify-center shadow-lg`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>

                {/* Content */}
                <div className={`bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow ${
                  event.status === 'alert' ? `border-l-4 border-l-${severityColor}-500` : ''
                }`}>
                  {/* Header */}
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-900 text-sm" dir={isRTL ? 'rtl' : 'ltr'}>
                        {isRTL ? event.title_ar || event.title : event.title}
                      </h4>
                      {event.description && (
                        <p className="text-xs text-slate-600 mt-1" dir={isRTL ? 'rtl' : 'ltr'}>
                          {isRTL ? event.description_ar || event.description : event.description}
                        </p>
                      )}
                    </div>
                    
                    {/* Status badge */}
                    {event.status !== 'completed' && (
                      <span className={`px-2 py-1 rounded-lg text-xs font-bold bg-${severityColor}-100 text-${severityColor}-700`}>
                        {event.status}
                      </span>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span>
                      {new Date(event.event_timestamp).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                    
                    {event.actor_name && (
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {event.actor_name}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Load more */}
        {hasMore && (
          <button
            onClick={loadTimeline}
            className="w-full py-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            {isRTL ? 'تحميل المزيد' : 'Load More'}
          </button>
        )}
      </div>
    </div>
  );
}
