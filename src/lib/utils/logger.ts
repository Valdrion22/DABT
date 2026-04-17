/**
 * Centralized logging utility
 * Provides structured logging with environment-aware output
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: unknown;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development';
  private isTest = process.env.NODE_ENV === 'test';

  private shouldLog(level: LogLevel): boolean {
    // Don't log in test environment unless explicitly enabled
    if (this.isTest && !process.env.ENABLE_TEST_LOGS) {
      return false;
    }

    // In production, only log warnings and errors
    if (!this.isDevelopment && (level === 'debug' || level === 'info')) {
      return false;
    }

    return true;
  }

  private formatMessage(level: LogLevel, message: string, context?: LogContext): string {
    const timestamp = new Date().toISOString();
    const prefix = this.getPrefix(level);
    
    if (context && Object.keys(context).length > 0) {
      return `[${timestamp}] ${prefix} ${message} ${JSON.stringify(context)}`;
    }
    
    return `[${timestamp}] ${prefix} ${message}`;
  }

  private getPrefix(level: LogLevel): string {
    const prefixes = {
      debug: '🔍',
      info: 'ℹ️',
      warn: '⚠️',
      error: '❌'
    };
    return prefixes[level];
  }

  debug(message: string, context?: LogContext): void {
    if (this.shouldLog('debug')) {
      console.debug(this.formatMessage('debug', message, context));
    }
  }

  info(message: string, context?: LogContext): void {
    if (this.shouldLog('info')) {
      console.info(this.formatMessage('info', message, context));
    }
  }

  warn(message: string, context?: LogContext): void {
    if (this.shouldLog('warn')) {
      console.warn(this.formatMessage('warn', message, context));
    }
  }

  error(message: string, error?: Error | unknown, context?: LogContext): void {
    if (this.shouldLog('error')) {
      const errorContext = {
        ...context,
        error: error instanceof Error ? {
          message: error.message,
          stack: error.stack,
          name: error.name
        } : error
      };
      console.error(this.formatMessage('error', message, errorContext));
    }
  }

  // Specialized logging methods
  middleware(message: string, context?: LogContext): void {
    this.debug(`[Middleware] ${message}`, context);
  }

  api(message: string, context?: LogContext): void {
    this.debug(`[API] ${message}`, context);
  }

  auth(message: string, context?: LogContext): void {
    this.info(`[Auth] ${message}`, context);
  }

  database(message: string, context?: LogContext): void {
    this.debug(`[Database] ${message}`, context);
  }
}

// Export singleton instance
export const logger = new Logger();

// Export type for external use
export type { LogLevel, LogContext };
