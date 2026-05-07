import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const schoolId = request.nextUrl.searchParams.get('schoolId');
  
  if (!schoolId) {
    return NextResponse.json({ error: 'School ID required' }, { status: 400 });
  }
  
  // Verify user is principal/admin of this school
  const { data: userData } = await supabase
    .from('profiles')
    .select('role:active_role, school_id')
    .eq('auth_user_id', user.id)
    .single();
  
  if (!userData || userData.school_id !== schoolId || !['principal', 'admin'].includes(userData.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  // Primary source: teachers table
  const { data: teachers, error } = await supabase
    .from('profiles') /* TODO: Add .eq('active_role', 'teacher') filter */
    .select('id, user_id, email, full_name_ar, full_name_en, phone, school_id, active')
    .eq('school_id', schoolId)
    .eq('is_active', true)
    .order('full_name_ar');
  
  if (error) {
    console.error('Error fetching teachers:', error);
    return NextResponse.json({ error: 'Failed to fetch teachers' }, { status: 500 });
  }

  // Fallback source: users table (some schools only have teacher accounts in users)
  let sourceTeachers = teachers ?? [];
  if (sourceTeachers.length === 0) {
    const { data: teacherUsers, error: usersError } = await supabase
      .from('profiles')
      .select('id, username, email, full_name_ar, full_name_en, phone, school_id, role, is_active')
      .eq('school_id', schoolId)
      .eq('active_role', 'teacher')
      .eq('is_active', true)
      .order('full_name_ar');

    if (usersError) {
      console.error('Error fetching teacher users fallback:', usersError);
      return NextResponse.json({ error: 'Failed to fetch teachers' }, { status: 500 });
    }

    sourceTeachers = (teacherUsers ?? []).map((u: any) => ({
      id: u.id,
      user_id: u.id,
      email: u.email,
      username: u.username,
      full_name_ar: u.full_name_ar,
      full_name_en: u.full_name_en,
      phone: u.phone,
      school_id: u.school_id,
      active: u.is_active,
    }));
  }
  
  // Generate username and default password for each teacher
  const teachersWithCredentials = sourceTeachers.map((teacher: any) => {
    // Username from email or generate from name
    const username = teacher.username || (
      teacher.email
        ? teacher.email.split('@')[0]
        : `teacher_${teacher.id.toString().slice(0, 8)}`
    );
    
    // Default password: first 4 chars of email + last 4 of phone (or 1234)
    const emailPart = teacher.email ? teacher.email.slice(0, 4) : 'tchr';
    const phonePart = teacher.phone ? teacher.phone.slice(-4) : '1234';
    const password = `${emailPart}${phonePart}`;
    
    return {
      id: teacher.id,
      email: teacher.email,
      username,
      password,
      full_name_ar: teacher.full_name_ar,
      full_name_en: teacher.full_name_en
    };
  });
  
  return NextResponse.json({ teachers: teachersWithCredentials });
}
