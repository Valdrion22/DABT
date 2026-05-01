export const LEADERSHIP_ROLES = ['principal', 'assistant_principal', 'vice_principal', 'admin'] as const;
export const PRINCIPAL_ROLES = ['principal', 'assistant_principal', 'vice_principal'] as const;
export const STUDENT_AFFAIRS_ROLES = ['student_affairs', ...LEADERSHIP_ROLES] as const;
export const ATTENDANCE_OPERATOR_ROLES = ['attendance_officer', 'teacher', ...LEADERSHIP_ROLES] as const;

export function hasAllowedRole(role: string | null | undefined, allowedRoles: readonly string[]): boolean {
  if (!role) return false;
  return allowedRoles.includes(role);
}
