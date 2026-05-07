import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * GET /api/principal/students
 * List all students for school (for health card assignment)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const schoolId = searchParams.get('schoolId');

    if (!schoolId) {
      return NextResponse.json(
        { success: false, error: 'School ID required' },
        { status: 400 }
      );
    }

    const supabase = await createClient() as any;
    
    // Verify user is principal
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('role:active_role, school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || userData.role !== 'principal' || userData.school_id !== schoolId) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Fetch active students
    const { data: students, error } = await supabase
      .from('students')
      .select('id, full_name_en, full_name_ar, grade, section, student_id_number')
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .order('grade')
      .order('section')
      .order('full_name_en');

    if (error) {
      console.error('Failed to fetch students:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch students' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      students: students || []
    });

  } catch (error) {


    console.error('API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}
