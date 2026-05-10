import type { UserRole } from "@/types";

export const LEADERSHIP_ROLES: UserRole[] = ["admin", "principal", "vice_principal"];
export const ATTENDANCE_ROLES: UserRole[] = [
  "admin",
  "principal",
  "vice_principal",
  "teacher",
  "attendance_officer",
];
export const STUDENT_AFFAIRS_ROLES: UserRole[] = [
  "admin",
  "principal",
  "vice_principal",
  "student_affairs",
];
export const BEHAVIOR_ROLES: UserRole[] = [
  "admin",
  "principal",
  "vice_principal",
  "teacher",
  "yard_supervisor",
  "student_affairs",
  "counselor",
];

export function hasAnyRole(userRoles: readonly UserRole[], allowedRoles: readonly UserRole[]): boolean {
  return userRoles.some((role) => allowedRoles.includes(role));
}
