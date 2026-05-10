'use client';

import { Calendar, Clock, Users, CheckCircle2, ArrowRight, Sparkles, Circle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTranslation } from '@/lib/i18n-stub';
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
  const { t, language, isRTL } = useTranslation();
  const [schedule, setSchedule] = useState<ScheduleClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showAll, setShowAll] = useState(false);


  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000); // Update every second for live clock
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function fetchSchedule() {
      try {
        // OPTIMIZED: Use new API endpoint that reduces queries from 2N+1 to 3
        const response = await fetch(`/api/teacher/schedule?teacherId=${teacherId}`, {
          credentials: 'include', // CRITICAL: Include cookies for auth
        });
        
        if (response.ok) {
          const data = await response.json();
          setSchedule(data.schedule || []);
        } else {
          let detail = '';
          try { detail = (await response.json())?.error ?? ''; } catch {}
          console.error('Schedule API error:', response.status, detail);
        }
      } catch (error) {

        console.error('Error fetching schedule:', error);
      } finally {
        setIsLoading(false);
      }
    }

    if (teacherId) {
      fetchSchedule();
      // OPTIMIZED: Removed polling - rely on realtime subscriptions instead
      // Old: Refreshed every 5 minutes (300000ms) causing unnecessary requests
      // New: Only fetch once, updates come via realtime
    } else {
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
    const now = new Date();
    const [startHour, startMin] = cls.start_time.split(':').map(Number);
    const startMinutes = startHour * 60 + startMin;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const diff = startMinutes - currentMinutes;
    
    if (diff < 0) return language === 'ar' ? `يبدأ خلال ${Math.abs(diff)} دقيقة` : `Starts in ${Math.abs(diff)} min`;
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    return language === 'ar' ? `يبدأ خلال ${hours}س ${mins}د` : `Starts in ${hours}h ${mins}m`;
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
      // Build URL with class and session info
      const params = new URLSearchParams({
        grade: cls.grade,
        section: cls.section,
        subject: cls.subject,
        period: cls.period_number.toString(),
      });
      if (cls.session_id) params.set('sessionId', cls.session_id);
      const url = `/attendance/scanner?${params.toString()}`;
      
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
          <span className="whitespace-nowrap">{t.stats.takeAttendance}</span>
          <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''} group-hover/btn:translate-x-1 transition-transform`} strokeWidth={2.5} />
        </Link>
      );
    }

    return (
      <div className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200">
        <Circle className="w-4 h-4 text-slate-400" strokeWidth={2} />
        <span className="text-sm font-semibold text-slate-500">{language === 'ar' ? 'لم تبدأ' : 'Not Started'}</span>
      </div>
    );
  };

  const currentClass = schedule.find(c => c.status === 'current');
  const upcomingClasses = schedule.filter(c => c.status === 'upcoming');
  const nextClass = upcomingClasses[0];



  // Show only 3 lessons initially
  const INITIAL_DISPLAY_COUNT = 3;
  const displayedSchedule = showAll ? schedule : schedule.slice(0, INITIAL_DISPLAY_COUNT);
  const hasMore = schedule.length > INITIAL_DISPLAY_COUNT;

  const completedCount = schedule.filter(c => c.status === 'past').length;
  const totalCount = schedule.length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  // Check if today is a weekend/holiday (Friday or Saturday in most Arab countries)
  const dayOfWeek = currentTime.getDay(); // 0 = Sunday, 5 = Friday, 6 = Saturday
  const isWeekend = dayOfWeek === 5 || dayOfWeek === 6; // Friday or Saturday
  const isSchoolDay = !isWeekend;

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
            <p className="text-sm font-semibold text-slate-500">{t.time.today}</p>
            <p className="text-base font-bold text-slate-900">
              {currentTime.toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', { weekday: 'long' })}
            </p>
          </div>
        </div>
        <div className="px-4 py-2 bg-white rounded-xl border border-slate-200">
          <p className="text-2xl font-black text-slate-900 tabular-nums" style={{ fontFamily: 'SF Mono, Monaco, monospace' }}>
            {currentTime.toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
          </p>
        </div>
      </div>

      {/* NOW Card - Ultra Compact */}
      {currentClass && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-600 via-purple-500 to-violet-600">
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
                    {language === 'ar' ? 'الآن' : 'NOW'}
                  </span>
                  <span className="text-white/80 text-sm font-semibold tabular-nums">
                    {formatTime(currentClass.start_time)} - {formatTime(currentClass.end_time)}
                  </span>
                </div>
                
                <h2 
                  className="text-2xl font-black text-white tracking-tight leading-tight mb-2" 
                  style={{ fontFamily: 'Thmanyah, Almarai, system-ui, sans-serif' }}
                  lang={isRTL ? 'ar' : 'en'}
                >
                  {currentClass.subject}
                </h2>
                
                <div className="flex items-center gap-2 text-white/90 text-sm flex-wrap">
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg">
                    <Users className="w-3.5 h-3.5" strokeWidth={2.5} />
                    <span className="font-semibold text-xs">
                      {t.students.grade} {currentClass.grade} - {currentClass.section}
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
                    {language === 'ar' ? 'تقدم الحصة' : 'Progress'}
                  </p>
                </div>
              </div>

              {/* Period Number */}
              <div className="text-right">
                <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">
                  {language === 'ar' ? 'الحصة' : 'Period'}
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
                  {language === 'ar' ? 'الحصة التالية' : 'Next Lesson'}
                </span>
                <span className="text-slate-600 text-xs font-semibold tabular-nums">
                  {getCountdown(nextClass)}
                </span>
              </div>
              <h3 
                className="text-xl font-black text-slate-900 mb-1 tracking-tight" 
                style={{ fontFamily: 'Thmanyah, Almarai, system-ui, sans-serif' }}
                lang={isRTL ? 'ar' : 'en'}
              >
                {nextClass.subject}
              </h3>
              <div className="flex items-center gap-2 text-slate-600 text-xs">
                <Users className="w-3.5 h-3.5" strokeWidth={2.5} />
                <span className="font-semibold">
                  {t.students.grade} {nextClass.grade} - {nextClass.section}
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
              <h2 className="text-base font-bold text-slate-900">{language === 'ar' ? 'جدول اليوم' : 'Schedule for Today'}</h2>
              <p className="text-xs text-slate-500 font-medium">{schedule.length} {language === 'ar' ? 'حصص' : 'lessons'}</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-12 h-12 rounded-full border-4 border-purple-200 border-t-purple-600 animate-spin mb-3" />
              <p className="text-slate-400 font-medium text-sm">{t.common.loading}...</p>
            </div>
          ) : schedule.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6">
              {isWeekend ? (
                // Weekend/Holiday - Show vacation message
                <>
                  {/* Vacation/Holiday Illustration */}
                  <div className="relative mb-6">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-100 to-violet-100 flex items-center justify-center">
                      <svg className="w-12 h-12 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    {/* Sparkles decoration */}
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center animate-bounce">
                      <Sparkles className="w-4 h-4 text-white" strokeWidth={2.5} />
                    </div>
                  </div>

                  {/* Main Message */}
                  <h3 
                    className="text-2xl font-black text-slate-900 mb-2 text-center"
                    style={{ fontFamily: 'Thmanyah, Almarai, system-ui, sans-serif' }}
                    lang={isRTL ? 'ar' : 'en'}
                  >
                    {language === 'ar' ? 'استمتع بإجازتك! 🎉' : 'Enjoy Your Day Off! 🎉'}
                  </h3>
                  
                  <p className="text-slate-600 text-center font-medium mb-1">
                    {language === 'ar' ? 'ليس لديك حصص مجدولة اليوم' : 'No classes scheduled for today'}
                  </p>
                  
                  <p className="text-slate-400 text-sm text-center">
                    {language === 'ar' ? 'استرح واستعد ليوم دراسي رائع قادم' : 'Rest and recharge for an amazing day ahead'}
                  </p>

                  {/* Decorative elements */}
                  <div className="flex items-center gap-3 mt-6">
                    <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                    <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" style={{ animationDelay: '0.2s' }} />
                    <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" style={{ animationDelay: '0.4s' }} />
                  </div>
                </>
              ) : (
                // School day but no classes - Show simple message
                <>
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-4">
                    <Calendar className="w-10 h-10 text-slate-400" strokeWidth={2} />
                  </div>
                  
                  <h3 
                    className="text-xl font-bold text-slate-900 mb-2 text-center"
                    style={{ fontFamily: 'Thmanyah, Almarai, system-ui, sans-serif' }}
                    lang={isRTL ? 'ar' : 'en'}
                  >
                    {language === 'ar' ? 'ليس لديك حصص اليوم' : 'No Classes Today'}
                  </h3>
                  
                  <p className="text-slate-500 text-sm text-center">
                    {language === 'ar' ? 'لا توجد حصص مجدولة لك في هذا اليوم' : 'You have no scheduled classes for today'}
                  </p>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {displayedSchedule.map((cls, idx) => {
                const isCurrent = cls.status === 'current';
                const isPast = cls.status === 'past';
                const isUpcoming = cls.status === 'upcoming';

                return (
                  <div 
                    key={`${cls.id}-${idx}`} 
                    className={`group/card relative overflow-hidden rounded-xl transition-all duration-300 ${
                      isCurrent 
                        ? 'bg-gradient-to-br from-purple-600 via-purple-500 to-violet-600 shadow-lg ring-2 ring-purple-400' 
                        : isPast
                        ? 'bg-slate-50 border border-slate-200 opacity-75'
                        : 'bg-white border border-slate-200 hover:border-purple-300 hover:shadow-md'
                    }`}
                  >
                    <div className="p-4">
                      {/* Top: Status Badge & Period */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {isCurrent && (
                            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/20 border border-white/30 rounded-full">
                              <div className="relative">
                                <div className="absolute inset-0 bg-white rounded-full animate-ping opacity-40" />
                                <div className="relative w-1.5 h-1.5 rounded-full bg-white" />
                              </div>
                              <span className="text-xs font-black text-white uppercase">{language === 'ar' ? 'الآن' : 'NOW'}</span>
                            </div>
                          )}
                          {isPast && (
                            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-full">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" strokeWidth={2.5} />
                              <span className="text-xs font-black text-emerald-700 uppercase">{language === 'ar' ? 'تم' : 'Done'}</span>
                            </div>
                          )}
                          {isUpcoming && (
                            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-full">
                              <Circle className="w-3 h-3 text-slate-400" strokeWidth={2} />
                              <span className="text-xs font-bold text-slate-500 uppercase">{language === 'ar' ? 'قادمة' : 'Up'}</span>
                            </div>
                          )}
                        </div>
                        <span className={`text-xs font-bold ${isCurrent ? 'text-white/70' : 'text-slate-400'}`}>
                          {language === 'ar' ? '?' : 'P'}{cls.period_number}
                        </span>
                      </div>

                      {/* Time */}
                      <div className={`flex items-center gap-2 mb-3 px-3 py-2 rounded-lg ${
                        isCurrent 
                          ? 'bg-white/20 border border-white/30' 
                          : 'bg-slate-50 border border-slate-200'
                      }`}>
                        <Clock className={`w-3.5 h-3.5 ${isCurrent ? 'text-white' : 'text-slate-600'}`} strokeWidth={2.5} />
                        <span className={`text-sm font-bold tabular-nums ${isCurrent ? 'text-white' : 'text-slate-900'}`}>
                          {formatTime(cls.start_time)} - {formatTime(cls.end_time)}
                        </span>
                      </div>

                      {/* Subject */}
                      <h3 
                        className={`text-lg font-black tracking-tight mb-2 line-clamp-1 ${isCurrent ? 'text-white' : 'text-slate-900'}`}
                        style={{ fontFamily: 'Thmanyah, Almarai, system-ui, sans-serif' }}
                        lang={isRTL ? 'ar' : 'en'}
                        title={cls.subject}
                      >
                        {cls.subject}
                      </h3>

                      {/* Details */}
                      <div className={`flex items-center gap-1.5 text-xs font-semibold mb-3 ${isCurrent ? 'text-white/80' : 'text-slate-600'}`}>
                        <Users className="w-3.5 h-3.5" strokeWidth={2.5} />
                        <span className="line-clamp-1">{t.students.grade} {cls.grade}-{cls.section}</span>
                        {cls.room && (
                          <>
                            <span>•</span>
                            <span className="line-clamp-1">{cls.room}</span>
                          </>
                        )}
                      </div>

                      {/* Action Button */}
                      <div className="w-full">
                        {cls.attendance_taken ? (
                          <div className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-all duration-300 ${
                            isCurrent 
                              ? 'bg-white/20 backdrop-blur-sm border border-white/30' 
                              : 'bg-emerald-50 border border-emerald-200'
                          }`}>
                            <CheckCircle2 className={`w-4 h-4 ${isCurrent ? 'text-white' : 'text-emerald-600'}`} strokeWidth={2.5} />
                            <span className={`font-bold text-sm tabular-nums ${isCurrent ? 'text-white' : 'text-emerald-700'}`}>
                              {cls.present_count}/{cls.total_students}
                            </span>
                          </div>
                        ) : (isCurrent || isPast) ? (
                          <Link
                            href={`/attendance/scanner?${new URLSearchParams({
                              grade: cls.grade,
                              section: cls.section,
                              subject: cls.subject,
                              period: cls.period_number.toString(),
                              ...(cls.session_id && { sessionId: cls.session_id }),
                            }).toString()}`}
                            className={`group/btn flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-bold text-sm transition-all duration-300 w-full ${
                              isCurrent
                                ? 'bg-white text-purple-600 hover:bg-white/90 hover:scale-[1.02] active:scale-[0.98]'
                                : 'bg-gradient-to-r from-purple-500 to-violet-600 text-white hover:from-purple-600 hover:to-violet-700 hover:scale-[1.02] active:scale-[0.98]'
                            }`}
                          >
                            <Sparkles className="w-4 h-4 group-hover/btn:rotate-12 transition-transform" strokeWidth={2.5} />
                            <span className="whitespace-nowrap">{t.stats.takeAttendance}</span>
                          </Link>
                        ) : (
                          <div className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-100 border border-slate-200">
                            <Circle className="w-4 h-4 text-slate-400" strokeWidth={2} />
                            <span className="text-sm font-semibold text-slate-500">{language === 'ar' ? 'لم تبدأ' : 'Not Started'}</span>
                          </div>
                        )}
                      </div>

                      {/* Countdown for upcoming */}
                      {isUpcoming && getCountdown(cls) && (
                        <div className="mt-2 text-center">
                          <span className="text-xs font-semibold text-slate-500">{getCountdown(cls)}</span>
                        </div>
                      )}

                      {/* Progress for current */}
                      {isCurrent && (
                        <div className="mt-3 pt-3 border-t border-white/20">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-semibold text-white/70">{language === 'ar' ? 'التقدم' : 'Progress'}</span>
                            <span className="text-xs font-black text-white tabular-nums">{Math.round(getProgressPercentage(cls))}%</span>
                          </div>
                          <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-white rounded-full transition-all duration-1000 ease-linear"
                              style={{ width: `${getProgressPercentage(cls)}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              </div>

              {/* Redesigned Expand/Collapse */}
              {hasMore && (
                <div className="relative mt-6">
                  {/* Fade overlay when collapsed - positioned to not cover buttons */}
                  {!showAll && (
                    <div className="absolute -top-12 left-0 right-0 h-12 bg-gradient-to-t from-white via-white/60 to-transparent pointer-events-none" />
                  )}
                  
                  <button
                    onClick={() => setShowAll(!showAll)}
                    className="group relative w-full flex items-center justify-center gap-3 px-6 py-3 text-sm font-bold transition-all duration-300 rounded-xl overflow-hidden"
                  >
                    {/* Animated background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-50 via-violet-50 to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute inset-0 border-2 border-dashed border-slate-200 group-hover:border-purple-300 rounded-xl transition-colors duration-300" />
                    
                    {/* Content */}
                    <div className="relative flex items-center gap-2">
                      {!showAll ? (
                        <>
                          <div className="flex items-center gap-2 text-slate-700 group-hover:text-purple-600 transition-colors">
                            <span className="font-black">
                              {language === 'ar' ? `+${schedule.length - INITIAL_DISPLAY_COUNT} حصص أخرى` : `+${schedule.length - INITIAL_DISPLAY_COUNT} more classes`}
                            </span>
                            <div className="w-6 h-6 rounded-full bg-slate-200 group-hover:bg-purple-200 flex items-center justify-center transition-colors">
                              <svg 
                                className="w-4 h-4 transition-transform group-hover:translate-y-0.5" 
                                fill="none" 
                                viewBox="0 0 24 24" 
                                stroke="currentColor"
                                strokeWidth={3}
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 text-slate-700 group-hover:text-purple-600 transition-colors">
                            <span className="font-black">
                              {language === 'ar' ? 'عرض أقل' : 'Show less'}
                            </span>
                            <div className="w-6 h-6 rounded-full bg-slate-200 group-hover:bg-purple-200 flex items-center justify-center transition-colors">
                              <svg 
                                className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" 
                                fill="none" 
                                viewBox="0 0 24 24" 
                                stroke="currentColor"
                                strokeWidth={3}
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                              </svg>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
