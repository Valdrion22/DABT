/**
 * Supabase Database Types
 * Re-exports from split type files for backward compatibility
 */

// Export base types and utilities
export type { Json, Database, Tables, TablesInsert, TablesUpdate, Enums } from './types/base';

// Export individual table types
export type { 
  StudentsTable, 
  StudentEventsTable, 
  StudentProfileCacheTable, 
  StudentRiskAssessmentView 
} from './types/students';

export type { 
  AttendanceLogsTable, 
  AttendanceScanLogsTable 
} from './types/attendance';

export type { 
  ScanSessionsTable 
} from './types/scan-sessions';

export type { 
  ExitRequestsTable, 
  ExitDestinationsTable 
} from './types/exits';

export type { 
  HealthCardsTable, 
  HealthCardTemplatesTable 
} from './types/health';

export type { 
  BehaviorIncidentsTable 
} from './types/behavior';

export type { 
  StudentAffairsReferralsTable, 
  StudentAffairsNotificationsTable 
} from './types/referrals';

export type { 
  UsersTable 
} from './types/users';

export type { 
  StudentCardsTable 
} from './types/cards';

export type {
  ConsentFormsTable,
  GuardianConsentsTable,
  ConsentAuditLogTable
} from './types/consent';

export type {
  SchedulesTable
} from './types/schedules';
