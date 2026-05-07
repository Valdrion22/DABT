'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

type ClassData = {
  mode: 'attendance';
  grade?: number;
  section?: string;
  subject?: string;
  period?: number;
};

export async function createScanSession(classData: ClassData): Promise<string> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) throw new Error('Unauthorized');

  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id')
    .eq('auth_user_id', user.id)
    .single() as { data: { school_id: string } | null };

  if (!userData?.school_id) throw new Error('School not found');

  const { data: session, error } = (await supabase
    .from('attendance_sessions')
    .insert({
      school_id: parseInt(userData.school_id),
      grade: classData.grade || null,
      section: classData.section || null,
      subject: classData.subject || null,
      period_number: classData.period || 1,
      session_name: classData.grade && classData.section 
        ? `Grade ${classData.grade} - ${classData.section}` 
        : 'Attendance Session',
    } as any)
    .select('id')
    .single()) as { data: { id: string } | null; error: any };

  if (error) throw error;
  if (!session) throw new Error('Failed to create session');
  return session.id;
}

export async function saveScanEvents(params: {
  sessionId: string;
  personIds: number[];
}): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) throw new Error('Unauthorized');

  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id')
    .eq('auth_user_id', user.id)
    .single() as { data: { school_id: string } | null };

  if (!userData?.school_id) throw new Error('School not found');

  // Get students by person_id
  const { data: students } = await supabase
    .from('students')
    .select('id')
    .in('id', params.personIds) as { data: { id: number }[] | null };

  if (!students || students.length === 0) return;

  // Create attendance logs
  const logs = students.map(student => ({
    student_id: student.id,
    school_id: userData.school_id,
    session_id: params.sessionId,
    status: 'present',
    scanned_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from('attendance_records')
    .insert(logs as any);

  if (error) throw error;

  revalidatePath('/dashboard/attendance');
}

export async function completeScanSession(
  sessionId: string,
  _totalScanned: number,
  _presentCount: number
): Promise<void> {
  const supabase = await createClient();
  
  const { error } = (await (supabase
    .from('attendance_sessions') as any)
    .update({
      updated_at: new Date().toISOString(),
    })
    .eq('id', sessionId)) as any;

  if (error) throw error;

  revalidatePath('/dashboard/attendance');
}
