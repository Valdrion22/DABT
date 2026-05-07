'use client';

import { motion } from 'framer-motion';
import { 
  UserCheck, 
  LogOut, 
  AlertTriangle, 
  Heart, 
  FileText, 
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

interface TimelineEvent {
  id: string;
  event_type: 'attendance' | 'exit' | 'behavior' | 'health_card' | 'referral' | 'late_return';
  timestamp: string;
  data: any;
}

interface StudentTimelineProps {
  events: TimelineEvent[];
  language: string;
}

export function StudentTimeline({ events, language }: StudentTimelineProps) {
  if (!events || events.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
        <Clock className="w-12 h-12 mx-auto mb-4 text-slate-300" />
        <p className="text-slate-600">
          {language === 'ar' ? 'لا توجد أحداث' : 'No events'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {events.map((event, index) => (
        <TimelineEventCard key={event.id} event={event} index={index} language={language} />
      ))}
    </div>
  );
}

function TimelineEventCard({ event, index, language }: { event: TimelineEvent; index: number; language: string }) {
  const config = getEventConfig(event.event_type);
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="relative pl-8 pb-8 last:pb-0"
    >
      {/* Timeline Line */}
      {index < 100 && (
        <div className="absolute left-[15px] top-12 bottom-0 w-0.5 bg-slate-200" />
      )}

      {/* Event Icon */}
      <div
        className={`absolute left-0 top-0 w-8 h-8 rounded-full flex items-center justify-center ${config.bgColor}`}
      >
        <Icon className={`w-4 h-4 ${config.iconColor}`} />
      </div>

      {/* Event Card */}
      <div className={`rounded-xl border-2 ${config.borderColor} bg-white p-4 hover:shadow-md transition-shadow`}>
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className={`font-bold ${config.textColor}`}>
              {language === 'ar' ? config.titleAr : config.titleEn}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {new Date(event.timestamp).toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${config.badgeColor}`}>
            {language === 'ar' ? config.badgeAr : config.badgeEn}
          </span>
        </div>

        {/* Event Details */}
        <EventDetails event={event} language={language} />
      </div>
    </motion.div>
  );
}

function EventDetails({ event, language }: { event: TimelineEvent; language: string }) {
  switch (event.event_type) {
    case 'attendance':
      return (
        <div className="flex items-center gap-2 text-sm">
          {event.data.status === 'present' && (
            <>
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-slate-700">
                {language === 'ar' ? 'حاضر' : 'Present'}
              </span>
            </>
          )}
          {event.data.status === 'late' && (
            <>
              <Clock className="w-4 h-4 text-amber-600" />
              <span className="text-slate-700">
                {language === 'ar' ? 'متأخر' : 'Late'}
              </span>
            </>
          )}
          {event.data.status === 'absent' && (
            <>
              <XCircle className="w-4 h-4 text-red-600" />
              <span className="text-slate-700">
                {language === 'ar' ? 'غائب' : 'Absent'}
              </span>
            </>
          )}
        </div>
      );

    case 'exit':
      return (
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span className="text-slate-700">
              {event.data.destination_name ||
                event.data.destination ||
                event.data.destination_id ||
                (language === 'ar' ? 'وجهة غير محددة' : 'Unknown destination')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
              event.data.status === 'returned' ? 'bg-green-100 text-green-700' :
              event.data.status === 'overdue' ? 'bg-red-100 text-red-700' :
              'bg-blue-100 text-blue-700'
            }`}>
              {language === 'ar' 
                ? event.data.status === 'returned' ? 'عاد' : event.data.status === 'overdue' ? 'متأخر' : 'نشط'
                : event.data.status}
            </span>
          </div>
        </div>
      );

    case 'behavior':
      return (
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            {event.data.type === 'positive' ? (
              <TrendingUp className="w-4 h-4 text-green-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-600" />
            )}
            <span className="text-slate-700">
              {language === 'ar' 
                ? event.data.type === 'positive' ? 'سلوك إيجابي' : 'سلوك سلبي'
                : event.data.type === 'positive' ? 'Positive' : 'Negative'}
            </span>
          </div>
          {event.data.severity_level && (
            <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
              event.data.severity_level === 'level_3' ? 'bg-red-100 text-red-700' :
              event.data.severity_level === 'level_2' ? 'bg-amber-100 text-amber-700' :
              'bg-yellow-100 text-yellow-700'
            }`}>
              {language === 'ar'
                ? `مستوى ${String(event.data.severity_level).split('_')[1] || ''}`
                : event.data.severity_level}
            </span>
          )}
        </div>
      );

    default:
      return null;
  }
}

function getEventConfig(eventType: string) {
  const configs: Record<string, any> = {
    attendance: {
      icon: UserCheck,
      bgColor: 'bg-green-100',
      iconColor: 'text-green-600',
      borderColor: 'border-green-200',
      textColor: 'text-green-700',
      badgeColor: 'bg-green-100 text-green-700',
      titleEn: 'Attendance',
      titleAr: 'الحضور',
      badgeEn: 'Scan',
      badgeAr: 'مسح',
    },
    exit: {
      icon: LogOut,
      bgColor: 'bg-blue-100',
      iconColor: 'text-blue-600',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-700',
      badgeColor: 'bg-blue-100 text-blue-700',
      titleEn: 'Exit Request',
      titleAr: 'طلب خروج',
      badgeEn: 'Exit',
      badgeAr: 'خروج',
    },
    behavior: {
      icon: AlertTriangle,
      bgColor: 'bg-amber-100',
      iconColor: 'text-amber-600',
      borderColor: 'border-amber-200',
      textColor: 'text-amber-700',
      badgeColor: 'bg-amber-100 text-amber-700',
      titleEn: 'Behavior Incident',
      titleAr: 'حادثة سلوكية',
      badgeEn: 'Behavior',
      badgeAr: 'سلوك',
    },
    health_card: {
      icon: Heart,
      bgColor: 'bg-rose-100',
      iconColor: 'text-rose-600',
      borderColor: 'border-rose-200',
      textColor: 'text-rose-700',
      badgeColor: 'bg-rose-100 text-rose-700',
      titleEn: 'Health Card',
      titleAr: 'بطاقة صحية',
      badgeEn: 'Health',
      badgeAr: 'صحة',
    },
    referral: {
      icon: FileText,
      bgColor: 'bg-purple-100',
      iconColor: 'text-purple-600',
      borderColor: 'border-purple-200',
      textColor: 'text-purple-700',
      badgeColor: 'bg-purple-100 text-purple-700',
      titleEn: 'Admin Referral',
      titleAr: 'إحالة إدارية',
      badgeEn: 'Referral',
      badgeAr: 'إحالة',
    },
    late_return: {
      icon: Clock,
      bgColor: 'bg-red-100',
      iconColor: 'text-red-600',
      borderColor: 'border-red-200',
      textColor: 'text-red-700',
      badgeColor: 'bg-red-100 text-red-700',
      titleEn: 'Late Return',
      titleAr: 'تأخر عودة',
      badgeEn: 'Late',
      badgeAr: 'تأخر',
    },
  };

  return configs[eventType] || configs.attendance;
}
