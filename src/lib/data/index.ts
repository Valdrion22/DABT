/**
 * Data Layer - Central Export
 * All React Query hooks for data fetching
 */

// Students
export {
  useStudents,
  useStudent,
  useStudentSearch,
  useUpdateStudent,
  useStudentsByClass,
} from './students';

// Attendance
export {
  useTodayAttendance,
  useAttendanceLogs,
  useStudentAttendance,
} from './attendance';

// Behavior
export {
  useIncidentQueue,
  useIncident,
  useStudentBehavior,
  useIncidentTypes,
} from './behavior';

// Exits
export {
  useExitPasses,
  useTodayExits,
  useStudentExits,
} from './exits';
