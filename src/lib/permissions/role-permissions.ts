/**
 * Role-Based Permission System
 * 
 * Defines granular permissions for each role in the system
 * Used for UI rendering and API authorization
 * 
 * @example
 * ```typescript
 * import { hasPermission } from '@/lib/permissions/role-permissions';
 * 
 * if (hasPermission(userRole, 'health_cards', 'create')) {
 *   // Show create health card button
 * }
 * ```
 */

export type UserRole =
  | 'principal'
  | 'vice_principal'
  | 'teacher'
  | 'attendance_officer' // Absence Officer
  | 'student_affairs'
  | 'activities_specialist'
  | 'parent'
  | 'staff'
  | 'admin';

export type ResourceType =
  | 'students'
  | 'attendance'
  | 'exits'
  | 'behavior'
  | 'health_cards'
  | 'referrals'
  | 'users'
  | 'schools'
  | 'reports'
  | 'settings'
  | 'schedule'
  | 'audit_logs'
  | 'cards_printing';

export type Action = 'create' | 'read' | 'update' | 'delete' | 'manage';

export interface Permission {
  resource: ResourceType;
  actions: Action[];
  conditions?: {
    /** Can only access own records */
    ownOnly?: boolean;
    /** Can only access records in same school */
    sameSchool?: boolean;
    /** Can only access specific fields */
    fields?: string[];
    /** Custom condition function */
    custom?: (context: PermissionContext) => boolean;
  };
}

export interface PermissionContext {
  userId: string;
  schoolId: string;
  role: UserRole;
  resourceOwnerId?: string;
  resourceSchoolId?: string;
}

/**
 * Complete permission matrix for all roles
 */
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  // ============================================================================
  // PRINCIPAL - Full school access
  // ============================================================================
  principal: [
    { resource: 'students', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'attendance', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'exits', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'behavior', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'health_cards', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'referrals', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'users', actions: ['create', 'read', 'update'] }, // Cannot delete users
    { resource: 'reports', actions: ['create', 'read'] },
    { resource: 'settings', actions: ['read', 'update'] },
    { resource: 'schedule', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'audit_logs', actions: ['read'] },
    { resource: 'cards_printing', actions: ['create', 'read'] },
  ],

  // ============================================================================
  // VICE PRINCIPAL (Assistant Principal) - Restricted access
  // ============================================================================
  vice_principal: [
    { resource: 'students', actions: ['read', 'update'] }, // Cannot create/delete
    { resource: 'attendance', actions: ['read', 'update'] }, // Cannot create/delete
    { resource: 'exits', actions: ['read', 'update'] }, // Can approve/mark returns
    { resource: 'behavior', actions: ['read', 'update'] }, // Can review, cannot delete
    { 
      resource: 'health_cards', 
      actions: ['read'], // Can view, cannot create/edit
      conditions: {
        fields: ['id', 'student_id', 'condition_type', 'allow_early_dismissal', 
                 'allow_assembly_entry', 'allow_recess_entry', 'extra_time_minutes',
                 'min_exit_duration_minutes', 'max_exits_per_day', 'expires_at', 'is_active'],
      },
    },
    { 
      resource: 'referrals', 
      actions: ['read', 'update'], // Can review, cannot make final decisions
      conditions: {
        custom: (ctx: PermissionContext) => {
          // VP can update arrival status but not final admin decisions
          return true; // Implement in API layer
        },
      },
    },
    { resource: 'users', actions: ['read'] }, // View only
    { resource: 'reports', actions: ['read'] }, // View only
    { resource: 'settings', actions: ['read'] }, // View only, cannot change
    { resource: 'schedule', actions: ['read'] }, // View only, cannot modify
    { resource: 'audit_logs', actions: ['read'] },
    { resource: 'cards_printing', actions: ['read'] }, // View only
  ],

  // ============================================================================
  // TEACHER - Classroom management
  // ============================================================================
  teacher: [
    { 
      resource: 'students', 
      actions: ['read'],
      conditions: {
        sameSchool: true,
        fields: ['id', 'full_name_ar', 'full_name_en', 'grade', 'section', 
                 'gender', 'card_type', 'attendance_status', 'last_scan_at'],
      },
    },
    { 
      resource: 'attendance', 
      actions: ['create', 'read'],
      conditions: {
        ownOnly: true, // Only own attendance sessions
        sameSchool: true,
      },
    },
    { 
      resource: 'exits', 
      actions: ['create', 'read', 'update'],
      conditions: {
        ownOnly: true, // Only exits they created
        sameSchool: true,
      },
    },
    { 
      resource: 'behavior', 
      actions: ['create', 'read'],
      conditions: {
        ownOnly: true, // Only own observations unless shared
        sameSchool: true,
      },
    },
    { 
      resource: 'health_cards', 
      actions: ['read'],
      conditions: {
        sameSchool: true,
        fields: ['id', 'student_id', 'condition_type', 'allow_early_dismissal',
                 'allow_assembly_entry', 'allow_recess_entry', 'extra_time_minutes',
                 'min_exit_duration_minutes', 'max_exits_per_day', 'requires_scan_return'],
      },
    },
    { resource: 'referrals', actions: ['create', 'read'], conditions: { ownOnly: true } },
    { resource: 'reports', actions: ['read'], conditions: { ownOnly: true } },
    { resource: 'schedule', actions: ['read'], conditions: { ownOnly: true } },
  ],

  // ============================================================================
  // ABSENCE OFFICER (Attendance Officer) - Attendance management
  // ============================================================================
  attendance_officer: [
    { resource: 'students', actions: ['read'], conditions: { sameSchool: true } },
    { 
      resource: 'attendance', 
      actions: ['read', 'update'], // Can correct attendance
      conditions: { sameSchool: true },
    },
    { resource: 'exits', actions: ['read'], conditions: { sameSchool: true } },
    { resource: 'behavior', actions: ['read'], conditions: { sameSchool: true } },
    { 
      resource: 'health_cards', 
      actions: ['read'],
      conditions: {
        sameSchool: true,
        fields: ['id', 'student_id', 'extra_time_minutes', 'allow_early_dismissal'],
      },
    },
    { resource: 'reports', actions: ['create', 'read'] },
    { resource: 'audit_logs', actions: ['read'] }, // Can view attendance audit logs
  ],

  // ============================================================================
  // STUDENT AFFAIRS - Student services
  // ============================================================================
  student_affairs: [
    { resource: 'students', actions: ['read', 'update'], conditions: { sameSchool: true } },
    { resource: 'attendance', actions: ['read'], conditions: { sameSchool: true } },
    { resource: 'exits', actions: ['read', 'update'], conditions: { sameSchool: true } },
    { resource: 'behavior', actions: ['read'], conditions: { sameSchool: true } },
    { resource: 'health_cards', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'referrals', actions: ['read', 'update'] }, // Can confirm arrival
    { resource: 'reports', actions: ['create', 'read'] },
    { resource: 'cards_printing', actions: ['create', 'read'] },
  ],

  // ============================================================================
  // ACTIVITIES SPECIALIST - Limited access
  // ============================================================================
  activities_specialist: [
    { resource: 'students', actions: ['read'], conditions: { sameSchool: true } },
    { resource: 'attendance', actions: ['read'], conditions: { sameSchool: true } },
    { resource: 'exits', actions: ['read'], conditions: { sameSchool: true } },
    { resource: 'behavior', actions: ['create', 'read'], conditions: { ownOnly: true } },
  ],

  // ============================================================================
  // PARENT - View own children only
  // ============================================================================
  parent: [
    { 
      resource: 'students', 
      actions: ['read'],
      conditions: {
        custom: (ctx: PermissionContext) => {
          // Only their own children - implement in API layer
          return true;
        },
      },
    },
    { resource: 'attendance', actions: ['read'], conditions: { ownOnly: true } },
    { resource: 'exits', actions: ['read'], conditions: { ownOnly: true } },
    { resource: 'behavior', actions: ['read'], conditions: { ownOnly: true } },
    { resource: 'reports', actions: ['read'], conditions: { ownOnly: true } },
  ],

  // ============================================================================
  // STAFF - Minimal access
  // ============================================================================
  staff: [
    { resource: 'students', actions: ['read'], conditions: { sameSchool: true } },
  ],

  // ============================================================================
  // ADMIN - System-wide access
  // ============================================================================
  admin: [
    { resource: 'students', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'attendance', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'exits', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'behavior', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'health_cards', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'referrals', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'users', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'schools', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'reports', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'settings', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'schedule', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'audit_logs', actions: ['read'] },
    { resource: 'cards_printing', actions: ['create', 'read'] },
  ],
};

