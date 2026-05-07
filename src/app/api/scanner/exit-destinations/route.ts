import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * GET /api/scanner/exit-destinations
 * Get list of active exit destinations
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { ok: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's school_id
    const { data: userData } = await supabase
      .from('profiles')
      .select('school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData?.school_id) {
      return NextResponse.json(
        { ok: false, error: 'School not found' },
        { status: 400 }
      );
    }

    // Get active destinations
    const { data: destinations, error: destError } = await supabase
      .from('exit_destinations')
      .select('id, name_en, name_ar, default_duration_minutes')
      .eq('school_id', userData.school_id)
      .eq('is_active', true)
      .order('name_en');

    if (destError) {
      throw destError;
    }

    return NextResponse.json({
      ok: true,
      destinations: destinations || [],
    });
  } catch (error) {

    console.error('Exit destinations fetch error:', error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
