'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  variant?: 'default' | 'compact';
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  message,
  variant = 'default',
  className,
}: EmptyStateProps) {
  if (variant === 'compact') {
    return (
      <div className={cn('flex items-center gap-4 p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-white border-2 border-slate-200', className)}>
        <div className="relative flex-shrink-0">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-indigo-400 rounded-xl blur-md opacity-30 animate-pulse" />
          <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-md">
            <Icon className="w-6 h-6 text-white animate-pulse" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-slate-900 mb-1">{title}</h4>
          <p className="text-xs text-slate-600 leading-relaxed">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col items-center justify-center py-12 space-y-4', className)}>
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-indigo-400 rounded-full blur-lg opacity-30 animate-pulse" />
        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg">
          <Icon className="w-8 h-8 text-white animate-pulse" />
        </div>
      </div>
      <div className="text-center space-y-2 max-w-sm">
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
      </div>
    </div>
  );
}
