export type ScanResultType =
  | 'attendance_recorded'
  | 'already_recorded'
  | 'invalid_format'
  | 'invalid_signature'
  | 'credential_not_found'
  | 'credential_inactive'
  | 'credential_expired'
  | 'wrong_school'
  | 'unauthorized_role'
  | 'wrong_class'
  | 'outside_with_permission'
  | 'outside_without_permission'
  | 'permission_overdue'
  | 'health_card_valid'
  | 'health_card_expired'
  | 'health_card_revoked'
  | 'error';

export interface ScanResponse {
  ok: boolean;
  result: ScanResultType;
  message: string;
  student?: {
    id: number;
    name: string;
    classId?: string;
    className?: string;
    sectionId?: string;
    sectionName?: string;
    photoUrl?: string;
  };
  credential?: {
    id: string;
    type: string;
    status: string;
    expiresAt?: string;
  };
  attendance?: {
    sessionId: string;
    recordId?: string;
    scannedAt?: string;
    status?: string;
  };
  movement?: {
    status: 'in_class' | 'outside_with_permission' | 'outside_without_permission' | 'overdue' | 'returned';
    destinationName?: string;
    openedAt?: string;
    expectedReturnAt?: string;
    openedByName?: string;
    actionHint?: string;
  };
  healthCard?: {
    id: string;
    type: 'permanent' | 'temporary' | 'annual';
    status: string;
    startDate?: string;
    endDate?: string;
    privileges?: {
      allowMultipleExitsWithoutMisuseReport?: boolean;
      bathroomAnytime?: boolean;
      extraBathroomTimesPerDay?: number;
      earlyBuildingEntry?: boolean;
      leaveBeforeRecessMinutes?: number;
      leaveBeforeDayEndMinutes?: number;
      allowedDestinations?: string[];
      teacherOperationalNote?: string;
    };
  };
  ui?: {
    severity: 'success' | 'warning' | 'error' | 'info';
    title: string;
    description: string;
    primaryActionLabel?: string;
  };
}
