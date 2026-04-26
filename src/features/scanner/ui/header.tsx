/**
 * Scanner Header Component
 * Mode-specific branding and context display
 */

'use client';

import { ModeConfig } from '../config/modes';
import { useTranslation } from '@/lib/i18n';
import { useLanguageContext } from '@/contexts/language-context';

interface ScannerHeaderProps {
  config: ModeConfig;
  scanMode: 'single' | 'multi';
  classContext?: {
    grade?: string | null;
    section?: string | null;
    subject?: string | null;
    period?: string | null;
  };
}

export function ScannerHeader({ config, scanMode, classContext }: ScannerHeaderProps) {
  const { t } = useTranslation();
  const IconComponent = config.icon;

  return (
    <div className="text-center space-y-4 animate-in fade-in slide-in-from-top-4 duration-500">
      {/* Icon with DABT branding */}
      <div className="flex justify-center">
        <div 
          className={`relative flex h-24 w-24 items-center justify-center rounded-[28px] bg-gradient-to-br ${config.gradient} ${config.glowColor} transition-all duration-300 hover:scale-105`}
        >
          <IconComponent className="h-12 w-12 text-white drop-shadow-lg" strokeWidth={2.5} />
          
          {/* Animated pulse ring */}
          <div className="absolute inset-0 rounded-[28px] bg-gradient-to-br from-white/20 to-transparent animate-pulse" />
        </div>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <h1 className="text-4xl font-black text-zinc-900 dark:text-white tracking-tight">
          {config.title}
        </h1>
        <p className="text-lg font-medium text-zinc-600 dark:text-zinc-400">
          {scanMode === 'single' ? t('scanMode.single') : config.description}
        </p>
      </div>

      {/* Class Context (Attendance mode) */}
      {config.showClassContext && classContext?.grade && (
        <div className="flex items-center justify-center gap-2 flex-wrap animate-in fade-in slide-in-from-top-6 duration-700">
          <div className="px-5 py-2.5 bg-white dark:bg-zinc-800 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold text-zinc-900 dark:text-white">
              {t('classContext.grade')} {classContext.grade} - {classContext.section}
            </span>
          </div>
          
          {classContext.subject && (
            <div className="px-5 py-2.5 bg-white dark:bg-zinc-800 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 shadow-sm hover:shadow-md transition-shadow">
              <span className="text-sm font-bold text-zinc-900 dark:text-white">
                {decodeURIComponent(classContext.subject)}
              </span>
            </div>
          )}
          
          {classContext.period && (
            <div className="px-5 py-2.5 bg-white dark:bg-zinc-800 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 shadow-sm hover:shadow-md transition-shadow">
              <span className="text-sm font-bold text-zinc-900 dark:text-white">
                {t('classContext.period')} {classContext.period}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
