import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/classes
 * 
 * Fetch all classes for a school
 * Returns unique grade/section combinations
 * 
 * Query params:
 * - schoolId: UUID
 */
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const schoolId = searchParams.get('schoolId');

  if (!schoolId) {
    return NextResponse.json(
      { error: 'Missing schoolId parameter' },
      { status: 400 }
    );
  }

  try {
    const { data: classes, error } = await supabase
      .from('sections')
      .select('name, classes!inner(name, grades!inner(name))')
      .eq('school_id', schoolId)
      .eq('is_active', true);

    if (error) throw error;

    const uniqueClasses = (classes || []).map((row: any) => ({
      grade: row.classes?.grades?.name || row.classes?.name,
      section: row.name,
    }));

    return NextResponse.json({
      success: true,
      data: uniqueClasses,
    });

  } catch (error) {


    console.error('Error fetching classes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch classes' },
      { status: 500 }
    );
  }
}
