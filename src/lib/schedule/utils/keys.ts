/**
 * Schedule Utility Functions
 * Pure utility functions for schedule operations
 */

/**
 * Create composite key for attendance lookup
 */
export function createAttendanceKey(
  grade: string,
  section: string,
  subject: string,
  periodNumber: number
): string {
  return `${grade}-${section}-${subject}-${periodNumber}`;
}
