import { AttendanceConfig } from './types';

export const DEFAULT_ATTENDANCE_CONFIG: AttendanceConfig = {
  // Late if scanned after 10 minutes
  lateThresholdMinutes: 10,
  
  // Critical late if scanned 5 minutes before class ends
  criticalLateMinutes: 5,
  
  // Auto-close session 15 minutes after class ends
  autoCloseAfterMinutes: 15,
  
  // Auto-sync settings
  autoSyncEnabled: true,
  syncIntervalSeconds: 60, // Sync every minute if online
};

export function getAttendanceConfig(): AttendanceConfig {
  // Future: load from user preferences or school settings
  return DEFAULT_ATTENDANCE_CONFIG;
}
