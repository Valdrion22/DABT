export { parseUser } from './parser';
export type { AuthUser, AuthState, AuthActions, AuthHook } from './types';

export function isRelevantAuthEvent(event: string): boolean {
  return event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED';
}

export function shouldRedirectToLogin(event: string): boolean {
  return event === 'SIGNED_OUT';
}

export function shouldRedirectToDashboard(event: string): boolean {
  return event === 'SIGNED_IN';
}
