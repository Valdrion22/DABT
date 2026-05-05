'use client';

import { useState, useEffect, useCallback } from 'react';
import { AttendanceSession, ScannedStudent } from '@/lib/attendance/types';
import { sessionManager } from '@/lib/attendance/session-manager';
import { offlineQueue } from '@/lib/attendance/offline-queue';
import { batchSync } from '@/lib/attendance/batch-sync';

export function useAttendanceSession() {
  const [session, setSession] = useState<AttendanceSession | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load pending count
  useEffect(() => {
    const loadPendingCount = async () => {
      try {
        const count = await offlineQueue.getCount();
        setPendingCount(count);
      } catch (error) {

        console.error('Failed to load pending count:', error);
      }
    };

    loadPendingCount();
    const interval = setInterval(loadPendingCount, 5000);

    return () => clearInterval(interval);
  }, []);

  // Auto-sync when online
  useEffect(() => {
    if (isOnline && pendingCount > 0 && !isSyncing) {
      syncPendingSessions();
    }
  }, [isOnline, pendingCount]);

  /**
   * Start new session
   */
  const startSession = useCallback(
    (params: {
      grade: string;
      section: string;
      periodNumber: number;
      subject?: string;
      room?: string;
      teacherId: string;
      schoolId: string;
    }) => {
      const newSession = sessionManager.startSession(params);
      setSession(newSession);
      return newSession;
    },
    []
  );

  /**
   * Add scan to session
   */
  const addScan = useCallback(
    async (params: {
      studentId: string;
      studentName?: string;
      studentGrade?: string;
      studentSection?: string;
      classStartTime: Date;
    }): Promise<ScannedStudent> => {
      const scannedStudent = sessionManager.addScan(params);
      
      // Update local state
      const updatedSession = sessionManager.getSession();
      if (updatedSession) {
        setSession({ ...updatedSession });
        
        // Save to offline queue
        await offlineQueue.saveSession(updatedSession);
        setPendingCount((prev) => prev + 1);
      }

      return scannedStudent;
    },
    []
  );

  /**
   * Close session
   */
  const closeSession = useCallback(async () => {
    const closedSession = sessionManager.closeSession();
    
    if (closedSession) {
      // Save to offline queue
      await offlineQueue.saveSession(closedSession);
      setPendingCount((prev) => prev + 1);
      
      // Try immediate sync if online
      if (isOnline) {
        await syncPendingSessions();
      }
    }

    setSession(null);
    return closedSession;
  }, [isOnline]);

  /**
   * Sync pending sessions
   */
  const syncPendingSessions = useCallback(async () => {
    if (isSyncing) return;

    setIsSyncing(true);
    try {
      const result = await batchSync.syncPendingSessions();
      
      if (result.synced > 0) {
        setPendingCount((prev) => Math.max(0, prev - result.synced));
      }

      return result;
    } catch (error) {

      console.error('Sync failed:', error);
      throw error;
    } finally {
      setIsSyncing(false);
    }
  }, [isSyncing]);

  /**
   * Manual sync current session
   */
  const syncCurrentSession = useCallback(async () => {
    const currentSession = sessionManager.getSession();
    if (!currentSession) return;

    if (!isOnline) {
      throw new Error('Cannot sync while offline');
    }

    setIsSyncing(true);
    try {
      sessionManager.markSyncing();
      
      const result = await batchSync.syncSession(currentSession);
      
      sessionManager.markSynced();
      await offlineQueue.removeSession(currentSession.sessionId);
      setPendingCount((prev) => Math.max(0, prev - 1));
      
      // Update local state
      const updatedSession = sessionManager.getSession();
      if (updatedSession) {
        setSession({ ...updatedSession });
      }

      return result;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      sessionManager.markSyncFailed(errorMsg);
      
      // Update local state
      const updatedSession = sessionManager.getSession();
      if (updatedSession) {
        setSession({ ...updatedSession });
      }

      throw error;
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline]);

  return {
    session,
    isOnline,
    isSyncing,
    pendingCount,
    startSession,
    addScan,
    closeSession,
    syncCurrentSession,
    syncPendingSessions,
  };
}
