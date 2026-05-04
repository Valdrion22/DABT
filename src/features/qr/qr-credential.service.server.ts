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
  staffId,
  credentialType,
  expiresAt,
  issuedBy,
  metadata = {}
}: {
  schoolId: string;
  studentId?: number;
  staffId?: string;
  credentialType: CredentialType;
  expiresAt?: Date;
  issuedBy?: string;
  metadata?: Record<string, any>;
}) {
  const supabase = await createClient();

  const publicToken = generatePublicToken();
  const signature = signQrPayload(credentialType, publicToken);
  const qrPayload = `DABT:QR:v1:${credentialType}:${publicToken}:${signature}`;

  const insertData = {
    school_id: schoolId,
    student_id: studentId ?? null,
    staff_id: staffId ?? null,
    credential_type: credentialType,
    public_token: publicToken,
    signature: signature,
    qr_payload: qrPayload,
    status: 'active',
    issued_by: issuedBy ?? null,
    expires_at: expiresAt ? expiresAt.toISOString() : null,
    metadata: metadata ?? {}
  };

  const { data, error } = await (supabase as any)
    .from('qr_credentials')
    .insert(insertData)
    .select()
    .single();

  if (error) {
    throw new Error('Failed to generate QR credential: ' + error.message);
  }

  return data;
}

export async function getQrCredentialByToken(publicToken: string) {
  const supabase = await createClient();
  const { data, error } = await (supabase as any)
    .from('qr_credentials')
    .select('*, students(id, full_name_ar, full_name_en, section, grade, photo_url)')
    .eq('public_token', publicToken)
    .single();

  if (error) return null;
  return data;
}

export async function revokeQrCredential(credentialId: string, revokedBy: string, reason?: string) {
  const supabase = await createClient();
  const { error } = await (supabase as any)
    .from('qr_credentials')
    .update({
      status: 'revoked',
      revoked_at: new Date().toISOString(),
      revoked_by: revokedBy,
      revoke_reason: reason ?? null
    })
    .eq('id', credentialId);

  if (error) throw new Error('Failed to revoke credential: ' + error.message);
}