/**
 * Check if a role has permission for a specific action on a resource
 */
export function hasPermission(
  role: UserRole,
  resource: ResourceType,
  action: Action,
  context?: Partial<PermissionContext>
): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) return false;
  
  const permission = permissions.find(p => p.resource === resource);
  if (!permission) return false;
  
  // Check if action is allowed
  if (!permission.actions.includes(action) && !permission.actions.includes('manage')) {
    return false;
  }
  
  // Check conditions if provided
  if (permission.conditions && context) {
    const fullContext: PermissionContext = {
      userId: context.userId || '',
      role,
      schoolId: context.schoolId || '',
      resourceOwnerId: context.resourceOwnerId,
      resourceSchoolId: context.resourceSchoolId,
    };
    
    // Check ownOnly condition
    if (permission.conditions.ownOnly && context.userId !== context.resourceOwnerId) {
      return false;
    }
    
    // Check sameSchool condition
    if (permission.conditions.sameSchool && context.schoolId !== context.resourceSchoolId) {
      return false;
    }
    
    // Check custom condition
    if (permission.conditions.custom && !permission.conditions.custom(fullContext)) {
      return false;
    }
  }
  
  return true;
}

/**
 * Get all allowed actions for a role on a resource
 */
export function getAllowedActions(
  role: UserRole,
  resource: ResourceType
): Action[] {
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) return [];
  
  const permission = permissions.find(p => p.resource === resource);
  if (!permission) return [];
  
  return permission.actions;
}

/**
 * Get allowed fields for a role on a resource
 */
export function getAllowedFields(
  role: UserRole,
  resource: ResourceType
): string[] | null {
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) return null;
  
  const permission = permissions.find(p => p.resource === resource);
  if (!permission || !permission.conditions?.fields) return null;
  
  return permission.conditions.fields;
}

/**
 * Check if role can access sensitive data
 */
export function canAccessSensitiveData(role: UserRole): boolean {
  return ['principal', 'admin'].includes(role);
}

/**
 * Check if role is leadership
 */
export function isLeadership(role: UserRole): boolean {
  return ['principal', 'vice_principal'].includes(role);
}

/**
 * Check if role can make final decisions
 */
export function canMakeFinalDecisions(role: UserRole): boolean {
  return role === 'principal' || role === 'admin';
}
