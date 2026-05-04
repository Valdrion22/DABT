/**
 * Universal Scanner System
 * Single source of truth for all QR-based scanning operations
 * 
 * Supports 6 scanner types:
 * 1. Attendance Scanner - Record attendance via QR scan
 * 2. Behavior Scanner - Record behavior incidents (positive/negative)
 * 3. Exit Request Scanner - Create and manage exit requests with special timer logic
 * 4. Hallway Checker/Student Status Scanner - Check if student should be where they are
 * 5. Health Card Scanner - Show health privileges (operational only for teachers)
 * 6. Student Affairs Scanner - Full-featured scanner for student affairs staff
 */

// QR Resolution (core)
export {
  resolveStudentFromCardQr,
  type QRResolutionResult,
} from './qr-resolver';

// Attendance Scanner
export {
  recordAttendanceFromQr,
  type AttendanceContext,
  type AttendanceResult,
} from './attendance-scanner';

// Behavior Scanner
export {
  recordBehaviorFromQr,
  recordBehaviorManual,
  type BehaviorContext,
  type BehaviorResult,
} from './behavior-recorder';

// Exit Request Scanner
export {
  createExitRequest,
  startExitTimer,
  recordExitReturn,
  type ExitRequestContext,
  type ExitRequestResult,
} from './exit-request-manager';

// Student Status Checker (Hallway Checker)
export {
  checkStudentStatus,
  type StudentStatusContext,
  type StudentStatusResult,
} from './student-status-checker';

// Health Card Scanner
export {
  checkHealthCard,
  type HealthCardContext,
  type HealthCardResult,
} from './health-card-checker';

// Student Affairs Scanner
export {
  createReferral,
  recordReferralArrival,
  getStudentComprehensiveInfo,
  type ReferralContext,
  type ReferralResult,
} from './referral-manager';
