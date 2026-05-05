/**
 * Scanner State Panel - Inline error/warning display
 * 
 * Replaces silent redirects with clear user-facing messages.
 */

import Link from 'next/link';
import { AlertTriangle, XCircle, Info, ArrowLeft } from 'lucide-react';

interface ScannerStatePanelProps {
  title: string;
  titleEn: string;
  message: string;
  messageEn: string;
  tone: 'error' | 'warning' | 'info';
  backHref: string;
}

export function ScannerStatePanel({
  title,
  titleEn,
  message,
  messageEn,
  tone,
  backHref,
}: ScannerStatePanelProps) {
  const Icon = tone === 'error' ? XCircle : tone === 'warning' ? AlertTriangle : Info;
  const bgColor = tone === 'error' ? 'bg-red-50' : tone === 'warning' ? 'bg-amber-50' : 'bg-blue-50';
  const borderColor = tone === 'error' ? 'border-red-200' : tone === 'warning' ? 'border-amber-200' : 'border-blue-200';
  const iconColor = tone === 'error' ? 'text-red-600' : tone === 'warning' ? 'text-amber-600' : 'text-blue-600';
  const textColor = tone === 'error' ? 'text-red-900' : tone === 'warning' ? 'text-amber-900' : 'text-blue-900';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20 flex items-center justify-center p-4" dir="rtl">
      <div className={`max-w-md w-full rounded-3xl border-2 ${borderColor} ${bgColor} p-8 shadow-lg`}>
        <div className="flex flex-col items-center text-center">
          <div className={`w-20 h-20 rounded-full ${bgColor} flex items-center justify-center mb-4`}>
            <Icon className={`w-10 h-10 ${iconColor}`} strokeWidth={2} />
          </div>
          
          <h2 className={`text-2xl font-bold ${textColor} mb-2`} style={{ fontFamily: 'Thmanyah, system-ui, sans-serif' }}>
            {title}
          </h2>
          <p className={`text-sm font-semibold ${textColor} opacity-70 mb-4`}>
            {titleEn}
          </p>
          
          <p className={`text-base ${textColor} mb-6`} style={{ fontFamily: 'Thmanyah, system-ui, sans-serif' }}>
            {message}
          </p>
          <p className={`text-sm ${textColor} opacity-70 mb-8`}>
            {messageEn}
          </p>
          
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-700 transition-colors shadow-lg shadow-purple-500/25"
          >
            <ArrowLeft className="w-5 h-5 rotate-180" />
            <span>العودة</span>
            <span className="text-sm opacity-80">Go Back</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
