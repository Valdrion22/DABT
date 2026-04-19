'use client';

import { useState, useRef } from 'react';
import { Search, Bell, Globe, Menu } from 'lucide-react';
import type { UserProfile } from './types';
import { useShell } from './context';
import { NotificationsPanel } from './notifications-panel';

interface TopbarMobileProps {
  user: UserProfile;
  notificationCount?: number;
}

export function TopbarMobile({
  user,
  notificationCount = 0,
}: TopbarMobileProps) {
  const { locale, toggleMobileMenu, toggleLocale } = useShell();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const bellButtonRef = useRef<HTMLButtonElement>(null);

  const mockNotifications = [
    {
      id: '1',
      title: 'New behavior incident',
      message: 'Student Ahmed received a positive star',
      time: '5 minutes ago',
      read: false,
    },
    {
      id: '2',
      title: 'Attendance reminder',
      message: 'Class 8A attendance not taken yet',
      time: '1 hour ago',
      read: false,
    },
  ];

  return (
    <>
      <header
        className="lg:hidden fixed top-0 inset-x-0 h-14 bg-white/95 backdrop-blur-md border-b border-zinc-200/60 flex items-center px-4 gap-3"
        style={{ zIndex: 40 }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center text-white font-semibold text-xs shadow-lg shadow-purple-500/25">
            {user.name.charAt(0)}
          </div>

          <button
            ref={bellButtonRef}
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative w-9 h-9 flex items-center justify-center rounded-full text-zinc-600 active:bg-zinc-100 transition-colors duration-150"
            aria-label={`Notifications${notificationCount > 0 ? ` (${notificationCount} unread)` : ''}`}
          >
            <Bell className="w-5 h-5" />
            {notificationCount > 0 && (
              <span className="absolute top-0 end-0 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
            )}
          </button>

          <button
            onClick={toggleLocale}
            className="w-9 h-9 flex items-center justify-center rounded-full text-zinc-600 active:bg-zinc-100 transition-colors duration-150"
            aria-label="Toggle language"
          >
            <Globe className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 h-9 flex items-center justify-center gap-2 bg-zinc-50 rounded-full text-sm text-zinc-400">
          <Search className="w-4 h-4" />
          <span>{locale === 'ar' ? 'بحث' : 'Search'}</span>
        </div>

        <button
          onClick={toggleMobileMenu}
          className="w-9 h-9 flex items-center justify-center rounded-full text-zinc-600 active:bg-zinc-100 transition-colors duration-150"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      <NotificationsPanel
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={mockNotifications}
        onMarkAllRead={() => console.log('Mark all read')}
        anchorRef={bellButtonRef}
      />
    </>
  );
}
