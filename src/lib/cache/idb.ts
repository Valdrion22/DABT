/**
 * IndexedDB Cache Layer
 * Persistent browser storage for offline support
 */

import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { CACHE_CONFIG } from './config';

interface CacheDBSchema extends DBSchema {
  students: {
    key: number;
    value: any;
    indexes: { 'by-school': number };
  };
  teachers: {
    key: number;
    value: any;
    indexes: { 'by-school': number };
  };
  classes: {
    key: number;
    value: any;
    indexes: { 'by-school': number };
  };
  incidents: {
    key: string;
    value: any;
    indexes: { 'by-school': number; 'by-status': string };
  };
  exits: {
    key: string;
    value: any;
    indexes: { 'by-school': number; 'by-status': string };
  };
  attendance: {
    key: number;
    value: any;
    indexes: { 'by-school': number; 'by-date': string };
  };
  metadata: {
    key: string;
    value: {
      key: string;
      timestamp: number;
      ttl: number;
    };
  };
}

let dbInstance: IDBPDatabase<CacheDBSchema> | null = null;

/**
 * Initialize IndexedDB
 */
async function getDB(): Promise<IDBPDatabase<CacheDBSchema>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<CacheDBSchema>(
    CACHE_CONFIG.IDB.NAME,
    CACHE_CONFIG.IDB.VERSION,
    {
      upgrade(db) {
        // Students store
        if (!db.objectStoreNames.contains('students')) {
          const studentsStore = db.createObjectStore('students', { keyPath: 'id' });
          studentsStore.createIndex('by-school', 'school_id');
        }

        // Teachers store
        if (!db.objectStoreNames.contains('teachers')) {
          const teachersStore = db.createObjectStore('teachers', { keyPath: 'id' });
          teachersStore.createIndex('by-school', 'school_id');
        }

        // Classes store
        if (!db.objectStoreNames.contains('classes')) {
          const classesStore = db.createObjectStore('classes', { keyPath: 'id' });
          classesStore.createIndex('by-school', 'school_id');
        }

        // Incidents store
        if (!db.objectStoreNames.contains('incidents')) {
          const incidentsStore = db.createObjectStore('incidents', { keyPath: 'id' });
          incidentsStore.createIndex('by-school', 'school_id');
          incidentsStore.createIndex('by-status', 'status');
        }

        // Exits store
        if (!db.objectStoreNames.contains('exits')) {
          const exitsStore = db.createObjectStore('exits', { keyPath: 'id' });
          exitsStore.createIndex('by-school', 'school_id');
          exitsStore.createIndex('by-status', 'status');
        }

        // Attendance store
        if (!db.objectStoreNames.contains('attendance')) {
          const attendanceStore = db.createObjectStore('attendance', { keyPath: 'id' });
          attendanceStore.createIndex('by-school', 'school_id');
          attendanceStore.createIndex('by-date', 'scanned_at');
        }

        // Metadata store (for cache expiration)
        if (!db.objectStoreNames.contains('metadata')) {
          db.createObjectStore('metadata', { keyPath: 'key' });
        }
      },
    }
  );

  return dbInstance;
}

/**
 * Check if cached data is still valid
 */
async function isValid(key: string, ttl: number): Promise<boolean> {
  try {
    const db = await getDB();
    const metadata = await db.get('metadata', key);
    
    if (!metadata) return false;
    
    const age = Date.now() - metadata.timestamp;
    return age < ttl;
  } catch {
    return false;
  }
}

/**
 * Update metadata timestamp
 */
async function updateMetadata(key: string, ttl: number): Promise<void> {
  try {
    const db = await getDB();
    await db.put('metadata', {
      key,
      timestamp: Date.now(),
      ttl,
    });
  } catch (error) {

    console.error('Failed to update metadata:', error);
  }
}

/**
 * Generic get from cache
 */
