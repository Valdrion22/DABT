'use server';

import { createClient } from '@/lib/supabase/server';
import { generateQrCredential } from '@/features/qr/qr-credential.service.server';

export async function issueStudentCard(studentId: string | number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data: profile } = await supabase.from('profiles').select('school_id').eq('auth_user_id', user.id).single();
  if (!profile) throw new Error('User profile not found');

  const schoolId = profile.school_id;

  const credential = await generateQrCredential({
    schoolId,
    studentId,
    credentialType: 'student_identity',
    issuedBy: user.id,
  });

  return { card: credential, credential };
}

export async function reissueStudentCard(studentId: string | number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data: profile } = await supabase.from('profiles').select('school_id').eq('auth_user_id', user.id).single();
  if (!profile) throw new Error('User profile not found');

  const schoolId = profile.school_id;

  // 1. Find existing active cards and credentials
  const { data: oldCards } = await supabase
    .from('student_cards')
    .select('id')
    .eq('student_id', studentId)
    .eq('status', 'active');

  // 2. Revoke old
  if (oldCards && oldCards.length > 0) {
    const cardIds = oldCards.map(c => c.id);
    await supabase.from('student_cards').update({ status: 'replaced' }).in('id', cardIds);
  }

  // 3. Issue new
  return await issueStudentCard(studentId);
}

export async function getStudentCards(studentId: string | number) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('student_cards')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });
  return data || [];
}
