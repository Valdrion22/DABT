'use client';

export type ErrorType = 
  | 'network'
  | 'permission'
  | 'validation'
  | 'server'
  | 'timeout'
  | 'unknown';

export interface AppError {
  type: ErrorType;
  message: string;
  userMessage: string;
  recoveryOptions: RecoveryOption[];
  canRetry: boolean;
  originalError?: Error;
}

export interface RecoveryOption {
  label: string;
  action: 'retry' | 'contact-support' | 'go-back' | 'refresh' | 'custom';
  callback?: () => void;
}

/**
 * Parse an error and return structured error information with recovery options
 */
export function parseError(error: unknown): AppError {
  // Network errors
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return {
      type: 'network',
      message: 'Network request failed',
      userMessage: 'Unable to connect to the server. Please check your internet connection.',
      recoveryOptions: [
        { label: 'Try Again', action: 'retry' },
        { label: 'Check Connection', action: 'refresh' },
      ],
      canRetry: true,
      originalError: error,
    };
  }

  // Permission errors
  if (error instanceof Error && (
    error.message.includes('permission') ||
    error.message.includes('unauthorized') ||
    error.message.includes('forbidden')
  )) {
    return {
      type: 'permission',
      message: 'Permission denied',
      userMessage: "You don't have permission to perform this action. Please contact your administrator.",
      recoveryOptions: [
        { label: 'Go Back', action: 'go-back' },
        { label: 'Contact Support', action: 'contact-support' },
      ],
      canRetry: false,
      originalError: error,
    };
  }

  // Validation errors
  if (error instanceof Error && (
    error.message.includes('validation') ||
    error.message.includes('invalid') ||
    error.message.includes('required')
  )) {
    return {
      type: 'validation',
      message: 'Validation failed',
      userMessage: error.message || 'Please check your input and try again.',
      recoveryOptions: [
        { label: 'Go Back', action: 'go-back' },
      ],
      canRetry: false,
      originalError: error,
    };
  }

  // Timeout errors
  if (error instanceof Error && error.message.includes('timeout')) {
    return {
      type: 'timeout',
      message: 'Request timed out',
      userMessage: 'The request took too long. Please try again.',
      recoveryOptions: [
        { label: 'Try Again', action: 'retry' },
        { label: 'Go Back', action: 'go-back' },
      ],
      canRetry: true,
      originalError: error,
    };
  }

  // Server errors (5xx)
  if (error instanceof Error && error.message.includes('500')) {
    return {
      type: 'server',
      message: 'Server error',
      userMessage: 'Something went wrong on our end. Please try again later.',
      recoveryOptions: [
        { label: 'Try Again', action: 'retry' },
        { label: 'Contact Support', action: 'contact-support' },
      ],
      canRetry: true,
      originalError: error,
    };
  }

  // Generic error
  const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
  return {
    type: 'unknown',
    message: errorMessage,
    userMessage: errorMessage || 'Something went wrong. Please try again.',
    recoveryOptions: [
      { label: 'Try Again', action: 'retry' },
      { label: 'Go Back', action: 'go-back' },
      { label: 'Contact Support', action: 'contact-support' },
    ],
    canRetry: true,
    originalError: error instanceof Error ? error : undefined,
  };
}

/**
 * Retry logic with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    initialDelay?: number;
    maxDelay?: number;
    backoffMultiplier?: number;
    onRetry?: (attempt: number, error: Error) => void;
  } = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    backoffMultiplier = 2,
    onRetry,
  } = options;

  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      if (attempt < maxRetries) {
        const delay = Math.min(
          initialDelay * Math.pow(backoffMultiplier, attempt),
          maxDelay
        );
        
        if (onRetry) {
          onRetry(attempt + 1, lastError);
        }
        
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError!;
}

/**
 * Get user-friendly error message based on error type
 */
export function getErrorMessage(error: unknown): string {
  const appError = parseError(error);
  return appError.userMessage;
}

/**
 * Check if error is retryable
 */
export function isRetryableError(error: unknown): boolean {
  const appError = parseError(error);
  return appError.canRetry;
}

/**
 * Get error icon based on error type
 */
export function getErrorIcon(errorType: ErrorType): string {
  switch (errorType) {
    case 'network':
      return '📡';
    case 'permission':
      return '🔒';
    case 'validation':
      return '⚠️';
    case 'server':
      return '🔧';
    case 'timeout':
      return '⏱️';
    default:
      return '❌';
  }
}

/**
 * Get error color based on error type
 */
export function getErrorColor(errorType: ErrorType): string {
  switch (errorType) {
    case 'network':
      return 'blue';
    case 'permission':
      return 'orange';
    case 'validation':
      return 'yellow';
    case 'server':
      return 'red';
    case 'timeout':
      return 'purple';
    default:
      return 'red';
  }
}