export async function getFromCache<T>(
  store: keyof CacheDBSchema,
  key: string | number,
  ttl: number
): Promise<T | null> {
  try {
    const cacheKey = `${store}-${key}`;
    
    if (!(await isValid(cacheKey, ttl))) {
      return null;
    }

    const db = await getDB();
    const data = await db.get(store as any, key as any);
    
    return data || null;
  } catch (error) {

    console.error(`Failed to get from cache (${store}):`, error);
    return null;
  }
}

/**
 * Generic get all from cache by index
 */
export async function getAllFromCache<T>(
  store: keyof CacheDBSchema,
  indexName: string,
  indexValue: any,
  ttl: number
): Promise<T[] | null> {
  try {
    const cacheKey = `${store}-${indexName}-${indexValue}`;
    
    if (!(await isValid(cacheKey, ttl))) {
      return null;
    }

    const db = await getDB();
    const data = await (db as IDBPDatabase).getAllFromIndex(store as string, indexName, indexValue);
    
    return (data as T[]) || null;
  } catch (error) {

    console.error(`Failed to get all from cache (${store}):`, error);
    return null;
  }
}

/**
 * Generic put to cache
 */
export async function putToCache<T>(
  store: keyof CacheDBSchema,
  data: T,
  ttl: number
): Promise<void> {
  try {
    const db = await getDB();
    await db.put(store as any, data as any);
    
    // Update metadata
    const key = (data as any).id;
    await updateMetadata(`${store}-${key}`, ttl);
  } catch (error) {

    console.error(`Failed to put to cache (${store}):`, error);
  }
}

/**
 * Generic put many to cache
 */
export async function putManyToCache<T>(
  store: keyof CacheDBSchema,
  items: T[],
  indexName: string,
  indexValue: any,
  ttl: number
): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction(store as any, 'readwrite');
    
    await Promise.all([
      ...items.map(item => tx.store.put(item as any)),
      tx.done,
    ]);
    
    // Update metadata for the collection
    await updateMetadata(`${store}-${indexName}-${indexValue}`, ttl);
  } catch (error) {

    console.error(`Failed to put many to cache (${store}):`, error);
  }
}

/**
 * Delete from cache
 */
export async function deleteFromCache(
  store: keyof CacheDBSchema,
  key: string | number
): Promise<void> {
  try {
    const db = await getDB();
    await db.delete(store as any, key as any);
    
    // Delete metadata
    await db.delete('metadata', `${store}-${key}`);
  } catch (error) {

    console.error(`Failed to delete from cache (${store}):`, error);
  }
}

/**
 * Clear entire store
 */
export async function clearStore(store: keyof CacheDBSchema): Promise<void> {
  try {
    const db = await getDB();
    await db.clear(store as any);
    
    // Clear related metadata
    const allMetadata = await db.getAll('metadata');
    const metadataToDelete = allMetadata.filter(m => m.key.startsWith(`${store}-`));
    
    await Promise.all(
      metadataToDelete.map(m => db.delete('metadata', m.key))
    );
  } catch (error) {

    console.error(`Failed to clear store (${store}):`, error);
  }
}

/**
 * Clear all caches
 */
export async function clearAllCaches(): Promise<void> {
  try {
    const db = await getDB();
    const stores = Object.keys(CACHE_CONFIG.IDB.STORES) as (keyof CacheDBSchema)[];
    
    await Promise.all(stores.map(store => db.clear(store as any)));
    await db.clear('metadata');
  } catch (error) {

    console.error('Failed to clear all caches:', error);
  }
}

/**
 * Get cache statistics
 */
export async function getCacheStats() {
  try {
    const db = await getDB();
    const stores = Object.keys(CACHE_CONFIG.IDB.STORES) as (keyof CacheDBSchema)[];
    
    const stats = await Promise.all(
      stores.map(async (store) => {
        const count = await db.count(store as any);
        return { store, count };
      })
    );
    
    return stats;
  } catch (error) {

    console.error('Failed to get cache stats:', error);
    return [];
  }
}
