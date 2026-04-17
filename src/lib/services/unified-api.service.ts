/**
 * Unified API Service
 *
 * Supabase-only adapter retained for compatibility with existing imports.
 */
import { apiService } from './api.service';

export const unifiedApiService = apiService;

export type {
  Student,
  Teacher,
  Class,
  ScanSession,
  ScanEvent,
  BehaviorIncident,
  ExitRequest,
  DashboardStats,
  ScheduleItem,
  ActivityItem,
  AttendanceMetrics,
  WeeklyStats,
} from './api.service';
