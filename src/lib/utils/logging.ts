/**
 * Structured Logging Utility
 * Provides consistent logging format for monitoring
 */

import { redactSecrets } from '@/lib/errors/dabt-error';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEvent {
  timestamp: string;
  level: LogLevel;
  event: string;
  metadata?: Record<string, unknown>;
  environment: string;
}

/**
 * Log an event with structured format
 */
export function logEvent(
  level: LogLevel,
  event: string,
  metadata?: Record<string, unknown>
) {
  const log: LogEvent = {
    timestamp: new Date().toISOString(),
    level,
    event,
    metadata: metadata ? redactSecrets(metadata) : undefined,
    environment: process.env.NODE_ENV || 'development',
  };

  // Console output
  const consoleMethod = level === 'error' ? console.error : console.log;
  consoleMethod(JSON.stringify(log));

  // Send to monitoring service in production
  if (process.env.NODE_ENV === 'production') {
    // TODO: Send to Sentry, LogRocket, or other monitoring service
    // sendToMonitoring(log);
  }
}

/**
 * Measure performance of an operation
 */
export async function measurePerformance<T>(
  operation: string,
  fn: () => Promise<T>
): Promise<T> {
  const start = performance.now();

  try {
    const result = await fn();
    const duration = performance.now() - start;

    logEvent('info', 'performance_metric', {
      operation,
      duration_ms: Math.round(duration),
      status: 'success',
    });

    return result;
  } catch (error) {
    const duration = performance.now() - start;

    logEvent('error', 'performance_metric', {
      operation,
      duration_ms: Math.round(duration),
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown',
    });

    throw error;
  }
}

/**
 * Log user action
 */
export function logUserAction(
  action: string,
  metadata?: Record<string, unknown>
) {
  logEvent('info', 'user_action', {
    action,
    ...metadata,
  });
}

/**
 * Log API call
 */
export function logApiCall(
  method: string,
  endpoint: string,
  statusCode: number,
  duration: number
) {
  logEvent('info', 'api_call', {
    method,
    endpoint,
    status_code: statusCode,
    duration_ms: Math.round(duration),
  });
}

/**
 * Log error with context
 */
export function logError(
  error: Error,
  context?: Record<string, unknown>
) {
  logEvent('error', 'error_occurred', {
    error_name: error.name,
    error_message: error.message,
    error_stack: error.stack,
    ...context,
  });
}
