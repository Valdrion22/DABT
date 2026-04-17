/**
 * Achievements Card Component
 * Gamification element showing teacher achievements
 */

import { memo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Award, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Achievement {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  earned: boolean;
}

export interface AchievementsCardProps {
  achievements: Achievement[];
  className?: string;
}

export const AchievementsCard = memo(function AchievementsCard({
  achievements,
  className,
}: AchievementsCardProps) {
  return (
    <div
      className={cn(
        'rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 shadow-2xl text-white',
        className
      )}
    >
      <h3 className="text-lg font-bold mb-5 flex items-center gap-2">
        <Award className="w-5 h-5 text-yellow-400" />
        Achievements
      </h3>

      <div className="space-y-3">
        {achievements.map((achievement, index) => (
          <div
            key={index}
            className={cn(
              'relative overflow-hidden rounded-2xl p-4',
              achievement.earned
                ? 'bg-white/10 backdrop-blur-sm border border-white/20'
                : 'bg-white/5 border border-white/10 opacity-50'
            )}
          >
            <div className="flex items-center gap-3">
              <div className={cn('p-2.5 rounded-xl bg-gradient-to-br', achievement.color)}>
                <achievement.icon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-sm">{achievement.title}</h4>
                <p className="text-xs text-slate-300 mt-0.5">{achievement.description}</p>
              </div>
              {achievement.earned && <CheckCircle className="w-5 h-5 text-green-400" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
