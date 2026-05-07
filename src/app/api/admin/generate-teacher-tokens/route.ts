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
    console.log('Generating tokens for school:', userData.school_id);
    
    // Primary source: teachers table
    const { data: teachers, error: teachersError } = await supabase
      .from('profiles') /* TODO: Add .eq('active_role', 'teacher') filter */
      .select('id, user_id, email, full_name_ar, full_name_en, school_id, active')
      .eq('school_id', userData.school_id)
      .eq('is_active', true);
    
    if (teachersError) {
      console.error('Error fetching teachers:', teachersError);
      return NextResponse.json({ 
        error: 'Failed to fetch teachers', 
        details: teachersError.message,
        school_id: userData.school_id 
      }, { status: 500 });
    }
    
    let teacherUsers = teachers || [];

    // Fallback source: users table (some schools only store teacher accounts here)
    if (teacherUsers.length === 0) {
      const { data: fallbackUsers, error: fallbackError } = await supabase
        .from('profiles')
        .select('id, email, full_name_ar, full_name_en, school_id, role, is_active')
        .eq('school_id', userData.school_id)
        .eq('active_role', 'teacher')
        .eq('is_active', true);

      if (fallbackError) {
        console.error('Error fetching teacher fallback users:', fallbackError);
        return NextResponse.json({
          error: 'Failed to fetch teachers',
          details: fallbackError.message,
          school_id: userData.school_id,
        }, { status: 500 });
      }

      teacherUsers = (fallbackUsers || []).map((u: any) => ({
        id: u.id,
        user_id: u.id,
        email: u.email,
        full_name_ar: u.full_name_ar,
        full_name_en: u.full_name_en,
        school_id: u.school_id,
        active: u.is_active,
      }));
    }

    console.log('Found teachers:', teacherUsers.length);
    
    const results = [];
    
    for (const teacher of teacherUsers) {
      // Generate token using user_id from teachers table
      const { data: tokenResult, error: tokenError } = await (supabase as any)
        .rpc('generate_user_login_token', {
          p_user_id: teacher.user_id,
          p_expires_days: null
        });
      
      if (tokenError) {
        console.error('Token generation error:', tokenError);
        results.push({
          teacher_id: teacher.id,
          full_name_ar: teacher.full_name_ar,
          email: teacher.email,
          status: 'error',
          error: tokenError.message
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

    
    console.error('Token generation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
