import { AttendanceStatus, AttendanceConfig } from './types';
import { getAttendanceConfig } from './config';

/**
 * Calculate attendance status based on scan time
 */
export function calculateAttendanceStatus(
  classStartTime: Date,
  scanTime: Date,
  config: AttendanceConfig = getAttendanceConfig()
): AttendanceStatus {
  const minutesLate = Math.floor(
    (scanTime.getTime() - classStartTime.getTime()) / (1000 * 60)
  );

  if (minutesLate <= config.lateThresholdMinutes) {
    return 'present';
  }

  return 'late';
}

/**
 * Check if student is critically late (near end of class)
 */
export function isCriticallyLate(
  classStartTime: Date,
  classEndTime: Date,
  scanTime: Date,
  config: AttendanceConfig = getAttendanceConfig()
): boolean {
  const minutesUntilEnd = Math.floor(
    (classEndTime.getTime() - scanTime.getTime()) / (1000 * 60)
  );

  return minutesUntilEnd <= config.criticalLateMinutes;
}

/**
 * Check if session should auto-close
 */
export function shouldAutoClose(
  classEndTime: Date,
  now: Date = new Date(),
  config: AttendanceConfig = getAttendanceConfig()
): boolean {
  const minutesSinceEnd = Math.floor(
    (now.getTime() - classEndTime.getTime()) / (1000 * 60)
  );

  return minutesSinceEnd >= config.autoCloseAfterMinutes;
}
