'use client';

import { motion } from 'framer-motion';
import { Award, Star, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LeaderboardStudent {
  id: number;
  name: string;
  initials: string;
  score: number;
  trend: 'up' | 'down' | 'stable';
  class: string;
}

interface StudentLeaderboardProps {
  students: LeaderboardStudent[];
  title: string;
  type: 'top' | 'attention';
  isLoading?: boolean;
}

export function StudentLeaderboard({ students, title, type, isLoading = false }: StudentLeaderboardProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-200 rounded-xl" />
              <div className="w-12 h-12 bg-slate-200 rounded-xl" />
              <div className="flex-1">
                <div className="h-4 bg-slate-200 rounded w-32 mb-2" />
                <div className="h-3 bg-slate-200 rounded w-24" />
              </div>
              <div className="h-6 bg-slate-200 rounded w-12" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-emerald-500" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      case 'stable':
        return <Minus className="w-4 h-4 text-slate-400" />;
    }
  };

  const getRankBadge = (index: number) => {
    if (type === 'top') {
      switch (index) {
        case 0:
          return {
            bg: 'bg-gradient-to-br from-yellow-400 to-amber-500',
            icon: <Star className="w-5 h-5" fill="currentColor" />,
            shadow: 'shadow-yellow-500/40',
          };
        case 1:
          return {
            bg: 'bg-gradient-to-br from-slate-400 to-gray-500',
            icon: <Star className="w-5 h-5" fill="currentColor" />,
            shadow: 'shadow-slate-500/40',
          };
        case 2:
          return {
            bg: 'bg-gradient-to-br from-orange-400 to-amber-600',
            icon: <Star className="w-5 h-5" fill="currentColor" />,
            shadow: 'shadow-orange-500/40',
          };
        default:
          return {
            bg: 'bg-white border-2 border-slate-300',
            icon: <span className="text-slate-600 font-bold">{index + 1}</span>,
            shadow: '',
          };
      }
    } else {
      return {
        bg: 'bg-gradient-to-br from-orange-400 to-red-500',
        icon: <span className="text-white font-bold">{index + 1}</span>,
        shadow: 'shadow-orange-500/40',
      };
    }
  };

  return (
    <div className="space-y-3">
      {students.map((student, index) => {
        const rankBadge = getRankBadge(index);
        const isTopThree = type === 'top' && index < 3;

        return (
          <motion.div
            key={student.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
              'group flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 hover:scale-[1.02] cursor-pointer',
              isTopThree && index === 0 && 'bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-300 shadow-md shadow-yellow-200/50',
              isTopThree && index === 1 && 'bg-gradient-to-r from-slate-50 to-gray-50 border-2 border-slate-300 shadow-md shadow-slate-200/50',
              isTopThree && index === 2 && 'bg-gradient-to-r from-orange-50 to-amber-50 border-2 border-orange-300 shadow-md shadow-orange-200/50',
              !isTopThree && type === 'top' && 'bg-slate-50 border-2 border-slate-200 hover:border-emerald-300 hover:shadow-md',
              type === 'attention' && 'bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 hover:border-orange-400 hover:shadow-md'
            )}
          >
            {/* Rank Badge */}
            <div className={cn(
              'flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-transform duration-300 group-hover:scale-110',
              rankBadge.bg,
              rankBadge.shadow,
              'shadow-lg'
            )}>
              {rankBadge.icon}
            </div>

            {/* Student Avatar */}
            <div className={cn(
              'flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md',
              type === 'top' ? 'bg-gradient-to-br from-emerald-400 to-green-500' : 'bg-gradient-to-br from-orange-400 to-red-500'
            )}>
              {student.initials}
            </div>

            {/* Student Info */}
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-slate-900 truncate">{student.name}</div>
              <div className="text-xs text-slate-600">{student.class}</div>
            </div>

            {/* Score & Trend */}
            <div className="flex items-center gap-2">
              <div className="text-right">
                <div className={cn(
                  'text-lg font-bold',
                  type === 'top' ? 'text-emerald-600' : 'text-orange-600'
                )}>
                  {student.score}
                </div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                  {type === 'top' ? 'Score' : 'Issues'}
                </div>
              </div>
              {getTrendIcon(student.trend)}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
