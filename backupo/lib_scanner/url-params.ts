/**
 * URL Parameter Parser
 * Parses and validates scanner URL parameters
 */

import { ScannerParams, ScanMode } from './types';

const VALID_MODES: ScanMode[] = [
  'attendance',
  'exit',
  'return',
  'trust_verify',
  'transfer',
  'bus_checkin',
  'emergency_locate',
  'card_issue',
];

export function parseURLParams(searchParams: URLSearchParams): ScannerParams {
  const mode = searchParams.get('mode') as ScanMode;

  // In development, provide a default mode if missing
  const isDev = process.env.NODE_ENV === 'development';
  const effectiveMode = mode || (isDev ? 'attendance' : null);

  if (!effectiveMode || !VALID_MODES.includes(effectiveMode)) {
    throw new Error(`Invalid or missing mode parameter. Valid modes: ${VALID_MODES.join(', ')}`);
  }

  // In dev mode, skip strict validation
  if (!isDev) {
    validateModeRequirements(effectiveMode, searchParams);
  }

  // Generate default values for dev mode
  const getParam = (key: string, defaultValue?: string) => {
    const value = searchParams.get(key);
    if (value) return value;
    if (isDev && defaultValue) return defaultValue;
    return undefined;
  };

  return {
    mode: effectiveMode,
    sessionId: getParam('sessionId', `dev-${Date.now()}`),
    scheduleId: getParam('scheduleId', 'schedule-dev'),
    classId: getParam('classId', '3b'),
    teacherId: getParam('teacherId', 'teacher-dev'),
    exitId: searchParams.get('exitId') || undefined,
    routeId: searchParams.get('routeId') || undefined,
    targetStudentId: searchParams.get('targetStudentId') || undefined,
    sweep: searchParams.get('sweep') === 'true',
    timeout: searchParams.get('timeout') ? parseInt(searchParams.get('timeout')!) : undefined,
    returnUrl: searchParams.get('returnUrl') || undefined,
    sound: searchParams.get('sound') !== 'false',
    lang: (searchParams.get('lang') as 'ar' | 'en') || 'ar',
  };
}

function validateModeRequirements(mode: ScanMode, params: URLSearchParams): void {
  switch (mode) {
    case 'attendance':
      if (!params.get('classId') || !params.get('scheduleId')) {
        throw new Error('attendance mode requires classId and scheduleId');
      }
      break;
    case 'exit':
      if (!params.get('teacherId')) {
        throw new Error('exit mode requires teacherId');
      }
      break;
    case 'return':
      if (!params.get('exitId')) {
        throw new Error('return mode requires exitId');
      }
      break;
    case 'trust_verify':
      if (!params.get('targetStudentId') || !params.get('classId')) {
        throw new Error('trust_verify mode requires targetStudentId and classId');
      }
      break;
    case 'transfer':
      if (!params.get('teacherId')) {
        throw new Error('transfer mode requires teacherId');
      }
      break;
    case 'bus_checkin':
      if (!params.get('routeId')) {
        throw new Error('bus_checkin mode requires routeId');
      }
      break;
    case 'card_issue':
      if (!params.get('targetStudentId')) {
        throw new Error('card_issue mode requires targetStudentId');
      }
      break;
    case 'emergency_locate':
      // No required params
      break;
  }
}

export function generateSessionId(): string {
  return `sess-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function buildScannerURL(params: ScannerParams): string {
  const searchParams = new URLSearchParams();

  searchParams.set('mode', params.mode);

  if (params.sessionId) searchParams.set('sessionId', params.sessionId);
  if (params.scheduleId) searchParams.set('scheduleId', params.scheduleId);
  if (params.classId) searchParams.set('classId', params.classId);
  if (params.teacherId) searchParams.set('teacherId', params.teacherId);
  if (params.exitId) searchParams.set('exitId', params.exitId);
  if (params.routeId) searchParams.set('routeId', params.routeId);
  if (params.targetStudentId) searchParams.set('targetStudentId', params.targetStudentId);
  if (params.sweep) searchParams.set('sweep', 'true');
  if (params.timeout) searchParams.set('timeout', params.timeout.toString());
  if (params.returnUrl) searchParams.set('returnUrl', params.returnUrl);
  if (!params.sound) searchParams.set('sound', 'false');
  if (params.lang && params.lang !== 'ar') searchParams.set('lang', params.lang);

  return `/scanner?${searchParams.toString()}`;
}
