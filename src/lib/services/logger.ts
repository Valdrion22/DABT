/**
 * Structured Logger
 * Centralized logging with consistent format and level control.
 * Replaces all scattered console.log/warn/error calls.
 *
 * In production, only 'warn' and 'error' levels are emitted.
 * In development, all levels are emitted.
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function getMinLevel(): LogLevel {
  if (process.env.NODE_ENV === 'production') return 'warn';
  return 'debug';
}

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVEL_PRIORITY[level] >= LOG_LEVEL_PRIORITY[getMinLevel()];
}

function formatMessage(level: LogLevel, module: string, action: string): string {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level.toUpperCase()}] [${module}] ${action}`;
}

function emit(level: LogLevel, module: string, action: string, data?: Record<string, unknown>): void {
  if (!shouldLog(level)) return;

  const message = formatMessage(level, module, action);

  switch (level) {
    case 'debug':
      data ? console.debug(message, data) : console.debug(message);
      break;
    case 'info':
      data ? console.info(message, data) : console.info(message);
      break;
    case 'warn':
      data ? console.warn(message, data) : console.warn(message);
      break;
    case 'error':
      data ? console.error(message, data) : console.error(message);
      break;
  }
}

export const logger = {
  debug: (module: string, action: string, data?: Record<string, unknown>) =>
    emit('debug', module, action, data),
  info: (module: string, action: string, data?: Record<string, unknown>) =>
    emit('info', module, action, data),
  warn: (module: string, action: string, data?: Record<string, unknown>) =>
    emit('warn', module, action, data),
  error: (module: string, action: string, data?: Record<string, unknown>) =>
    emit('error', module, action, data),
};
