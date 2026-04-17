// Server-side authentication utilities for Next.js API routes
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { UnauthorizedError, ForbiddenError } from './errors';

export interface AuthContext {
  userId: string;
  schoolId: string;
  role: 'teacher' | 'principal' | 'student_affairs' | 'absence_officer' | 'yard_supervisor' | 'parent';
  personId: number;
}

/**
 * Validates JWT token and returns auth context
 * Throws UnauthorizedError if token is invalid
 */
export async function validateAuth(request: Request): Promise<AuthContext> {
  // Try to get token from Authorization header
  const authHeader = request.headers.get('Authorization');
  let token: string | undefined;

  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  }

  // Fallback to cookie
  if (!token) {
    const cookieStore = await cookies();
    token = cookieStore.get('sb-access-token')?.value;
  }

  if (!token) {
    throw new UnauthorizedError('No authentication token provided');
  }

  try {
    const supabase = await createClient();

    // Verify JWT and get user
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) {
      throw new UnauthorizedError('Invalid token');
    }

    // Get user info from database to get school_id
    const { data: userRecord, error: userError } = await (supabase
      .from('users') as any)
      .select('school_id, role, person_id')
      .eq('id', user.id)
      .single();

    if (userError || !userRecord) {
      throw new UnauthorizedError('User record not found');
    }

    return {
      userId: user.id,
      schoolId: userRecord.school_id,
      role: userRecord.role as AuthContext['role'],
      personId: userRecord.person_id,
    };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError('Token validation failed');
  }
}

/**
 * Middleware to require specific roles
 */
export function requireRole(
  auth: AuthContext,
  ...allowedRoles: AuthContext['role'][]
): void {
  if (!allowedRoles.includes(auth.role)) {
    throw new ForbiddenError(
      `Role ${auth.role} not authorized. Required: ${allowedRoles.join(', ')}`
    );
  }
}

/**
 * Helper to ensure school isolation
 */
export function ensureSchoolAccess(
  auth: AuthContext,
  resourceSchoolId: string
): void {
  if (auth.schoolId !== resourceSchoolId) {
    throw new ForbiddenError('Access denied to resource from different school');
  }
}
