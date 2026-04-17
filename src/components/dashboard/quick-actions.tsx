/**
 * Quick Actions Component
 * Primary action buttons for attendance and exit management
 * 
 * Improvements:
 * - Extracted from monolithic component
 * - Props-based with proper TypeScript
 * - Event handlers for real functionality
 * - Accessibility labels
 */

'use client';

import { QrCode, LogOut } from 'lucide-react';
import { COLORS } from '@/lib/constants/dashboard-theme';

interface QuickActionsProps {
  /** Callback when "Take Attendance" is clicked */
  onTakeAttendance?: () => void;
  /** Callback when "Exit Management" is clicked */
  onExitManagement?: () => void;
  /** Disable attendance button */
  disableAttendance?: boolean;
  /** Disable exit management button */
  disableExitManagement?: boolean;
}

export function QuickActions({
  onTakeAttendance,
  onExitManagement,
  disableAttendance = false,
  disableExitManagement = false,
}: QuickActionsProps) {
  return (
    <section className="grid grid-cols-2 gap-4" aria-label="Quick actions">
      <button
        type="button"
        onClick={onTakeAttendance}
        disabled={disableAttendance}
        className="flex h-14 items-center justify-center gap-3 rounded-2xl text-base font-semibold text-white transition-all duration-150 hover:opacity-90 active:scale-[0.99] shadow-md shadow-violet-300/40 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          background: `linear-gradient(135deg, var(--primary-dark), var(--primary))`,
        }}
        aria-label="Take attendance for current class"
      >
        <QrCode className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
        Take Attendance
      </button>

      <button
        type="button"
        onClick={onExitManagement}
        disabled={disableExitManagement}
        className="flex h-14 items-center justify-center gap-3 rounded-2xl text-base font-semibold transition-all duration-150 hover:bg-slate-100 active:scale-[0.99] border bg-white disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ color: COLORS.slate[700], borderColor: COLORS.slate[200] }}
        aria-label="Manage student exits"
      >
        <LogOut className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
        Exit Management
      </button>
    </section>
  );
}
