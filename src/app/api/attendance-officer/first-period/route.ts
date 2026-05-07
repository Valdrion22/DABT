import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { getFirstPeriodAbsences } from '@/lib/api/server/queries/attendance-officer';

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
      .select('role:active_role, school_id')
      .eq('auth_user_id', user.id)
      .single() as { data: { role: string; school_id: string } | null };
    
    if (!userData || userData.role !== 'attendance_officer') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    
    const date = request.nextUrl.searchParams.get('date') || new Date().toISOString().split('T')[0];
    
    // Fetch first period absences
    const result = await getFirstPeriodAbsences();
    
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
    
    return NextResponse.json(result);
  } catch (error) {

    console.error('First period API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
