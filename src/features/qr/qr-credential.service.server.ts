import { createClient } from '@/lib/supabase/server';
import { CredentialType } from './qr-types';
import { signQrPayload } from './qr-signing.server';
import { randomBytes } from 'crypto';

function generatePublicToken(): string {
  return 'pk_' + randomBytes(12).toString('hex');
}

export async function generateQrCredential({
  schoolId,
  studentId,
  credentialType,
  expiresAt,
  issuedBy,
}: {
  schoolId: string;
  studentId?: string | number;
  staffId?: string;
  credentialType: CredentialType;
  expiresAt?: Date;
  issuedBy?: string;
  metadata?: Record<string, any>;
}) {
  if (credentialType !== 'student_identity' || !studentId) {
    throw new Error('This schema stores QR credentials on student_cards; only student identity cards are supported.');
  }

  const supabase = await createClient();
  const publicToken = generatePublicToken();
  const signature = signQrPayload(credentialType, publicToken);
  const qrPayload = `DABT:QR:v1:${credentialType}:${publicToken}:${signature}`;

  const { data, error } = await (supabase as any)
    .from('student_cards')
    .insert({
      school_id: schoolId,
      student_id: studentId,
      qr_token: publicToken,
      status: 'active',
      expires_at: expiresAt ? expiresAt.toISOString() : null,
      printed_by: issuedBy ?? null,
    })
    .select('*, students(id, full_name_ar, full_name_en, section, grade, photo_url)')
    .single();

  if (error) {
    throw new Error('Failed to generate QR credential: ' + error.message);
  }

  return {
    ...data,
    credential_type: credentialType,
    public_token: publicToken,
    qr_payload: qrPayload,
  };
}

export async function getQrCredentialByToken(publicToken: string) {
  const supabase = await createClient();
  const { data, error } = await (supabase as any)
    .from('student_cards')
    .select('*, students(id, full_name_ar, full_name_en, section, grade, photo_url)')
    .eq('qr_token', publicToken)
    .single();

  if (error || !data) return null;
  return {
    ...data,
    credential_type: 'student_identity',
    public_token: data.qr_token,
  };
}

export async function revokeQrCredential(credentialId: string, revokedBy: string, reason?: string) {
  const supabase = await createClient();
  const { error } = await (supabase as any)
    .from('student_cards')
    .update({
      status: 'inactive',
      updated_at: new Date().toISOString(),
    })
    .eq('id', credentialId);

  if (error) throw new Error('Failed to revoke credential: ' + error.message);
  void revokedBy;
  void reason;
}
