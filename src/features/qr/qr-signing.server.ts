import crypto from 'crypto';

const QR_SECRET = process.env.QR_SECRET || 'fallback_insecure_secret_change_in_production';

export function signQrPayload(credentialType: string, publicToken: string): string {
  const data = `v1:${credentialType}:${publicToken}`;
  const hmac = crypto.createHmac('sha256', QR_SECRET);
  hmac.update(data);
  // Shorten the signature to make the QR smaller, but keep enough bytes for security (e.g. 16 hex chars = 64 bits)
  return hmac.digest('hex').substring(0, 16);
}

export function verifyQrSignature(credentialType: string, publicToken: string, providedSignature: string): boolean {
  const expected = signQrPayload(credentialType, publicToken);
  // constant-time compare
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(providedSignature));
  } catch (e) {
    // If lengths differ, it throws
    return false;
  }
}
