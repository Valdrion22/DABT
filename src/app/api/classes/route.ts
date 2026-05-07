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
    // Get unique grade/section combinations from class_sessions
    const { data: classes, error } = await supabase
      .from('class_sessions')
      .select('grade, section')
      .eq('school_id', schoolId)
      .eq('is_active', true);

    if (error) throw error;

    // Deduplicate
    const uniqueClasses = Array.from(
      new Set(classes?.map(c => `${c.grade}|${c.section}`))
    ).map(key => {
      const [grade, section] = key.split('|');
      return { grade, section };
    });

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
