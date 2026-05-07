import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAuthContext } from '@/lib/supabase/auth';

export async function POST(request: NextRequest) {
  try {
    const authContext = await getAuthContext();

    if (!authContext) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { newRole } = await request.json();

    if (!newRole || typeof newRole !== 'string') {
      return NextResponse.json({ error: 'newRole required' }, { status: 400 });
    }

    if (!authContext.roles.includes(newRole as any)) {
      return NextResponse.json({ error: 'Role not available for this user' }, { status: 403 });
    }

    const supabase = await createClient();
    const { data, error } = await (supabase.from('profiles') as any)
      .update({ active_role: newRole })
      .eq('id', authContext.profile.id)
      .eq('school_id', authContext.schoolId)
      .select('active_role')
      .single();

    if (error) {
      console.error('Error switching role:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      activeRole: data.active_role,
      roles: authContext.roles,
    });
  } catch (error) {
    console.error('Switch role error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
