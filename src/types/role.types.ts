export type UserRole =
  | "admin"
  | "principal"
  | "vice_principal"
  | "teacher"
  | "student_affairs"
  | "attendance_officer"
  | "activities_specialist"
  | "yard_supervisor"
  | "counselor"
  | "parent"
  | "guardian";

export type Permission =
  | "students:read"
  | "students:write"
  | "attendance:read"
  | "attendance:write"
  | "exits:read"
  | "exits:write"
  | "behavior:read"
  | "behavior:write"
  | "cards:read"
  | "cards:write"
  | "settings:read"
  | "settings:write"
  | "audit:read";

export interface ProfileRole {
  id: string;
  profileId: string;
  schoolId: string;
  role: UserRole;
  isPrimary: boolean;
  createdAt: string;
}
