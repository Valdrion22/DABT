/**
 * Dashboard Error Boundary
 * Catches and handles errors in dashboard components
 * 
 * Features:
 * - Prevents entire app crash from component errors
 * - Provides user-friendly error UI
 * - Logs errors for debugging
 * - Customizable fallback UI
 * 
 * Usage:
 * <DashboardErrorBoundary>
 *   <YourComponent />
 * </DashboardErrorBoundary>
 */

'use client';

import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Copy, Check } from 'lucide-react';

interface Props {
  /** Child components to protect */
  children: ReactNode;
  /** Optional custom fallback UI */
  fallback?: ReactNode;
  /** Optional callback when error occurs */
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
  /** Whether an error has been caught */
  hasError: boolean;
  /** The caught error object */
  error?: Error;
  /** Whether error has been copied to clipboard */
  copied: boolean;
}

/**
 * Error boundary component for dashboard sections
 * Catches JavaScript errors anywhere in the child component tree
 */
export class DashboardErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, copied: false };
  }

  /**
   * Update state when an error is caught
   * This lifecycle method is called after an error has been thrown
   */
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, copied: false };
  }

  /**
   * Log error details for debugging
   * This lifecycle method is called after an error has been thrown
   */
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log to console in development
    console.error('Dashboard component error:', error, errorInfo);

    // Call optional error callback
    this.props.onError?.(error, errorInfo);

    // TODO: Log to error tracking service (e.g., Sentry)
    // Sentry.captureException(error, { contexts: { react: errorInfo } });
  }

  /**
   * Reset error state and retry rendering
   */
  handleReset = () => {
    this.setState({ hasError: false, error: undefined, copied: false });
  };

  /**
   * Copy error details to clipboard
   */
  handleCopyError = async () => {
    const errorText = this.formatErrorForClipboard();
    
    try {
      await navigator.clipboard.writeText(errorText);
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = errorText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2000);
    }
  };

  /**
   * Format error for clipboard
   */
  formatErrorForClipboard = (): string => {
    const { error } = this.state;
    const timestamp = new Date().toISOString();
    
    return `
=== DASHBOARD ERROR REPORT ===
Timestamp: ${timestamp}
Component: Dashboard
URL: ${typeof window !== 'undefined' ? window.location.href : 'Unknown'}

Error Message:
${error?.message || 'Unknown error'}

Stack Trace:
${error?.stack || 'No stack trace available'}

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
        <div className="p-6 bg-danger-dim border-2 border-danger rounded-xl">
          <div className="flex items-start gap-4">
            {/* Error icon */}
            <div className="flex-shrink-0 p-3 bg-white rounded-xl shadow-sm">
              <AlertTriangle className="w-6 h-6 text-danger" aria-hidden="true" />
            </div>

            {/* Error message */}
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-slate-900 mb-1">
                Something went wrong
              </h3>
              <p className="text-sm text-slate-600 mb-4">
                This component failed to load. Please try refreshing or contact support if the problem persists.
              </p>

              {/* Error details (development only) */}
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mt-3 p-3 bg-white rounded-lg border border-slate-200">
                  <summary className="text-xs font-mono text-slate-500 cursor-pointer hover:text-slate-700">
                    Error details (dev only)
                  </summary>
                  <pre className="mt-2 text-xs text-slate-600 overflow-auto">
                    {this.state.error.message}
                    {'\n\n'}
                    {this.state.error.stack}
                  </pre>
                </details>
              )}

              {/* Action buttons */}
              <div className="mt-4 flex gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={this.handleReset}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white border-2 border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  Try Again
                </button>

                <button
                  type="button"
                  onClick={this.handleCopyError}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white border-2 border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
                  title="Copy error details to clipboard"
                >
                  {this.state.copied ? (
                    <>
                      <Check className="w-4 h-4 text-green-600" aria-hidden="true" />
                      <span className="text-green-600">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      Copy Error
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Lightweight error boundary for inline components
 * Shows minimal error UI without taking up much space
 */
export class InlineErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, copied: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, copied: false };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Inline component error:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined, copied: false });
  };

  handleCopyError = async () => {
    const errorText = `Error: ${this.state.error?.message}\n\n${this.state.error?.stack}`;
    try {
      await navigator.clipboard.writeText(errorText);
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = errorText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2000);
    }
  };

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex items-center gap-2 p-3 bg-danger-dim border border-danger rounded-lg">
          <AlertTriangle className="w-4 h-4 text-danger flex-shrink-0" aria-hidden="true" />
          <span className="text-sm text-slate-700">Failed to load</span>
          <button
            type="button"
            onClick={this.handleCopyError}
            className="ml-auto p-1.5 hover:bg-white rounded transition-colors"
            title="Copy error"
          >
            {this.state.copied ? (
              <Check className="w-3.5 h-3.5 text-green-600" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-600" />
            )}
          </button>
          <button
            type="button"
            onClick={this.handleReset}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
          >
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
