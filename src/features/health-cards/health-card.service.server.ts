'use server';

import { createClient } from '@/lib/supabase/server';
import { generateQrCredential } from '@/features/qr/qr-credential.service.server';

export async function issueHealthCard({
  studentId,
  cardType,
  startDate,
  endDate,
  privileges,
  visibilityRules,
  privateNotes,
  publicOperationalNote
}: {
  studentId: number;
  cardType: 'permanent' | 'temporary' | 'annual';
  startDate?: string;
  endDate?: string;
  privileges: any;
  visibilityRules?: any;
  privateNotes?: string;
  publicOperationalNote?: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data: profile } = await supabase.from('profiles').select('school_id').eq('auth_user_id', user.id).single();
  if (!profile) throw new Error('User profile not found');

  const schoolId = profile.school_id;

  // Revoke old active health cards for this student
  const { data: oldCards } = await supabase.from('health_cards').select('id, qr_credential_id').eq('student_id', studentId).eq('status', 'active');
  if (oldCards && oldCards.length > 0) {
    const credIds = oldCards.map(c => c.qr_credential_id);
    await supabase.from('health_cards').update({ status: 'revoked' }).in('id', oldCards.map(c => c.id));
    await supabase.from('qr_credentials').update({ status: 'revoked', revoke_reason: 'New health card issued' }).in('id', credIds);
  }

  // Generate new credential
  const credential = await generateQrCredential({
    schoolId,
    studentId,
    credentialType: 'health_card',
    issuedBy: user.id,
    expiresAt: endDate ? new Date(endDate) : undefined,
  });

  // Create health card
  const { data: card, error } = await supabase
    .from('health_cards')
    .insert({
      school_id: schoolId,
      student_id: studentId,
      qr_credential_id: credential.id,
      card_type: cardType,
      start_date: startDate,
      end_date: endDate,
      privileges,
      visibility_rules: visibilityRules || {},
      private_notes: privateNotes,
      public_operational_note: publicOperationalNote,
      issued_by: user.id,
      status: 'active'
    })
    .select()
    .single();

  if (error) throw new Error('Failed to issue health card: ' + error.message);
  return { card, credential };
}
