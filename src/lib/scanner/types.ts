/**
 * UNIVERSAL SCANNER TYPES
 * Shared types for all scanner contexts
 */

import type { ResolvedStudent } from './qr-resolution';

export type ScanContext =
  | 'attendance'
  | 'behavior'
  | 'exit_request'
  | 'hallway_check'
  | 'health_check'
  | 'student_affairs_check'
  | 'admin_check';

export type ScanResult =
  // Attendance
  | 'attendance_recorded'
  | 'already_recorded'
  | 'wrong_class'
  | 'session_not_found'
  
  // Behavior
  | 'behavior_recorded'
  
  // Exit
  | 'exit_created'
  | 'exit_updated'
  
  // Hallway check
  | 'outside_with_permission'
  | 'pending_with_teacher'
  | 'overdue'
  | 'outside_without_permission'
  | 'in_class_expected'
  | 'no_current_class'
  
  // Health
  | 'health_card_active'
  | 'health_card_expired'
  | 'health_card_revoked'
  | 'no_health_card'
  
  // Common
  | 'student_resolved'
  | 'invalid_qr'
  | 'student_not_found'
  | 'unauthorized'
  | 'error';

export interface ScanContextParams {
  rawPayload: string;
  scanContext: ScanContext;
  actorUserId: string;
  schoolId: string;
  
  // Attendance context
  classId?: string;
  sectionId?: string;
  grade?: string;
  section?: string;
  scheduleId?: string;
  periodId?: string;
  subjectId?: string;
  subject?: string;
  sessionId?: string;
  date?: string;
  
  // Exit context
  destinationId?: string;
  movementPassId?: string;
  reason?: string;
  
  // Behavior context
  behaviorType?: 'positive' | 'negative';
  incidentType?: string;
  description?: string;
  
  // Location
  scanLocation?: string;
}

export interface ScanResponse {
  ok: boolean;
  result: ScanResult;
  message: string;
  messageAr?: string;
  student?: ResolvedStudent;
  data?: any;
  actions?: ScanAction[];
}

export interface ScanAction {
  id: string;
  label: string;
  labelAr: string;
  variant: 'primary' | 'warning' | 'danger' | 'secondary';
  icon?: string;
  requiresConfirmation?: boolean;
}

export interface ExpectedLocation {
  type: 'class' | 'destination' | 'break' | 'free' | 'unknown';
  label: string;
  labelAr: string;
  className?: string;
  sectionName?: string;
  roomName?: string;
  teacherName?: string;
  subjectName?: string;
}

export interface MovementStatus {
  id: string;
  status: string;
  destinationName?: string;
  destinationNameAr?: string;
  openedByName?: string;
  openedAt?: string;
  expectedReturnAt?: string;
  remainingSeconds?: number;
  overdueSeconds?: number;
  source?: string;
}

export interface HealthPrivileges {
  hasActiveHealthCard: boolean;
  bathroomAnytime?: boolean;
  extraBathroomTimesPerDay?: number;
  allowMultipleExitsWithoutMisuseReport?: boolean;
  earlyBuildingEntry?: boolean;
  operationalNote?: string;
  cardType?: string;
  expiresAt?: string;
}

export interface StudentStatusResponse extends ScanResponse {
  expectedPlace?: ExpectedLocation;
  movement?: MovementStatus;
  healthPrivileges?: HealthPrivileges;
}
