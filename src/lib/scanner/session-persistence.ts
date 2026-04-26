/**
 * Session Persistence
 * 
 * Handles saving and restoring scanner sessions using IndexedDB
 * Enables session recovery after browser crash or accidental close
 */

import { openDB, type IDBPDatabase } from 'idb';
import type { ScanSession, ScannedStudent, ScannerParams } from '@/lib/scanner/types';
import { logger } from '@/lib/utils/logger';

const DB_NAME = 'dabt-scanner';
const DB_VERSION = 1;
const SESSIONS_STORE = 'sessions';
const SESSION_TIMEOUT = 3600000; // 1 hour in milliseconds

interface SessionRecord {
  sessionId: string;
  params: ScannerParams;
  scans: ScannedStudent[];
  startedAt: number;
  lastUpdated: number;
  completed: boolean;
}

let dbInstance: IDBPDatabase | null = null;

/**
 * Open IndexedDB connection
 */
export async function getDB(): Promise<IDBPDatabase> {
  if (dbInstance) {
    return dbInstance;
  }
  
  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Create sessions store
      if (!db.objectStoreNames.contains(SESSIONS_STORE)) {
        const store = db.createObjectStore(SESSIONS_STORE, {
          keyPath: 'sessionId',
        });
        
        // Indexes
        store.createIndex('completed', 'completed');
        store.createIndex('lastUpdated', 'lastUpdated');
      }
    },
  });
  
  return dbInstance;
}

/**
 * Save session to IndexedDB
 */
export async function saveSession(session: ScanSession): Promise<void> {
  try {
    const db = await getDB();
    
    const record: SessionRecord = {
      sessionId: session.sessionId,
      params: extractParams(session),
      scans: session.scannedStudents,
      startedAt: session.startedAt.getTime(),
      lastUpdated: Date.now(),
      completed: session.sessionComplete,
    };
    
    await db.put(SESSIONS_STORE, record);
  } catch (error) {
    logger.error('Failed to save session:', error);
  }
}

/**
 * Load session from IndexedDB
 */
export async function loadSession(sessionId: string): Promise<ScanSession | null> {
  try {
    const db = await getDB();
    const record = await db.get(SESSIONS_STORE, sessionId);
    
    if (!record) {
      return null;
    }
    
    return recordToSession(record);
  } catch (error) {
    logger.error('Failed to load session:', error);
    return null;
  }
}

/**
 * Check for interrupted sessions
 * Returns the most recent incomplete session within timeout window
 */
export async function checkForInterruptedSession(): Promise<ScanSession | null> {
  try {
    const db = await getDB();
    const tx = db.transaction(SESSIONS_STORE, 'readonly');
    const store = tx.objectStore(SESSIONS_STORE);
    const index = store.index('completed');
    
    // Get all incomplete sessions
    const incompleteSessions = await index.getAll(IDBKeyRange.only(false));
    
    if (incompleteSessions.length === 0) {
      return null;
    }
    
    // Find most recent session within timeout
    const now = Date.now();
    const validSessions = incompleteSessions.filter(
      (session) => now - session.lastUpdated < SESSION_TIMEOUT
    );
    
    if (validSessions.length === 0) {
      return null;
    }
    
    // Sort by lastUpdated descending
    validSessions.sort((a, b) => b.lastUpdated - a.lastUpdated);
    
    return recordToSession(validSessions[0]);
  } catch (error) {
    logger.error('Failed to check for interrupted sessions:', error);
    return null;
  }
}

/**
 * Delete session from IndexedDB
 */
export async function deleteSession(sessionId: string): Promise<void> {
  try {
    const db = await getDB();
    await db.delete(SESSIONS_STORE, sessionId);
  } catch (error) {
    logger.error('Failed to delete session:', error);
  }
}

/**
 * Clear all completed sessions older than 24 hours
 */
export async function cleanupOldSessions(): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction(SESSIONS_STORE, 'readwrite');
    const store = tx.objectStore(SESSIONS_STORE);
    const index = store.index('lastUpdated');
    
    const cutoff = Date.now() - 24 * 60 * 60 * 1000; // 24 hours ago
    const cursor = await index.openCursor(IDBKeyRange.upperBound(cutoff));
    
    if (cursor) {
      do {
        const record = cursor.value as SessionRecord;
        if (record.completed) {
          await cursor.delete();
        }
      } while (await cursor.continue());
    }
    
    await tx.done;
  } catch (error) {
    logger.error('Failed to cleanup old sessions:', error);
  }
}

/**
 * Extract params from session
 */
function extractParams(session: ScanSession): ScannerParams {
  return {
    mode: session.mode,
    sessionId: session.sessionId,
    scheduleId: session.scheduleId,
    classId: session.classId,
    teacherId: session.teacherId,
  };
}

/**
 * Convert record to session
 */
function recordToSession(record: SessionRecord): ScanSession {
  return {
    sessionId: record.sessionId,
    scheduleId: record.params.scheduleId,
    classId: record.params.classId,
    teacherId: record.params.teacherId || '',
    mode: record.params.mode,
    startedAt: new Date(String(record.startedAt)),
    scannedStudents: record.scans,
    totalExpected: 0, // Will be loaded from roster
    sessionComplete: record.completed,
    endedAt: record.completed ? new Date(String(record.lastUpdated)) : undefined,
  };
}

/**
 * Get all sessions (for debugging)
 */
export async function getAllSessions(): Promise<SessionRecord[]> {
  try {
    const db = await getDB();
    return await db.getAll(SESSIONS_STORE);
  } catch (error) {
    logger.error('Failed to get all sessions:', error);
    return [];
  }
}
