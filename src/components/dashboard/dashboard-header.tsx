/**
 * Dashboard Header Component
 * Displays greeting, date, and quick action buttons
 * 
 * Features:
 * - Personalized greeting with teacher name
 * - Current date display
 * - Search, notifications, and settings buttons
 * - User avatar with initials
 * - Full accessibility support
 */

import { memo } from 'react';
import { Bell, Search, Settings } from 'lucide-react';

export interface DashboardHeaderProps {
  /** Teacher's name in Arabic */
  teacherName: string;
  /** Teacher's name in English (for avatar initial) */
  teacherNameEn: string;
  /** Formatted current date */
  currentDate: string;
  /** Number of unread notifications */
  notificationCount?: number;
  /** Search button click handler */
  onSearchClick?: () => void;
  /** Notifications button click handler */
  onNotificationsClick?: () => void;
  /** Settings button click handler */
  onSettingsClick?: () => void;
}

/**
 * Dashboard header with greeting and action buttons
 * Memoized to prevent unnecessary re-renders
 */
export const DashboardHeader = memo(function DashboardHeader({
  teacherName,
  teacherNameEn,
  currentDate,
  notificationCount = 0,
  onSearchClick,
  onNotificationsClick,
  onSettingsClick,
}: DashboardHeaderProps) {
  return (
    <header className="flex items-center justify-between mb-8">
      {/* Greeting Section */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-1 flex items-center gap-3">
          <span className="text-2xl" role="img" aria-label="waving hand">
            👋
          </span>
          <span>مرحباً، {teacherName}</span>
        </h1>
        <time className="text-slate-600 text-sm">{currentDate}</time>
      </div>

      {/* Action Buttons */}
      <nav className="flex items-center gap-3" aria-label="Quick actions">
        {/* Search Button */}
        <button
          type="button"
          onClick={onSearchClick}
          aria-label="Search"
          className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
        >
          <Search className="w-5 h-5 text-slate-600" aria-hidden="true" />
        </button>

        {/* Notifications Button */}
        <button
          type="button"
          onClick={onNotificationsClick}
          aria-label={
            notificationCount > 0
              ? `Notifications (${notificationCount} unread)`
              : 'Notifications'
          }
          className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 shadow-sm relative focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
        >
          <Bell className="w-5 h-5 text-slate-600" aria-hidden="true" />
          {notificationCount > 0 && (
            <>
              <span
                className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"
                aria-hidden="true"
              />
              <span className="sr-only">{notificationCount} unread notifications</span>
            </>
          )}
        </button>

        {/* Settings Button */}
        <button
          type="button"
          onClick={onSettingsClick}
          aria-label="Settings"
          className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
        >
          <Settings className="w-5 h-5 text-slate-600" aria-hidden="true" />
        </button>

        {/* User Avatar */}
        <div
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white font-semibold shadow-lg shadow-purple-500/30"
          role="img"
          aria-label={`${teacherNameEn}'s avatar`}
        >
          {teacherNameEn[0].toUpperCase()}
        </div>
      </nav>
    </header>
  );
});
