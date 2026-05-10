'use server';

import { createClient } from '@/lib/supabase/server';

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
  studentId: string;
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

  const { data: profile } = await supabase.from('profiles').select('id, school_id').eq('auth_user_id', user.id).single();
  if (!profile) throw new Error('User profile not found');

  const schoolId = profile.school_id;

  // Revoke old active health cards for this student
  const { data: oldCards } = await supabase.from('health_cards').select('id, qr_credential_id').eq('student_id', studentId).eq('status', 'active');
  if (oldCards && oldCards.length > 0) {
    await supabase.from('health_cards').update({ status: 'revoked' }).in('id', oldCards.map(c => c.id));
  }

  // Create health card
  const { data: card, error } = await supabase
    .from('health_cards')
    .insert({
      school_id: schoolId,
      student_id: studentId,
      condition_type: cardType,
      condition_title: cardType,
      condition_description: publicOperationalNote,
      start_date: startDate || new Date().toISOString().split('T')[0],
      end_date: endDate,
      teacher_visible_note: publicOperationalNote,
      internal_notes: privateNotes,
      issued_by: profile.id,
      status: 'active'
    })
    .select()
    .single();

  if (error) throw new Error('Failed to issue health card: ' + error.message);
  return { card, credential: null };
}
