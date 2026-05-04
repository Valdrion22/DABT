import { AttendanceSession, BatchSubmitPayload, BatchSubmitResponse } from './types';
import { offlineQueue } from './offline-queue';

/**
 * Batch Sync - handles syncing sessions to Supabase
 */
export class BatchSync {
  private syncInProgress = false;
  private csrfToken: string | null = null;

  private async getCSRFToken(): Promise<string> {
    if (this.csrfToken) return this.csrfToken;

    const response = await fetch('/api/csrf', { method: 'GET' });
    if (!response.ok) {
      throw new Error('Failed to fetch CSRF token');
    }

    const data = await response.json();
    const token = data?.token;
    if (!token || typeof token !== 'string') {
      throw new Error('Invalid CSRF token response');
    }

    this.csrfToken = token;
    return token;
  }

  /**
   * Sync single session to backend
   */
  async syncSession(session: AttendanceSession): Promise<BatchSubmitResponse> {
    const csrfToken = await this.getCSRFToken();

    const payload: BatchSubmitPayload = {
      session: {
        sessionId: session.sessionId,
        grade: session.grade,
        section: session.section,
        periodNumber: session.periodNumber,
        subject: session.subject,
        room: session.room,
        teacherId: session.teacherId,
        schoolId: session.schoolId,
        startTime: session.startTime.toISOString(),
        endTime: session.endTime?.toISOString(),
      },
      scannedStudents: session.scannedStudents.map((s) => ({
        studentId: s.studentId,
        scannedAt: s.scannedAt.toISOString(),
        computedStatus: s.computedStatus,
      })),
    };

    const response = await fetch('/api/attendance/batch-submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      if (response.status === 403) {
        // Token likely rotated/expired; refresh once and retry.
        this.csrfToken = null;
        const refreshedToken = await this.getCSRFToken();
        const retryResponse = await fetch('/api/attendance/batch-submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-csrf-token': refreshedToken,
          },
          body: JSON.stringify(payload),
        });

        if (retryResponse.ok) {
          return retryResponse.json();
        }

        const retryError = await retryResponse.text();
        throw new Error(`Sync failed: ${retryError}`);
      }

      const error = await response.text();
      throw new Error(`Sync failed: ${error}`);
    }

    return response.json();
  }

  /**
   * Sync all pending sessions from offline queue
   */
  async syncPendingSessions(): Promise<{
    synced: number;
    failed: number;
    errors: string[];
  }> {
    if (this.syncInProgress) {
      return { synced: 0, failed: 0, errors: ['Sync already in progress'] };
    }

    this.syncInProgress = true;

    try {
      const pendingSessions = await offlineQueue.getPendingSessions();
      let synced = 0;
      let failed = 0;
      const errors: string[] = [];

      for (const session of pendingSessions) {
        try {
          await this.syncSession(session);
          await offlineQueue.removeSession(session.sessionId);
          synced++;
        } catch (error) {
          failed++;
          errors.push(
            `Session ${session.sessionId}: ${error instanceof Error ? error.message : 'Unknown error'}`
          );
        }
      }

      return { synced, failed, errors };
    } finally {
      this.syncInProgress = false;
    }
  }

  /**
   * Check if sync is in progress
   */
  isSyncing(): boolean {
    return this.syncInProgress;
  }
}

// Singleton instance
export const batchSync = new BatchSync();
