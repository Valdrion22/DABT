'use server';

import { createClient } from '@/lib/supabase/server';
import { generateQrCredential } from '@/features/qr/qr-credential.service.server';

export async function issueStudentCard(studentId: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data: profile } = await supabase.from('profiles').select('school_id').eq('auth_user_id', user.id).single();
  if (!profile) throw new Error('User profile not found');

  const schoolId = profile.school_id;

  // 1. Generate QR Credential
  const credential = await generateQrCredential({
    schoolId,
    studentId,
    credentialType: 'student_identity',
    issuedBy: user.id,
  });

  // 2. Create Student Card
  const { data: card, error } = await supabase
    .from('student_cards')
    .insert({
      school_id: schoolId,
      student_id: studentId,
      qr_credential_id: credential.id,
      issued_by: user.id,
      status: 'active'
    })
    .select()
    .single();

  if (error) throw new Error('Failed to issue student card: ' + error.message);
  return { card, credential };
}

export async function reissueStudentCard(studentId: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data: profile } = await supabase.from('profiles').select('school_id').eq('auth_user_id', user.id).single();
  if (!profile) throw new Error('User profile not found');

  const schoolId = profile.school_id;

  // 1. Find existing active cards and credentials
  const { data: oldCards } = await supabase
    .from('student_cards')
    .select('id, qr_credential_id')
    .eq('student_id', studentId)
    .eq('status', 'active');

  // 2. Revoke old
  if (oldCards && oldCards.length > 0) {
    const cardIds = oldCards.map(c => c.id);
    const credIds = oldCards.map(c => c.qr_credential_id);

    await supabase.from('student_cards').update({ status: 'revoked', revoked_at: new Date().toISOString() }).in('id', cardIds);
    await supabase.from('qr_credentials').update({ status: 'revoked', revoked_at: new Date().toISOString(), revoke_reason: 'Reissued' }).in('id', credIds);
  }

  // 3. Issue new
  return await issueStudentCard(studentId);
}

export async function getStudentCards(studentId: number) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('student_cards')
    .select('*, qr_credentials(qr_payload, status, public_token)')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });
  return data || [];
}
