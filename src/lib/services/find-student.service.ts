/**
 * Find Student Service
 * Handles all find-student API calls.
 */

import { logger } from './logger';

export interface SendRequestInput {
  studentId: string;
  reason: string;
  reasonCustom?: string;
}
export interface RequestActionInput {
  requestId: string;
}
export interface ExcuseInput extends RequestActionInput {
  excuse: Record<string, unknown>;
}
export interface SendRequestResult {
  requestId: string;
}
export interface ReleaseResult {
  exitPassId: string;
}
export interface ActionResult {
  ok: boolean;
}

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => 'Unknown error');
    logger.error('find-student', `API call failed: ${url}`, { status: response.status, body: errorBody });
    throw new Error(`Request failed (${response.status}): ${errorBody}`);
  }
  return response.json();
}

export const findStudentService = {
  sendRequest: (input: SendRequestInput) =>
    apiFetch<SendRequestResult>('/api/find-student/request', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  releaseStudent: (input: RequestActionInput) =>
    apiFetch<ReleaseResult>(`/api/find-student/request/${input.requestId}/release`, { method: 'POST' }),
  declineRequest: (input: RequestActionInput) =>
    apiFetch<ActionResult>(`/api/find-student/request/${input.requestId}/decline`, { method: 'POST' }),
  markGotThem: (input: RequestActionInput) =>
    apiFetch<ActionResult>(`/api/find-student/request/${input.requestId}/got-them`, { method: 'POST' }),
  saveExcuse: (input: ExcuseInput) =>
    apiFetch<ActionResult>(`/api/find-student/request/${input.requestId}/excuse`, {
      method: 'POST',
      body: JSON.stringify(input.excuse),
    }),
  cancelRequest: (input: RequestActionInput) =>
    apiFetch<ActionResult>(`/api/find-student/request/${input.requestId}`, { method: 'DELETE' }),
};
