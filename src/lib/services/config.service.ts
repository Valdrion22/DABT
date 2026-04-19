/**
 * Configuration Service
 * Centralized environment configuration and validation
 */

import { logger } from '@/lib/utils/logger';

export interface DatabaseConfig {
  supabase: {
    url: string;
    anonKey: string;
  };
  turso: {
    url: string;
    authToken: string;
  };
  firebase: {
    config: any;
  };
  upstash: {
    url: string;
    token: string;
  };
  api: {
    url: string;
  };
}

class ConfigService {
  private config: DatabaseConfig;

  constructor() {
    this.config = this.loadConfig();
    this.validate();
  }

  private loadConfig(): DatabaseConfig {
    return {
      supabase: {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
        anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
      },
      turso: {
        url: process.env.NEXT_PUBLIC_TURSO_DATABASE_URL || '',
        authToken: process.env.NEXT_PUBLIC_TURSO_AUTH_TOKEN || '',
      },
      firebase: {
        config: this.parseFirebaseConfig(),
      },
      upstash: {
        url: process.env.NEXT_PUBLIC_UPSTASH_REDIS_REST_URL || '',
        token: process.env.NEXT_PUBLIC_UPSTASH_REDIS_REST_TOKEN || '',
      },
      api: {
        url: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
      },
    };
  }

  private parseFirebaseConfig(): any {
    try {
      const configStr = process.env.NEXT_PUBLIC_FIREBASE_CONFIG || '{}';
      return JSON.parse(configStr);
    } catch (error) {
      logger.error('Failed to parse Firebase config:', error);
      return {};
    }
  }

  private validate(): void {
    const errors: string[] = [];

    if (!this.config.supabase.url || this.config.supabase.url.includes('placeholder')) {
      errors.push('NEXT_PUBLIC_SUPABASE_URL is required');
    }

    if (!this.config.supabase.anonKey || this.config.supabase.anonKey.includes('placeholder')) {
      errors.push('NEXT_PUBLIC_SUPABASE_ANON_KEY is required');
    }

    if (errors.length > 0) {
      throw new Error(`Database configuration incomplete: ${errors.join(', ')}`);
    } else {
      console.info('✅ Database configuration validated');
    }
  }

  public getConfig(): DatabaseConfig {
    return this.config;
  }

  public isSupabaseConfigured(): boolean {
    return (
      !!this.config.supabase.url &&
      !this.config.supabase.url.includes('placeholder') &&
      !!this.config.supabase.anonKey &&
      !this.config.supabase.anonKey.includes('placeholder')
    );
  }

  public isTursoConfigured(): boolean {
    return (
      !!this.config.turso.url &&
      !this.config.turso.url.includes('placeholder') &&
      !!this.config.turso.authToken &&
      !this.config.turso.authToken.includes('placeholder')
    );
  }

  public isFirebaseConfigured(): boolean {
    return (
      !!this.config.firebase.config &&
      !!this.config.firebase.config.apiKey &&
      !this.config.firebase.config.apiKey.includes('mock')
    );
  }

  public isUpstashConfigured(): boolean {
    return (
      !!this.config.upstash.url &&
      !this.config.upstash.url.includes('placeholder') &&
      !!this.config.upstash.token &&
      !this.config.upstash.token.includes('placeholder')
    );
  }
}

// Singleton instance
export const configService = new ConfigService();
