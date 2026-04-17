'use client';

import { Component, ReactNode, ErrorInfo } from 'react';
import { AlertTriangle, RefreshCw, Copy, Check } from 'lucide-react';
import { logError } from '@/lib/services/error-logger';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  copied: boolean;
}

/**
 * Global Error Boundary Component
 * Catches React errors and displays a fallback UI
 * 
 * Features:
 * - Catches all React component errors
 * - Displays user-friendly error message
 * - Provides reload button
 * - Logs errors for monitoring
 * - Supports custom fallback UI
 * 
 * Usage:
 * ```tsx
 * <ErrorBoundary>
 *   <App />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, copied: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, copied: false };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error to service (console in dev, external service in prod)
    logError(error, {
      errorInfo,
      context: 'ErrorBoundary',
      componentStack: errorInfo.componentStack,
    }, 'fatal');
    
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined, copied: false });
  };

  handleCopyError = async () => {
    const errorText = this.formatErrorForClipboard();
    
    try {
      await navigator.clipboard.writeText(errorText);
      this.setState({ copied: true });
      
      // Reset copied state after 2 seconds
      setTimeout(() => {
        this.setState({ copied: false });
      }, 2000);
    } catch (err) {
      console.error('Failed to copy error:', err);
      // Fallback: create a temporary textarea
      const textarea = document.createElement('textarea');
      textarea.value = errorText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      
      this.setState({ copied: true });
      setTimeout(() => {
        this.setState({ copied: false });
      }, 2000);
    }
  };

  formatErrorForClipboard = (): string => {
    const { error, errorInfo } = this.state;
    const timestamp = new Date().toISOString();
    const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown';
    const url = typeof window !== 'undefined' ? window.location.href : 'Unknown';
    
    return `
=== ERROR REPORT ===
Timestamp: ${timestamp}
URL: ${url}
User Agent: ${userAgent}

Error Message:
${error?.message || 'Unknown error'}

Error Stack:
${error?.stack || 'No stack trace available'}

Component Stack:
${errorInfo?.componentStack || 'No component stack available'}

Environment:
- Node ENV: ${process.env.NODE_ENV || 'unknown'}
- Platform: ${typeof window !== 'undefined' ? window.navigator.platform : 'unknown'}

=== END REPORT ===
    `.trim();
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-4">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
            {/* Error Icon */}
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>

            {/* Error Title */}
            <h1 className="text-2xl font-bold text-zinc-900 mb-3">
              Something went wrong
            </h1>

            {/* Error Message */}
            <p className="text-zinc-600 mb-6">
              {this.state.error?.message || 'An unexpected error occurred. Please try reloading the page.'}
            </p>

            {/* Error Details (Development Only) */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mb-6 text-left">
                <summary className="cursor-pointer text-sm text-zinc-500 hover:text-zinc-700 mb-2">
                  Technical Details
                </summary>
                <div className="relative">
                  <pre className="text-xs bg-zinc-100 p-4 rounded-lg overflow-auto max-h-40 text-zinc-800">
                    {this.state.error.stack}
                  </pre>
                  <button
                    onClick={this.handleCopyError}
                    className="absolute top-2 right-2 p-2 bg-white rounded-md shadow-sm hover:bg-zinc-50 transition-colors border border-zinc-200"
                    title="Copy error details"
                  >
                    {this.state.copied ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4 text-zinc-600" />
                    )}
                  </button>
                </div>
              </details>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 justify-center flex-wrap">
              <button
                onClick={() => window.location.reload()}
                className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
              >
                <RefreshCw className="w-4 h-4" />
                Reload Page
              </button>
              
              <button
                onClick={this.handleReset}
                className="px-6 py-3 bg-zinc-100 text-zinc-700 rounded-lg hover:bg-zinc-200 transition-colors font-medium"
              >
                Try Again
              </button>

              {/* Copy Error Button - Always visible */}
              <button
                onClick={this.handleCopyError}
                className="flex items-center gap-2 px-6 py-3 bg-zinc-100 text-zinc-700 rounded-lg hover:bg-zinc-200 transition-colors font-medium"
                title="Copy error details to clipboard"
              >
                {this.state.copied ? (
                  <>
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-green-600">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Error
                  </>
                )}
              </button>
            </div>

            {/* Support Link */}
            <p className="mt-6 text-sm text-zinc-500">
              If this problem persists, please{' '}
              <a href="/support" className="text-purple-600 hover:text-purple-700 underline">
                contact support
              </a>
            </p>
            
            {/* Error ID for support reference */}
            {process.env.NODE_ENV === 'production' && (
              <p className="mt-2 text-xs text-zinc-400">
                Error ID: {Date.now().toString(36)}
              </p>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
