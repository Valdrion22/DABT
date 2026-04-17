/**
 * Error Logging Service
 * Centralized error logging with support for multiple backends
 * 
 * Features:
 * - Console logging in development
 * - External service integration (Sentry, LogRocket, etc.)
 * - Structured error context
 * - Automatic error categorization
 */

export interface ErrorContext {
  /** React ErrorInfo from error boundary */
  errorInfo?: any;
  /** Component or module where error occurred */
  context?: string;
  /** ISO timestamp */
  timestamp?: string;
  /** User ID if available */
  userId?: string;
  /** Additional metadata */
  [key: string]: any;
}

export type ErrorSeverity = 'fatal' | 'error' | 'warning' | 'info';

/**
 * Log error to appropriate service based on environment
 * 
 * @param error - Error object
 * @param context - Additional context about the error
 * @param severity - Error severity level
 */
export function logError(
  error: Error,
  context?: ErrorContext,
  severity: ErrorSeverity = 'error'
): void {
  const enrichedContext = {
    ...context,
    timestamp: context?.timestamp || new Date().toISOString(),
    severity,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    url: typeof window !== 'undefined' ? window.location.href : undefined,
  };

  // Always log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.group(`[${severity.toUpperCase()}] ${error.name}: ${error.message}`);
    console.error('Error:', error);
    console.log('Context:', enrichedContext);
    console.log('Stack:', error.stack);
    console.groupEnd();
    return;
  }

  // Production: Send to error tracking service
  try {
    // TODO: Integrate with your error tracking service
    // Examples:
    
    // Sentry
    // Sentry.captureException(error, {
    //   level: severity,
    //   extra: enrichedContext,
    // });
    
    // LogRocket
    // LogRocket.captureException(error, {
    //   extra: enrichedContext,
    // });
    
    // Custom API endpoint
    // fetch('/api/errors', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({
    //     error: {
    //       name: error.name,
    //       message: error.message,
    //       stack: error.stack,
    //     },
    //     context: enrichedContext,
    //   }),
    // });
    
    // Fallback: log to console
    console.error('Error:', error, enrichedContext);
  } catch (loggingError) {
    // Don't let logging errors break the app
    console.error('Failed to log error:', loggingError);
    console.error('Original error:', error);
  }
}

/**
 * Log warning (non-critical issues)
 */
export function logWarning(message: string, context?: ErrorContext): void {
  const warning = new Error(message);
  warning.name = 'Warning';
  logError(warning, context, 'warning');
}

/**
 * Log info (for debugging)
 */
export function logInfo(message: string, context?: ErrorContext): void {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[INFO] ${message}`, context);
  }
}
