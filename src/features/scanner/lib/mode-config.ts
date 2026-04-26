/**
 * Scanner mode configuration
 */

export type ScanMode = 'attendance' | 'behavior' | 'exit' | 'exit_return' | 'general';
export type ScanType = 'single' | 'multi';

export interface ModeConfig {
  mode: ScanMode;
  defaultScanType: ScanType;
  accentColor: string;
  accentBg: string;
  accentGlow: string;
  titleEn: string;
  titleAr: string;
  instructionsEn: string;
  instructionsAr: string;
  onSuccessfulScan: 'continue' | 'navigate';
  navigationPattern?: (data: { studentId?: string; permitId?: string }) => string;
}

export const MODE_CONFIGS: Record<ScanMode, ModeConfig> = {
  attendance: {
    mode: 'attendance',
    defaultScanType: 'multi',
    accentColor: '#58CC02', /* Parrot Green */
    accentBg: '#eefbe0',
    accentGlow: '0 0 40px rgba(88,204,2,0.28)',
    titleEn: 'Attendance Scanner',
    titleAr: 'ماسح الحضور',
    instructionsEn: 'Scan student QR codes to mark attendance',
    instructionsAr: 'امسح رموز QR للطلاب لتسجيل الحضور',
    onSuccessfulScan: 'continue',
  },
  behavior: {
    mode: 'behavior',
    defaultScanType: 'single',
    accentColor: '#3B82F6', /* Electric Blue */
    accentBg: '#eff6ff',
    accentGlow: '0 0 40px rgba(59,130,246,0.28)',
    titleEn: 'Behavior Scanner',
    titleAr: 'ماسح السلوك',
    instructionsEn: 'Scan a student to record behavior',
    instructionsAr: 'امسح طالبًا لتسجيل السلوك',
    onSuccessfulScan: 'navigate',
    navigationPattern: ({ studentId }) =>
      `/dashboard/behavior/new?studentId=${studentId}`,
  },
  exit: {
    mode: 'exit',
    defaultScanType: 'single',
    accentColor: '#FF9600', /* Mango Orange */
    accentBg: '#fff4e5',
    accentGlow: '0 0 40px rgba(255,150,0,0.28)',
    titleEn: 'Exit Scanner',
    titleAr: 'ماسح الخروج',
    instructionsEn: 'Scan exit permit to verify',
    instructionsAr: 'امسح تصريح الخروج للتحقق',
    onSuccessfulScan: 'navigate',
    navigationPattern: ({ permitId }) =>
      `/dashboard/exits/verify?permitId=${permitId}`,
  },
  exit_return: {
    mode: 'exit_return',
    defaultScanType: 'single',
    accentColor: '#10B981', /* Emerald Green */
    accentBg: '#d1fae5',
    accentGlow: '0 0 40px rgba(16,185,129,0.28)',
    titleEn: 'Return Scanner',
    titleAr: 'ماسح العودة',
    instructionsEn: 'Scan student QR to mark return',
    instructionsAr: 'امسح رمز الطالب لتسجيل العودة',
    onSuccessfulScan: 'continue',
  },
  general: {
    mode: 'general',
    defaultScanType: 'single',
    accentColor: '#A855F7', /* Duo Purple */
    accentBg: '#f5f3ff',
    accentGlow: '0 0 40px rgba(168,85,247,0.28)',
    titleEn: 'Scanner',
    titleAr: 'الماسح',
    instructionsEn: 'Scan any QR code',
    instructionsAr: 'امسح أي رمز QR',
    onSuccessfulScan: 'continue',
  },
};

export function getModeConfig(mode: ScanMode): ModeConfig {
  return MODE_CONFIGS[mode];
}
