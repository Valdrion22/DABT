import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ClassDetailClient } from './class-detail-client';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ grade: string; section: string }>;
  searchParams: Promise<{ date?: string }>;
}

export default async function ClassDetailPage({ params, searchParams }: PageProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect('/login');
  
  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role')
    .eq('auth_user_id', user.id)
    .single();
  
  if (!userData || userData.role !== 'attendance_officer') {
    redirect('/dashboard');
  }

  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  
  return (
    <ClassDetailClient
      schoolId={userData.school_id}
      grade={parseInt(resolvedParams.grade)}
      section={resolvedParams.section}
      initialDate={resolvedSearchParams.date}
    />
  );
}
