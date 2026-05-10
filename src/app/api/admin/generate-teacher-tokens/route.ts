import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(_request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Verify user is principal/admin
  const { data: userData } = await supabase
    .from('profiles')
    .select('role:active_role, school_id')
    .eq('auth_user_id', user.id)
    .single();
  
  if (!userData || !['principal', 'admin'].includes(userData.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  try {
    // Primary source: profiles filtered to teachers in the caller's school.
    const { data: teachers, error: teachersError } = await supabase
      .from('profiles')
      .select('id, email, full_name_ar, full_name_en, school_id, is_active')
      .eq('school_id', userData.school_id)
      .eq('active_role', 'teacher')
      .eq('is_active', true);

    if (teachersError) {
      console.error('[generate-teacher-tokens] fetch failed');
      return NextResponse.json({ error: 'Failed to fetch teachers' }, { status: 500 });
    }

    const teacherUsers = (teachers || []).map((u: any) => ({
      id: u.id,
      user_id: u.id,
      email: u.email,
      full_name_ar: u.full_name_ar,
      full_name_en: u.full_name_en,
      school_id: u.school_id,
      active: u.is_active,
    }));
    
    const results = [];
    
    for (const teacher of teacherUsers) {
      // Generate token using user_id from teachers table
      const { data: tokenResult, error: tokenError } = await (supabase as any)
        .rpc('generate_user_login_token', {
          p_user_id: teacher.user_id,
          p_expires_days: null
        });
      
      if (tokenError) {
        console.error('[generate-teacher-tokens] rpc failed for teacher', teacher.id);
        results.push({
          teacher_id: teacher.id,
          full_name_ar: teacher.full_name_ar,
          email: teacher.email,
          status: 'error',
          error: 'Token generation failed',
        });
        continue;
      }
      
      results.push({
        teacher_id: teacher.id,
        full_name_ar: teacher.full_name_ar,
        email: teacher.email,
        token: tokenResult,
        status: 'created'
      });
    }
    
    return NextResponse.json({
      success: true,
      total: teacherUsers.length,
      created: results.filter(r => r.status === 'created').length,
      errors: results.filter(r => r.status === 'error').length,
      results
    });
    
  } catch (error) {
    console.error('[generate-teacher-tokens] unexpected error:',
      error instanceof Error ? error.message : 'unknown');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
