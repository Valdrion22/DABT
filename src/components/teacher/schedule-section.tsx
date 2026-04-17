'use client';

import { Calendar, Clock, Users, CheckCircle2, ArrowRight, Sparkles, Circle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTranslation, useLanguage } from '@/lib/i18n-stub';
interface ScheduleClass {
  id: number;
  period_number: number;
  period_name: string;
  start_time: string;
  end_time: string;
  subject: string;
  grade: string;
  section: string;
  room: string | null;
  session_id: string | null;
  attendance_taken: boolean;
  present_count: number;
  absent_count: number;
  late_count: number;
  total_students: number;
  status: 'past' | 'current' | 'upcoming';
}

interface ScheduleSectionProps {
  teacherId: string;
}

export function ScheduleSection({ teacherId }: ScheduleSectionProps) {
  const { t, language } = useTranslation();
  const [schedule, setSchedule] = useState<ScheduleClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showAll, setShowAll] = useState(false);
  const isRTL = language === 'ar';

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000); // Update every second for live clock
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function fetchSchedule() {
      try {
        console.log('🔍 Fetching schedule for teacher:', teacherId);
        const response = await fetch(`/api/teacher/schedule?teacherId=${teacherId}`);
        console.log('📡 Schedule API response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('📅 Schedule data received:', data);
          setSchedule(data.schedule || []);
        } else {
          console.error('❌ Schedule API error:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('❌ Error fetching schedule:', error);
      } finally {
        setIsLoading(false);
      }
    }

    if (teacherId) {
      console.log('✅ ScheduleSection mounted with teacherId:', teacherId);
      fetchSchedule();
      // Refresh every 5 minutes
      const interval = setInterval(fetchSchedule, 300000);
      return () => clearInterval(interval);
    } else {
      console.warn('⚠️ ScheduleSection: No teacherId provided');
      setIsLoading(false);
    }
  }, [teacherId]);

  const formatTime = (time: string) => {
    return time.substring(0, 5);
  };

  // Calculate progress percentage for current class
  const getProgressPercentage = (cls: ScheduleClass): number => {
    if (cls.status !== 'current') return 0;
    
    const now = currentTime;
    const [startHour, startMin] = cls.start_time.split(':').map(Number);
    const [endHour, endMin] = cls.end_time.split(':').map(Number);
    
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    const totalDuration = endMinutes - startMinutes;
    const elapsed = currentMinutes - startMinutes;
    
    return Math.min(Math.max((elapsed / totalDuration) * 100, 0), 100);
  };

  // Calculate countdown for upcoming classes
  const getCountdown = (cls: ScheduleClass): string => {
    if (cls.status !== 'upcoming') return '';
    
    const now = currentTime;
    const [startHour, startMin] = cls.start_time.split(':').map(Number);
    const startMinutes = startHour * 60 + startMin;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const diff = startMinutes - currentMinutes;
    
    if (diff < 0) return '';
    if (diff < 60) return isRTL ? `يبدأ خلال ${diff} دقيقة` : `Starts in ${diff} min`;
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    return isRTL ? `يبدأ خلال ${hours}س ${mins}د` : `Starts in ${hours}h ${mins}m`;
  };

  const getActionButton = (cls: ScheduleClass) => {
    const isCurrent = cls.status === 'current';
    const isPast = cls.status === 'past';
    
    if (cls.attendance_taken) {
      return (
        <div className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${
          isCurrent 
            ? 'bg-white/20 backdrop-blur-sm border border-white/30' 
            : 'bg-emerald-50 border border-emerald-200'
        }`}>
          <CheckCircle2 className={`w-4 h-4 ${isCurrent ? 'text-white' : 'text-emerald-600'}`} strokeWidth={2.5} />
          <span className={`font-bold text-sm tabular-nums ${isCurrent ? 'text-white' : 'text-emerald-700'}`}>
            {cls.present_count}/{cls.total_students}
          </span>
        </div>
      );
    }

    if (isCurrent || isPast) {
      // Build URL with optional sessionId
      const baseUrl = `/dashboard/scanner?mode=attendance&grade=${cls.grade}&section=${cls.section}&subject=${encodeURIComponent(cls.subject)}&period=${cls.period_number}`;
      const url = cls.session_id ? `${baseUrl}&sessionId=${cls.session_id}` : baseUrl;
      
      return (
        <Link
          href={url}
          className={`group/btn flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all duration-300 ${
            isCurrent
              ? 'bg-white text-purple-600 hover:bg-white/90 hover:scale-[1.02] active:scale-[0.98]'
              : 'bg-gradient-to-r from-purple-500 to-violet-600 text-white hover:from-purple-600 hover:to-violet-700 hover:scale-[1.02] active:scale-[0.98]'
          }`}
        >
          <Sparkles className="w-4 h-4 group-hover/btn:rotate-12 transition-transform" strokeWidth={2.5} />
          <span className="whitespace-nowrap">{t('attendance.takeAttendance')}</span>
          <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''} group-hover/btn:translate-x-1 transition-transform`} strokeWidth={2.5} />
        </Link>
      );
    }

    return (
      <div className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200">
        <Circle className="w-4 h-4 text-slate-400" strokeWidth={2} />
        <span className="text-sm font-semibold text-slate-500">{t('schedule.notStarted')}</span>
      </div>
    );
  };

  const currentClass = schedule.find(c => c.status === 'current');
  const upcomingClasses = schedule.filter(c => c.status === 'upcoming');
  const nextClass = upcomingClasses[0];

  // Show only 2-3 lessons initially
  const INITIAL_DISPLAY_COUNT = 3;
  const displayedSchedule = showAll ? schedule : schedule.slice(0, INITIAL_DISPLAY_COUNT);
  const hasMore = schedule.length > INITIAL_DISPLAY_COUNT;

  const completedCount = schedule.filter(c => c.status === 'past').length;
  const totalCount = schedule.length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="space-y-4" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Compact Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-br from-purple-50 to-white rounded-2xl border border-purple-100">
        <div className="flex items-center gap-4">
          <div className="relative w-12 h-12">
            <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="20" fill="none" stroke="#E9D5FF" strokeWidth="4" />
              <circle
                cx="24"
                cy="24"
                r="20"
                fill="none"
                stroke="#8B5CF6"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${progressPercent * 1.26} 126`}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-purple-700 text-xs font-bold tabular-nums">{completedCount}/{totalCount}</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500">{t('time.today')}</p>
            <p className="text-base font-bold text-slate-900">
              {currentTime.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { weekday: 'long' })}
            </p>
          </div>
        </div>
        <div className="px-4 py-2 bg-white rounded-xl border border-slate-200">
          <p className="text-2xl font-black text-slate-900 tabular-nums" style={{ fontFamily: 'SF Mono, Monaco, monospace' }}>
            {currentTime.toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
          </p>
        </div>
      </div>

      {/* NOW Card - Ultra Compact */}
      {currentClass && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-600 via-purple-500 to-violet-600 animate-[breathe_4s_ease-in-out_infinite]">
          <div className="relative z-10 p-5">
            {/* Top Row: Info + Button */}
            <div className="flex items-start justify-between gap-4 mb-4">
              {/* Left: Class Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <div className="relative">
                    <div className="absolute inset-0 bg-white rounded-full animate-ping opacity-40" />
                    <div className="relative w-2 h-2 rounded-full bg-white" />
                  </div>
                  <span className="px-3 py-1 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full text-xs font-black text-white uppercase tracking-wider">
                    NOW
                  </span>
                  <span className="text-white/80 text-sm font-semibold tabular-nums">
                    {formatTime(currentClass.start_time)} - {formatTime(currentClass.end_time)}
                  </span>
                </div>
                
                <h2 
                  className="text-2xl font-black text-white tracking-tight leading-tight mb-2" 
                  style={{ fontFamily: 'Cairo, Almarai, system-ui, sans-serif' }}
                  lang={isRTL ? 'ar' : 'en'}
                >
                  {currentClass.subject}
                </h2>
                
                <div className="flex items-center gap-2 text-white/90 text-sm flex-wrap">
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg">
                    <Users className="w-3.5 h-3.5" strokeWidth={2.5} />
                    <span className="font-semibold text-xs">
                      {t('schedule.grade')} {currentClass.grade} - {currentClass.section}
                    </span>
                  </div>
                  {currentClass.room && (
                    <div className="px-3 py-1 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg">
                      <span className="font-semibold text-xs">{currentClass.room}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Take Attendance Button */}
              <div className="flex-shrink-0">
                {getActionButton(currentClass)}
              </div>
            </div>

            {/* Bottom Row: Progress Circle + Period */}
            <div className="flex items-center justify-between">
              {/* Progress Circle */}
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12">
                  <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                    <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="4" />
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="none"
                      stroke="white"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={`${getProgressPercentage(currentClass) * 1.26} 126`}
                      className="transition-all duration-1000 ease-linear"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white text-xs font-black tabular-nums">{Math.round(getProgressPercentage(currentClass))}%</span>
                  </div>
                </div>
                <div>
                  <p className="text-white/70 text-xs font-semibold">
                    {isRTL ? 'تقدم الحصة' : 'Progress'}
                  </p>
                </div>
              </div>

              {/* Period Number */}
              <div className="text-right">
                <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">
                  {isRTL ? 'الحصة' : 'Period'}
                </p>
                <p className="text-3xl font-black text-white tabular-nums" style={{ fontFamily: 'SF Mono, Monaco, monospace' }}>
                  {currentClass.period_number}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Next Class Preview - Compact */}
      {!currentClass && nextClass && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 p-5 border border-purple-200">
          <div className="flex items-center gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
                <Clock className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div className="absolute -top-1 -right-1 px-2 py-0.5 bg-purple-600 rounded-full">
                <span className="text-white text-xs font-black uppercase">Next</span>
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-purple-600 text-xs font-bold uppercase tracking-wide">
                  {t('schedule.nextLesson')}
                </span>
                <span className="text-slate-600 text-xs font-semibold tabular-nums">
                  {getCountdown(nextClass)}
                </span>
              </div>
              <h3 
                className="text-xl font-black text-slate-900 mb-1 tracking-tight" 
                style={{ fontFamily: 'Cairo, Almarai, system-ui, sans-serif' }}
                lang={isRTL ? 'ar' : 'en'}
              >
                {nextClass.subject}
              </h3>
              <div className="flex items-center gap-2 text-slate-600 text-xs">
                <Users className="w-3.5 h-3.5" strokeWidth={2.5} />
                <span className="font-semibold">
                  {t('schedule.grade')} {nextClass.grade} - {nextClass.section}
                </span>
                {nextClass.room && (
                  <>
                    <span>•</span>
                    <span className="font-semibold">{nextClass.room}</span>
                  </>
                )}
                <span>•</span>
                <span className="font-semibold tabular-nums">{formatTime(nextClass.start_time)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Schedule List - Compact */}
      <section className="relative overflow-hidden rounded-2xl bg-white border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{t('schedule.scheduleForToday')}</h2>
              <p className="text-xs text-slate-500 font-medium">{schedule.length} {isRTL ? 'حصص' : 'lessons'}</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-12 h-12 rounded-full border-4 border-purple-200 border-t-purple-600 animate-spin mb-3" />
              <p className="text-slate-400 font-medium text-sm">{t('common.loading')}...</p>
            </div>
          ) : schedule.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                <Calendar className="w-8 h-8 text-slate-400" strokeWidth={2} />
              </div>
              <p className="text-slate-500 font-medium">{t('schedule.noClassesToday')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {displayedSchedule.map((cls, idx) => {
                const isCurrent = cls.status === 'current';
                const isPast = cls.status === 'past';
                const isUpcoming = cls.status === 'upcoming';

                return (
                  <div 
                    key={`${cls.id}-${idx}`} 
                    className={`group/card relative overflow-hidden rounded-xl transition-all duration-300 ${
                      isCurrent 
                        ? 'bg-gradient-to-br from-purple-600 via-purple-500 to-violet-600 shadow-lg scale-[1.01]' 
                        : isPast
                        ? 'bg-white/60 border border-slate-200 opacity-75'
                        : 'bg-white border border-slate-200 hover:border-purple-300 hover:shadow-md'
                    }`}
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        {/* Left: Time & Info */}
                        <div className="flex items-start gap-4 min-w-0 flex-1">
                          {/* Time */}
                          <div className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg flex-shrink-0 ${
                            isCurrent 
                              ? 'bg-white/20 border border-white/30' 
                              : 'bg-slate-50 border border-slate-200'
                          }`}>
                            <span className={`text-base font-black tabular-nums ${isCurrent ? 'text-white' : 'text-slate-900'}`}>
                              {formatTime(cls.start_time)}
                            </span>
                            <div className={`w-full h-px ${isCurrent ? 'bg-white/40' : 'bg-slate-300'}`} />
                            <span className={`text-xs font-semibold tabular-nums ${isCurrent ? 'text-white/70' : 'text-slate-500'}`}>
                              {formatTime(cls.end_time)}
                            </span>
                          </div>

                          {/* Class Info */}
                          <div className="flex flex-col gap-2 min-w-0 flex-1">
                            {/* Status Badge */}
                            <div className="flex items-center gap-2 flex-wrap">
                              {isCurrent && (
                                <div className="flex items-center gap-1.5 px-3 py-1 bg-white/20 border border-white/30 rounded-full">
                                  <div className="relative">
                                    <div className="absolute inset-0 bg-white rounded-full animate-ping opacity-40" />
                                    <div className="relative w-1.5 h-1.5 rounded-full bg-white" />
                                  </div>
                                  <span className="text-xs font-black text-white uppercase">NOW</span>
                                </div>
                              )}
                              {isPast && (
                                <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-full">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" strokeWidth={2.5} />
                                  <span className="text-xs font-black text-emerald-700 uppercase">Done</span>
                                </div>
                              )}
                              {isUpcoming && (
                                <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 border border-slate-200 rounded-full">
                                  <Circle className="w-3 h-3 text-slate-400" strokeWidth={2} />
                                  <span className="text-xs font-bold text-slate-500 uppercase">
                                    {getCountdown(cls) || 'Upcoming'}
                                  </span>
                                </div>
                              )}
                              <span className={`text-xs font-semibold ${isCurrent ? 'text-white/60' : 'text-slate-400'}`}>
                                {t('schedule.period')} {cls.period_number}
                              </span>
                            </div>

                            {/* Subject */}
                            <h3 
                              className={`text-xl font-black tracking-tight ${isCurrent ? 'text-white' : 'text-slate-900'}`}
                              style={{ fontFamily: 'Cairo, Almarai, system-ui, sans-serif' }}
                              lang={isRTL ? 'ar' : 'en'}
                            >
                              {cls.subject}
                            </h3>

                            {/* Details */}
                            <div className={`flex items-center gap-2 text-xs font-semibold ${isCurrent ? 'text-white/80' : 'text-slate-600'}`}>
                              <Users className="w-3.5 h-3.5" strokeWidth={2.5} />
                              <span>{t('schedule.grade')} {cls.grade} - {cls.section}</span>
                              {cls.room && (
                                <>
                                  <span>•</span>
                                  <span>{cls.room}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Right: Action */}
                        <div className="flex-shrink-0">
                          {getActionButton(cls)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Show More/Less */}
              {hasMore && (
                <div className="flex justify-center pt-2">
                  {!showAll ? (
                    <button
                      onClick={() => setShowAll(true)}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white font-semibold text-sm rounded-xl transition-all duration-300 hover:scale-105"
                    >
                      <Calendar className="w-4 h-4" strokeWidth={2.5} />
                      <span>{t('common.showMore')} ({schedule.length - INITIAL_DISPLAY_COUNT})</span>
                      <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} strokeWidth={2.5} />
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowAll(false)}
                      className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl transition-all duration-300"
                    >
                      <Calendar className="w-4 h-4" strokeWidth={2.5} />
                      <span>{t('common.showLess')}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
