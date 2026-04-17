/**
 * Service Layer - Unified Export
 * 
 * This file provides a single entry point for data services.
 * 
 * @deprecated Many services are being phased out in favor of Server Actions and Server Queries
 * 
 * Usage:
 *   import { dataService } from '@/lib/services';
 *   const students = await dataService.getStudents(schoolId);
 */

import { apiService } from './api.service';
import { configService } from './config.service';

/**
 * Canonical data service
 * @deprecated Use Server Actions (src/lib/actions/*) and Server Queries (src/lib/queries/*) instead
 */
export const dataService = apiService;

/**
 * Type-safe export ensures both implementations match the same interface
 * This prevents bugs where mock and real APIs diverge
 */
export type DataService = typeof dataService;

/**
 * Re-export config service for convenience
 */
export { configService } from './config.service';

/**
 * Re-export domain services
 */
export { findStudentService } from './find-student.service';
export { settingsService } from './settings.service';
export { logger } from './logger';

/**
 * Re-export notification system
 */
export {
  triggerNotification,
  notifyAbsent,
  notifyExitOverdue,
  notifyBehaviorViolation,
  onNotification,
} from './notifications';

/**
 * Current validated configuration
 */
export const config = configService.getConfig();
