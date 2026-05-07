'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Star, TrendingUp, TrendingDown, Minus, ChevronLeft, ChevronRight } from 'lucide-react';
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
  const [currentPage, setCurrentPage] = useState(0);
  const studentsPerPage = 5;
  const totalPages = Math.ceil(students.length / studentsPerPage);
  const startIndex = currentPage * studentsPerPage;
  const endIndex = startIndex + studentsPerPage;
  const currentStudents = students.slice(startIndex, endIndex);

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

  // If no students, show empty state
  if (students.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
          <Award className="w-8 h-8 text-slate-400" />
        </div>
        <p className="text-slate-600 font-semibold mb-1">
          {type === 'top' ? 'لا توجد سجلات سلوك بعد' : 'لا يوجد طلاب يحتاجون اهتمام'}
        </p>
        <p className="text-sm text-slate-500">
          {type === 'top' 
            ? 'ابدأ بتسجيل السلوك الإيجابي للطلاب' 
            : 'جميع الطلاب يتصرفون بشكل جيد'}
        </p>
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
      {/* Student Cards */}
      <div className="space-y-3">
        {currentStudents.map((student, index) => {
          const actualIndex = startIndex + index;
          const rankBadge = getRankBadge(actualIndex);
          const isTopThree = type === 'top' && actualIndex < 3;

          return (
            <motion.div
              key={student.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={cn(
                'group flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 hover:scale-[1.02] cursor-pointer',
                isTopThree && actualIndex === 0 && 'bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-300 shadow-md shadow-yellow-200/50',
                isTopThree && actualIndex === 1 && 'bg-gradient-to-r from-slate-50 to-gray-50 border-2 border-slate-300 shadow-md shadow-slate-200/50',
                isTopThree && actualIndex === 2 && 'bg-gradient-to-r from-orange-50 to-amber-50 border-2 border-orange-300 shadow-md shadow-orange-200/50',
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

      {/* Pagination Controls - Only show if more than 5 students */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
            disabled={currentPage === 0}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all duration-300',
              currentPage === 0
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-lg hover:scale-105 active:scale-95'
            )}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>السابق</span>
          </button>

          <div className="flex items-center gap-2">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i)}
                className={cn(
                  'w-8 h-8 rounded-lg font-semibold text-sm transition-all duration-300',
                  currentPage === i
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <button
            onClick={() => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))}
            disabled={currentPage === totalPages - 1}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all duration-300',
              currentPage === totalPages - 1
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-lg hover:scale-105 active:scale-95'
            )}
          >
            <span>التالي</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
