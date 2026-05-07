/**
 * Migration helpers for transitioning from old schema to new schema
 * 
 * Old → New table mappings:
 * - users → profiles + profile_roles
 * - scan_sessions → attendance_sessions
 * - attendance_logs → attendance_records
 * - behavior_incidents → behavior_records
 * - teachers → profiles (with teacher role)
 * - schedule_templates → day_templates + periods
 * - exit_destinations → exit_destinations (canonical)
 */

export const TABLE_MAPPING = {
  // Old table name → New table name(s)
  users: ['profiles', 'profile_roles'],
  scan_sessions: ['attendance_sessions'],
  attendance_logs: ['attendance_records'],
  behavior_incidents: ['behavior_records'],
  teachers: ['profiles'], // with role filter
  schedule_templates: ['day_templates', 'periods'],
  exit_destinations: ['exit_destinations'], // now canonical
} as const;

export const COLUMN_MAPPING = {
  // users → profiles
  users_to_profiles: {
    id: 'id',
    full_name_ar: 'full_name_ar',
    full_name_en: 'full_name_en',
    email: 'email',
    phone: 'phone',
    school_id: 'school_id',
    role: 'active_role',
    active: 'is_active',
  },
  
  // scan_sessions → attendance_sessions
  scan_sessions_to_attendance_sessions: {
    id: 'id',
    school_id: 'school_id',
    class_id: 'class_id',
    section_id: 'section_id',
    period_number: 'period_id', // needs lookup
    session_date: 'attendance_date',
    teacher_id: 'started_by', // profile_id
    status: 'status',
    present_count: 'present_count',
    total_students: 'expected_count',
    started_at: 'started_at',
    ended_at: 'finalized_at',
  },
  
  // attendance_logs → attendance_records
  attendance_logs_to_attendance_records: {
    id: 'id',
    school_id: 'school_id',
    session_id: 'session_id',
    student_id: 'student_id',
    status: 'status',
    attendance_status: 'status',
    card_id: 'scanned_card_id',
    scanned_at: 'marked_at',
    notes: 'notes',
  },
  
  // behavior_incidents → behavior_records
  behavior_incidents_to_behavior_records: {
    id: 'id',
    school_id: 'school_id',
    student_id: 'student_id',
    teacher_id: 'recorded_by', // profile_id
    type: 'behavior_type',
    violation_category: 'category',
    severity_level: 'severity',
    title: 'title',
    description: 'description',
    incident_time: 'occurred_at',
  },
} as const;

/**
 * Status mapping helpers
 */
export const STATUS_MAPPING = {
  // scan_sessions status → attendance_sessions status
  scan_session_status: {
    active: 'open',
    completed: 'finalized',
    cancelled: 'cancelled',
  },
  
  // attendance_logs status → attendance_records status
  attendance_status: {
    present: 'present',
    absent: 'absent',
    late: 'late',
    excused: 'excused',
  },
} as const;

/**
 * Helper to check if a table name is from the old schema
 */
export function isOldTable(tableName: string): boolean {
  return tableName in TABLE_MAPPING;
}

/**
 * Get new table name(s) for an old table
 */
export function getNewTables(oldTable: keyof typeof TABLE_MAPPING): readonly string[] {
  return TABLE_MAPPING[oldTable];
}

/**
 * Migration warning message
 */
export function getMigrationWarning(oldTable: string): string {
  if (!isOldTable(oldTable)) {
    return '';
  }
  
  const newTables = getNewTables(oldTable as keyof typeof TABLE_MAPPING);
  return `⚠️ MIGRATION WARNING: Table '${oldTable}' is deprecated. Use '${newTables.join("', '")}' instead.`;
}
