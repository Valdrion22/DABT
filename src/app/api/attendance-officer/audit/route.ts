import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { getAttendanceAuditLog } from '@/lib/api/server/queries/attendance-officer';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Verify role
    const { data: userData } = await supabase
      .from('profiles')
      .select('role:active_role')
      .eq('auth_user_id', user.id)
      .single() as { data: { role: string } | null };
    
    if (!userData || userData.role !== 'attendance_officer') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    
    const recordId = request.nextUrl.searchParams.get('recordId');
    
    if (!recordId) {
      return NextResponse.json({ error: 'Record ID required' }, { status: 400 });
    }
    
    const result = await getAttendanceAuditLog(recordId);
    
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
    
    return NextResponse.json(result);
  } catch (error) {

    console.error('Audit log API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
