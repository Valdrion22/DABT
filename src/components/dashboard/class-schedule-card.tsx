/**
 * Class Schedule Card Component
 * Displays upcoming classes with current class highlighted
 */

import { memo } from 'react';
import { Clock, Users, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ClassInfo {
  time: string;
  subject: string;
  subjectEn: string;
  grade: string;
  room: string;
  students: number;
  status: 'current' | 'upcoming' | 'completed';
}

export interface ClassScheduleCardProps {
  classes: ClassInfo[];
  className?: string;
}

export const ClassScheduleCard = memo(function ClassScheduleCard({
  classes,
  className,
}: ClassScheduleCardProps) {
  return (
    <div className={cn('rounded-3xl bg-white border border-slate-200 p-6 shadow-lg', className)}>
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-slate-900">Today&apos;s Classes</h3>
        <Clock className="w-5 h-5 text-slate-400" />
      </div>

      <div className="space-y-3">
        {classes.map((cls, index) => (
          <div
            key={index}
            className={cn(
              'relative overflow-hidden rounded-2xl p-4 transition-all duration-300',
              cls.status === 'current' &&
                'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/30',
              cls.status === 'upcoming' && 'bg-slate-50 hover:bg-slate-100',
              cls.status === 'completed' && 'bg-slate-50 opacity-60'
            )}
          >
            {cls.status === 'current' && (
              <div className="absolute top-2 right-2">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/20 backdrop-blur-sm text-xs font-medium">
                  <Activity className="w-3 h-3" />
                  Now
                </span>
              </div>
            )}

            <div className="flex items-start gap-3">
              <div
                className={cn(
                  'text-center min-w-[50px]',
                  cls.status === 'current' ? 'text-white' : 'text-slate-900'
                )}
              >
                <div className="text-lg font-bold">{cls.time}</div>
              </div>
              <div className="flex-1">
                <h4
                  className={cn(
                    'font-bold mb-1',
                    cls.status === 'current' ? 'text-white' : 'text-slate-900'
                  )}
                  dir="rtl"
                >
                  {cls.subject}
                </h4>
                <p
                  className={cn(
                    'text-sm mb-2',
                    cls.status === 'current' ? 'text-purple-100' : 'text-slate-600'
                  )}
                >
                  {cls.grade} • {cls.room}
                </p>
                <div
                  className={cn(
                    'flex items-center gap-1 text-xs',
                    cls.status === 'current' ? 'text-purple-100' : 'text-slate-500'
                  )}
                >
                  <Users className="w-3 h-3" />
                  <span>{cls.students} students</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
