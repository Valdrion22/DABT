import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { TeacherCardsClient } from './teacher-cards-client';

export default async function TeacherCardsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role, person_id')
    .eq('auth_user_id', user.id)
    .single();

  if (!userData || userData.role !== 'teacher') {
    redirect('/dashboard');
  }

  // Fetch school info
  const { data: school } = await supabase
    .from('schools')
    .select('name_ar, name_en, logo_url')
    .eq('id', userData.school_id)
    .single();

  // Fetch teacher's classes
  const { data: classes } = await supabase
    .from('classes')
    .select('id, grade, section, name_ar, name_en')
    .eq('school_id', userData.school_id)
    .eq('started_by', userData.person_id)
    .eq('is_active', true);

  return (
    <TeacherCardsClient
      schoolId={userData.school_id}
      teacherId={userData.person_id}
      userId={user.id}
      school={school || { name_ar: 'المدرسة', name_en: 'School', logo_url: null }}
      classes={classes || []}
    />
  );
}
