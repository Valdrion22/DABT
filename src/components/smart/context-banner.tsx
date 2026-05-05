/**
 * Smart Context Banner
 * Shows teacher what's happening now and what filters are applied
 * This is the UI that makes users say "WOW!"
 */

'use client';

import { useEffect, useState } from 'react';
import { Clock, BookOpen, Users, Sparkles } from 'lucide-react';

interface SmartContext {
  currentClass: {
    grade: string;
    section: string;
    subject: string;
    period: number;
    startTime: string;
    endTime: string;
  } | null;
  nextClass: {
    grade: string;
    section: string;
    subject: string;
    startTime: string;
  } | null;
  smartFilters: {
    suggestedGrade: string | null;
    suggestedSection: string | null;
    reason: string;
  };
  metadata: {
    isTeachingNow: boolean;
    minutesUntilNextClass: number | null;
  };
  performance: {
    computedInMs: number;
  };
}

interface ContextBannerProps {
  teacherId: string;
  onFiltersChange?: (filters: { grade?: string; section?: string }) => void;
}

export function ContextBanner({ teacherId, onFiltersChange }: ContextBannerProps) {
  const [context, setContext] = useState<SmartContext | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    async function loadContext() {
      try {
        const response = await fetch(`/api/teacher/context?teacherId=${teacherId}`);
        if (response.ok) {
          const data = await response.json();
          setContext(data);
          
          // Auto-apply smart filters
          if (data.smartFilters.suggestedGrade) {
            onFiltersChange?.({
              grade: data.smartFilters.suggestedGrade,
              section: data.smartFilters.suggestedSection || undefined,
            });
          }
        }
      } catch (error) {

        console.error('Failed to load context:', error);
      } finally {
        setLoading(false);
      }
    }
    
    loadContext();
    
    // Refresh every 5 minutes (class periods don't change faster than this)
    const interval = setInterval(loadContext, 300000);
    return () => clearInterval(interval);
  }, [teacherId, onFiltersChange]);
  
  if (loading || !context) return null;
  
  // If teaching now, show current class banner
  if (context.currentClass) {
    return (
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-lg shadow-lg mb-4">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-lg">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span className="font-semibold">Currently Teaching</span>
            </div>
            <p className="text-sm opacity-90">
              {context.currentClass.grade}-{context.currentClass.section} • {context.currentClass.subject} • Period {context.currentClass.period}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-sm">
              <Clock className="w-4 h-4" />
              <span>{context.currentClass.startTime} - {context.currentClass.endTime}</span>
            </div>
          </div>
        </div>
        
        <div className="mt-3 flex items-center gap-2 text-sm bg-white/10 px-3 py-2 rounded">
          <Users className="w-4 h-4" />
          <span>Smart Filter: Showing only students from this class</span>
          <button
            onClick={() => onFiltersChange?.({})}
            className="ml-auto text-xs underline hover:no-underline"
          >
            Show All Students
          </button>
        </div>
        
        {context.performance.computedInMs < 50 && (
          <div className="mt-2 text-xs opacity-75">
            ⚡ Loaded in {context.performance.computedInMs.toFixed(0)}ms
          </div>
        )}
      </div>
    );
  }
  
  // If next class is soon, show preparation banner
  if (context.nextClass && context.metadata.minutesUntilNextClass !== null && context.metadata.minutesUntilNextClass <= 10) {
    return (
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-4 rounded-lg shadow-lg mb-4">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-lg">
            <Clock className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span className="font-semibold">Next Class in {context.metadata.minutesUntilNextClass} minutes</span>
            </div>
            <p className="text-sm opacity-90">
              {context.nextClass.grade}-{context.nextClass.section} • {context.nextClass.subject}
            </p>
          </div>
        </div>
        
        <div className="mt-3 flex items-center gap-2 text-sm bg-white/10 px-3 py-2 rounded">
          <Users className="w-4 h-4" />
          <span>Smart Filter: Showing students for your next class</span>
          <button
            onClick={() => onFiltersChange?.({})}
            className="ml-auto text-xs underline hover:no-underline"
          >
            Show All Students
          </button>
        </div>
      </div>
    );
  }
  
  return null;
}
