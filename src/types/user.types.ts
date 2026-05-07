import type { UserRole } from "./role.types";

export interface School {
  id: string;
  nameAr: string;
  nameEn: string | null;
  code: string;
  timezone: string;
  isActive: boolean;
}

export interface UserProfile {
  id: string;
  authUserId: string;
  schoolId: string;
  fullNameAr: string;
  fullNameEn: string | null;
  username: string | null;
  email: string | null;
  phone: string | null;
  preferredLanguage: string;
  activeRole: UserRole | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthContext {
  profile: UserProfile;
  roles: UserRole[];
  schoolId: string;
}
