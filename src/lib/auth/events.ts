import type { AuthChangeEvent } from '@supabase/supabase-js';

const RELEVANT_EVENTS: AuthChangeEvent[] = [
  'TOKEN_REFRESHED',
  'SIGNED_IN',
  'SIGNED_OUT',
  'USER_UPDATED',
];

export function isRelevantAuthEvent(event: AuthChangeEvent): boolean {
  return RELEVANT_EVENTS.includes(event);
}

export function shouldRedirectToLogin(event: AuthChangeEvent): boolean {
  return event === 'SIGNED_OUT';
}

export function shouldRedirectToDashboard(event: AuthChangeEvent): boolean {
  return event === 'SIGNED_IN';
}
