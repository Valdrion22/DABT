/**
 * Identity helpers for username-first authentication.
 *
 * Login accepts either a username or an email. When admin creates an account
 * with username only, we store a synthetic email like `${username}@dabt.local`
 * in auth.users so Supabase Auth (which requires an email) is satisfied. Users
 * later add their real email via Supabase's built-in confirmation flow.
 */

export const PLACEHOLDER_EMAIL_DOMAIN = 'dabt.local';

const USERNAME_REGEX = /^[a-z0-9._]{3,50}$/;

export function isEmailLike(input: string): boolean {
  return input.includes('@');
}

export function isPlaceholderEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.toLowerCase().endsWith(`@${PLACEHOLDER_EMAIL_DOMAIN}`);
}

export function buildPlaceholderEmail(username: string): string {
  return `${username.toLowerCase()}@${PLACEHOLDER_EMAIL_DOMAIN}`;
}

export function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}

export function isValidUsername(input: string): boolean {
  return USERNAME_REGEX.test(input);
}

/**
 * Returns true if the user has set a real, deliverable email (not the synthetic
 * placeholder). Used to gate password-reset and email-dependent features.
 */
export function hasRealEmail(email: string | null | undefined): boolean {
  return Boolean(email) && !isPlaceholderEmail(email);
}
