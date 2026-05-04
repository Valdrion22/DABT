import { CredentialType, QrPayloadData } from './qr-types';

export function parseDabtQr(rawPayload: string): QrPayloadData | null {
  const trimmed = rawPayload.trim();
  if (!trimmed.startsWith('DABT:QR:v1:')) {
    return null;
  }

  const parts = trimmed.split(':');
  if (parts.length !== 6) {
    return null;
  }

  const [, , version, credentialTypeStr, publicToken, signature] = parts;

  if (version !== 'v1') return null;

  const validTypes: CredentialType[] = [
    'student_identity',
    'health_card',
    'permission_card',
    'temporary_pass',
    'staff_card'
  ];

  if (!validTypes.includes(credentialTypeStr as CredentialType)) {
    return null;
  }

  if (!publicToken || !signature) {
    return null;
  }

  return {
    version: 'v1',
    credentialType: credentialTypeStr as CredentialType,
    publicToken,
    signature
  };
}
