import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

function revalidateHealthCardPaths() {
  revalidatePath('/dashboard/health-cards');
  revalidatePath('/dashboard/student-affairs');
  revalidatePath('/dashboard/student-affairs/health-cards');
  revalidatePath('/dashboard/student-affairs/profile');
  revalidatePath('/dashboard/principal');
  revalidatePath('/dashboard/principal/health-cards');
  revalidatePath('/dashboard/teacher');
  revalidatePath('/dashboard');
}

/**
 * GET /api/principal/health-cards
 * List all health cards for school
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
      .from('users')
      .select('role, school_id')
      .eq('id', user.id)
      .single();

    if (!userData || userData.role !== 'principal' || userData.school_id !== schoolId) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Fetch health cards with student info
    const { data: healthCards, error } = await supabase
      .from('health_cards')
      .select(`
        *,
        students (
          id,
          full_name_en,
          full_name_ar,
          grade,
          section,
          student_id_number
        )
      `)
      .eq('school_id', schoolId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Failed to fetch health cards:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch health cards' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      healthCards: healthCards || []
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

/**
 * POST /api/principal/health-cards
 * Create new health card
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient() as any;
    const body = await request.json();

    // Verify user is principal
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data: userData } = await supabase
      .from('users')
      .select('role, school_id')
      .eq('id', user.id)
      .single();

    if (!userData || userData.role !== 'principal') {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Verify student belongs to same school
    const { data: student } = await supabase
      .from('students')
      .select('school_id')
      .eq('id', body.student_id)
      .single();

    if (!student || student.school_id !== userData.school_id) {
      return NextResponse.json(
        { success: false, error: 'Student not found in your school' },
        { status: 404 }
      );
    }

    // Create health card
    const { data: healthCard, error } = await supabase
      .from('health_cards')
      .insert({
        ...body,
        school_id: userData.school_id,
        issued_by: user.id,
        issued_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error('Failed to create health card:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to create health card' },
        { status: 500 }
      );
    }

    revalidateHealthCardPaths();

    return NextResponse.json({
      success: true,
      healthCard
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
