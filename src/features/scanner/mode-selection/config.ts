/**
 * Mode Selection Configuration
 */

import { UserCheck, LogOut, AlertCircle } from 'lucide-react';
import type { ModeOption } from './types';

export const MODES: ModeOption[] = [
  {
    id: 'attendance',
    titleEn: 'Take Attendance',
    titleAr: 'تسجيل الحضور',
    descriptionEn: 'Scan student QR codes to mark attendance',
    descriptionAr: 'امسح رموز QR للطلاب لتسجيل الحضور',
    icon: UserCheck,
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    path: '/dashboard/scanner?mode=attendance'
  },
  {
    id: 'exit',
    titleEn: 'Record Exit',
    titleAr: 'تسجيل خروج',
    descriptionEn: 'Issue hall passes and track student exits',
    descriptionAr: 'إصدار تصاريح المرور وتتبع خروج الطلاب',
    icon: LogOut,
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
    path: '/dashboard/scanner?mode=exit'
  },
  {
    id: 'behavior',
    titleEn: 'Record Behavior',
    titleAr: 'تسجيل سلوك',
    descriptionEn: 'Document behavior incidents and violations',
    descriptionAr: 'توثيق حوادث السلوك والمخالفات',
    icon: AlertCircle,
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    path: '/dashboard/scanner?mode=behavior'
  }
];
