/**
 * Dashboard hero section component
 * Displays greeting, current class info, and quick attendance button
 */

import { Calendar, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BlobShape } from '@/components/decorative/blob-shape';
import { GREETINGS, TEST_IDS } from '@/lib/constants/dashboard';
import { NOISE_TEXTURE_SVG } from '@/lib/constants/textures';
import type { TeacherInfo, CurrentClass, DashboardStats } from '@/lib/types/dashboard';

interface DashboardHeroProps {
  teacher: TeacherInfo;
  currentClass: CurrentClass | null;
  stats: DashboardStats;
  onTakeAttendance: () => void;
}

/**
 * Hero section with gradient background and current class information
 */
export function DashboardHero({
  teacher,
  currentClass,
  stats,
  onTakeAttendance,
}: DashboardHeroProps) {
  // Defensive checks to prevent crashes
  if (!teacher || !stats) {
    return (
      <div className="rounded-[var(--radius-xl)] p-8 bg-zinc-100 animate-pulse mb-6">
        <div className="h-32 bg-zinc-200 rounded" />
      </div>
    );
  }

  const greeting = GREETINGS[teacher.greeting] || GREETINGS.morning;

  return (
    <div
      data-testid={TEST_IDS.hero}
      className="group relative overflow-hidden rounded-[var(--radius-xl)] p-8 text-white mb-6"
      style={{
        background: 'radial-gradient(ellipse at 25% 45%, #8B5CF6 0%, #7C3AED 25%, #6D28D9 50%, #1E293B 85%)',
      }}
    >
      {/* Animated gradient overlay */}
      <div 
        className="animated-gradient absolute inset-0 opacity-20 pointer-events-none"
        style={{
          background: 'linear-gradient(-45deg, #5B21B6 0%, #7C3AED 20%, #8B5CF6 40%, #A78BFA 60%, #C4B5FD 80%, #DDD6FE 100%)',
          backgroundSize: '400% 400%',
        }}
        aria-hidden="true"
      />
      
      {/* Premium noise texture */}
      <div 
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ backgroundImage: NOISE_TEXTURE_SVG }}
        aria-hidden="true"
      />

      {/* Decorative background elements with modern positioning */}
      <div className="absolute inset-0 opacity-15" aria-hidden="true">
        <BlobShape variant="primary" className="absolute top-10 right-20 animate-float" />
        <BlobShape variant="secondary" className="absolute bottom-10 left-32 w-48 h-48 animate-pulse-slow" />
        
        {/* Additional modern gradient orbs - pure purple */}
        <div 
          className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%)',
          }}
        />
        <div 
          className="absolute bottom-1/4 right-1/4 w-56 h-56 rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(124, 58, 237, 0.4) 0%, transparent 70%)',
          }}
        />
      </div>

      <div className="relative z-10 flex items-start justify-between">
        {/* Left side content */}
        <div>
          <p className="text-sm font-bold mb-2 opacity-90 tracking-wider uppercase">
            TEACHER DASHBOARD
          </p>
          <h1 className="text-4xl font-bold mb-3 drop-shadow-lg">
            {greeting}, {teacher.name}
          </h1>
          <div className="flex items-center gap-6 text-sm backdrop-blur-sm bg-white/10 rounded-full px-4 py-2 inline-flex">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span className="font-medium">{stats.classesToday} classes today</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" aria-hidden="true" />
              <span className="font-medium">{stats.studentsMarked} students marked</span>
            </div>
          </div>
        </div>

        {/* Right side - Current class and attendance button */}
        {currentClass && (
          <div className="text-right backdrop-blur-md bg-white/10 rounded-2xl p-6 border border-white/20">
            <div className="inline-flex items-center gap-2 mb-2 bg-white/20 rounded-full px-3 py-1">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <p className="text-xs font-bold uppercase tracking-wider">NOW</p>
            </div>
            <p className="text-xl font-bold mb-1 drop-shadow" dir="rtl" lang="ar">
              {currentClass.nameArabic}
            </p>
            <p className="text-sm mb-1 opacity-90 font-medium">
              {currentClass.startTime}-{currentClass.endTime} • {currentClass.room}
            </p>
            <p className="text-sm mb-4 opacity-90 font-medium">
              {currentClass.totalStudents - currentClass.markedStudents}/{currentClass.totalStudents} not marked
            </p>
            <Button
              onClick={onTakeAttendance}
              data-testid={TEST_IDS.takeAttendanceButton}
              className="bg-white hover:bg-white/95 font-bold shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
              style={{ 
                color: 'var(--color-button-primary)',
                background: 'var(--gradient-button-light)',
              }}
            >
              Take Attendance
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
