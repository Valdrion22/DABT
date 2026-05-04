/**
 * Scanner Mode Configuration
 * Defines UI/UX for each scanner mode
 */

import { UserCheck, ClipboardCheck, LogOut, QrCode } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface ModeConfig {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  icon: LucideIcon;
  gradient: string;
  glowColor: string;
  accentColor: string;
  returnPath: string;
  defaultMode: 'single' | 'multi';
  showClassContext: boolean;
  showStudentList: boolean;
  completionAction: 'save' | 'navigate' | 'confirm';
}

export const SCANNER_MODES: Record<string, ModeConfig> = {
  attendance: {
    id: 'attendance',
    title: 'Attendance Scanner',
    titleAr: 'ماسح الحضور',
    description: 'Scan multiple students quickly',
    descriptionAr: 'امسح عدة طلاب بسرعة',
    icon: UserCheck,
    gradient: 'from-[#58CC02] via-[#6FE003] to-[#58CC02]',
    glowColor: 'shadow-[0_0_40px_rgba(88,204,2,0.3)]',
    accentColor: '#58CC02',
    returnPath: '/dashboard/attendance',
    defaultMode: 'multi',
    showClassContext: true,
    showStudentList: true,
    completionAction: 'save'
  },
  
  behavior: {
    id: 'behavior',
    title: 'Behavior Scanner',
    titleAr: 'ماسح السلوك',
    description: 'Scan student for behavior record',
    descriptionAr: 'امسح الطالب لتسجيل السلوك',
    icon: ClipboardCheck,
    gradient: 'from-[#3B82F6] via-[#60A5FA] to-[#3B82F6]',
    glowColor: 'shadow-[0_0_40px_rgba(59,130,246,0.3)]',
    accentColor: '#3B82F6',
    returnPath: '/dashboard/behavior',
    defaultMode: 'single',
    showClassContext: false,
    showStudentList: false,
    completionAction: 'navigate'
  },
  
  exit: {
    id: 'exit',
    title: 'Exit Scanner',
    titleAr: 'ماسح الخروج',
    description: 'Scan exit permit',
    descriptionAr: 'امسح تصريح الخروج',
    icon: LogOut,
    gradient: 'from-[#FF9600] via-[#FFB84D] to-[#FF9600]',
    glowColor: 'shadow-[0_0_40px_rgba(255,150,0,0.3)]',
    accentColor: '#FF9600',
    returnPath: '/dashboard/exits',
    defaultMode: 'single',
    showClassContext: false,
    showStudentList: false,
    completionAction: 'confirm'
  },
  
  general: {
    id: 'general',
    title: 'QR Scanner',
    titleAr: 'ماسح QR',
    description: 'Scan student QR codes',
    descriptionAr: 'امسح رموز QR للطلاب',
    icon: QrCode,
    gradient: 'from-[#A855F7] via-[#C084FC] to-[#A855F7]',
    glowColor: 'shadow-[0_0_40px_rgba(168,85,247,0.3)]',
    accentColor: '#A855F7',
    returnPath: '/dashboard',
    defaultMode: 'single',
    showClassContext: false,
    showStudentList: false,
    completionAction: 'navigate'
  }
};

export function getModeConfig(mode: string): ModeConfig {
  return SCANNER_MODES[mode] || SCANNER_MODES.general;
}
