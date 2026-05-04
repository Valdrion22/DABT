/**
 * Session storage safety net for scanned data
 */

import type { ScanMode } from './mode-config';

interface ScanSession {
  mode: ScanMode;
  scannedIds: string[];
  timestamp: number;
}

const SESSION_KEY = 'scanner_session';
const SESSION_TTL = 1000 * 60 * 60; // 1 hour

export function saveSession(mode: ScanMode, scannedIds: string[]): void {
  try {
    const session: ScanSession = {
      mode,
      scannedIds,
      timestamp: Date.now(),
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch (error) {
    console.warn('Failed to save scan session:', error);
  }
}

export function loadSession(): ScanSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const session: ScanSession = JSON.parse(raw);
    const age = Date.now() - session.timestamp;

    if (age > SESSION_TTL) {
      clearSession();
      return null;
    }

    return session;
  } catch (error) {
    console.warn('Failed to load scan session:', error);
    return null;
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch (error) {
    console.warn('Failed to clear scan session:', error);
  }
}
