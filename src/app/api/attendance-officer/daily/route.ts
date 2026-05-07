import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { getAttendanceByFilters } from '@/lib/api/server/queries/attendance-officer';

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
    
    // Get filters from query params
    const searchParams = request.nextUrl.searchParams;
    const filters = {
      date: searchParams.get('date') || undefined,
      grade: searchParams.get('grade') || undefined,
      section: searchParams.get('section') || undefined,
      status: searchParams.get('status') || undefined,
    };
    
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');
    
    // Fetch data
    const result = await getAttendanceByFilters(filters);
    
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
    
    const data = result.data || [];
    const total = data.length;
    
    // Paginate
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginatedData = data.slice(start, end);
    
    return NextResponse.json({
      data: paginatedData,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {

    console.error('Daily absences API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
