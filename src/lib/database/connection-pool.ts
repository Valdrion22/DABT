/**
 * Database Connection Pool
 * 
 * Implements connection pooling to handle high concurrent load:
 * - Reuses database connections
 * - Prevents connection exhaustion
 * - Automatic connection recycling
 * - Health checks and monitoring
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from '@/lib/supabase/types';

interface PoolConfig {
  min: number;
  max: number;
  idleTimeoutMillis: number;
  connectionTimeoutMillis: number;
  maxWaitingClients: number;
}

interface PoolStats {
  total: number;
  idle: number;
  active: number;
  waiting: number;
}

class ConnectionPool {
  private pool: SupabaseClient<Database>[] = [];
  private activeConnections = new Set<SupabaseClient<Database>>();
  private waitingQueue: Array<{
    resolve: (client: SupabaseClient<Database>) => void;
    reject: (error: Error) => void;
    timestamp: number;
  }> = [];
  
  private config: PoolConfig = {
    min: 5,
    max: 100,
    idleTimeoutMillis: 30000, // 30 seconds
    connectionTimeoutMillis: 5000, // 5 seconds
    maxWaitingClients: 1000,
  };
  
  private cleanupInterval: NodeJS.Timeout | null = null;
  
  constructor(config?: Partial<PoolConfig>) {
    if (config) {
      this.config = { ...this.config, ...config };
    }
    
    // Initialize minimum connections
    this.initialize();
    
    // Start cleanup interval
    this.startCleanup();
  }
  
  /**
   * Initialize minimum pool connections
   */
  private async initialize() {
    for (let i = 0; i < this.config.min; i++) {
      const client = this.createConnection();
      this.pool.push(client);
    }
  }
  
  /**
   * Create a new Supabase client connection
   */
  private createConnection(): SupabaseClient<Database> {
    return createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          persistSession: false, // Server-side, no session persistence
          autoRefreshToken: false,
        },
        db: {
          schema: 'public',
        },
        global: {
          headers: {
            'x-connection-pool': 'true',
          },
        },
      }
    );
  }
  
  /**
   * Acquire a connection from the pool
   */
  async acquire(): Promise<SupabaseClient<Database>> {
    // Try to get an idle connection
    const idleConnection = this.pool.pop();
    if (idleConnection) {
      this.activeConnections.add(idleConnection);
      return idleConnection;
    }
    
    // Create new connection if under max limit
    if (this.getTotalConnections() < this.config.max) {
      const newConnection = this.createConnection();
      this.activeConnections.add(newConnection);
      return newConnection;
    }
    
    // Wait for a connection to become available
    return this.waitForConnection();
  }
  
  /**
   * Wait for a connection to become available
   */
  private async waitForConnection(): Promise<SupabaseClient<Database>> {
    if (this.waitingQueue.length >= this.config.maxWaitingClients) {
      throw new Error('Connection pool queue is full');
    }
    
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        const index = this.waitingQueue.findIndex(
          (item) => item.resolve === resolve
        );
        if (index !== -1) {
          this.waitingQueue.splice(index, 1);
        }
        reject(new Error('Connection timeout'));
      }, this.config.connectionTimeoutMillis);
      
      this.waitingQueue.push({
        resolve: (client) => {
          clearTimeout(timeout);
          resolve(client);
        },
        reject: (error) => {
          clearTimeout(timeout);
          reject(error);
        },
        timestamp: Date.now(),
      });
    });
  }
  
  /**
   * Release a connection back to the pool
   */
  release(client: SupabaseClient<Database>) {
    this.activeConnections.delete(client);
    
    // If there are waiting clients, give them the connection
    const waiting = this.waitingQueue.shift();
    if (waiting) {
      this.activeConnections.add(client);
      waiting.resolve(client);
      return;
    }
    
    // Return to pool if under max idle connections
    if (this.pool.length < this.config.max) {
      this.pool.push(client);
    }
  }
  
  /**
   * Execute a query with automatic connection management
   */
  async query<T>(
    fn: (client: SupabaseClient<Database>) => Promise<T>
  ): Promise<T> {
    const client = await this.acquire();
    try {
      return await fn(client);
    } finally {
      this.release(client);
    }
  }
  
  /**
   * Get pool statistics
   */
  getStats(): PoolStats {
    return {
      total: this.getTotalConnections(),
      idle: this.pool.length,
      active: this.activeConnections.size,
      waiting: this.waitingQueue.length,
    };
  }
  
  /**
   * Get total number of connections
   */
  private getTotalConnections(): number {
    return this.pool.length + this.activeConnections.size;
  }
  
  /**
   * Start cleanup interval to remove idle connections
   */
  private startCleanup() {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      
      // Remove excess idle connections
      while (
        this.pool.length > this.config.min &&
        this.pool.length > 0
      ) {
        this.pool.pop();
      }
      
      // Clean up timed-out waiting clients
      this.waitingQueue = this.waitingQueue.filter((item) => {
        const isTimedOut =
          now - item.timestamp > this.config.connectionTimeoutMillis;
        if (isTimedOut) {
          item.reject(new Error('Connection timeout'));
        }
        return !isTimedOut;
      });
    }, this.config.idleTimeoutMillis);
  }
  
  /**
   * Drain the pool and close all connections
   */
  async drain() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    
    // Reject all waiting clients
    this.waitingQueue.forEach((item) => {
      item.reject(new Error('Pool is draining'));
    });
    this.waitingQueue = [];
    
    // Clear all connections
    this.pool = [];
    this.activeConnections.clear();
  }
  
  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      const client = await this.acquire();
      const { error } = await client.from('schools').select('id').limit(1);
      this.release(client);
      return !error;
    } catch (error) {
      console.error('Connection pool health check failed:', error);
      return false;
    }
  }
}

// Singleton instance
let poolInstance: ConnectionPool | null = null;

export function getConnectionPool(config?: Partial<PoolConfig>): ConnectionPool {
  if (!poolInstance) {
    poolInstance = new ConnectionPool(config);
  }
  return poolInstance;
}

// Export for use in API routes
export const connectionPool = getConnectionPool();

/**
 * Helper function to execute queries with connection pooling
 */
export async function withConnection<T>(
  fn: (client: SupabaseClient<Database>) => Promise<T>
): Promise<T> {
  return connectionPool.query(fn);
}

/**
 * Get pool statistics for monitoring
 */
export function getPoolStats(): PoolStats {
  return connectionPool.getStats();
}

/**
 * Health check endpoint
 */
export async function checkPoolHealth(): Promise<boolean> {
  return connectionPool.healthCheck();
}
