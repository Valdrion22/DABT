'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Bell, Settings, Globe, Command } from 'lucide-react';
import { motion } from 'framer-motion';
import type { UserProfile, CurrentClass } from './types';
import { NotificationsPanel } from './notifications-panel';
import { useAuth } from '@/lib/contexts/auth-context';
import { useTranslation } from '@/lib/i18n';
import { useLanguageContext } from '@/contexts/language-context';
import { useNotificationTracking } from '@/hooks/use-notification-tracking';

interface TopbarProps {
  user: UserProfile;
  currentClass: CurrentClass | null;
  onSettingsOpen?: () => void;
}

export function Topbar({
  user,
  currentClass,
  onSettingsOpen,
}: TopbarProps) {
  const { session } = useAuth();
  const { t, isRTL, language } = useTranslation();
  const { setLanguage  } = useLanguageContext();
  const [scrolled, setScrolled] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const bellButtonRef = useRef<HTMLButtonElement>(null);
  
  // Use tracking hook for unseen count + notifications
  const { unseenCount, notifications, markAllAsSeen } = useNotificationTracking(session?.schoolId || null);

  const toggleLocale = () => {
    const newLang = language === 'ar' ? 'en' : 'ar';
    setLanguage(newLang);
  };

  // Helper function to get time ago
  const getTimeAgo = (dateStr: string): string => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  // Convert tracking notifications to panel format
  const panelNotifications = notifications.map(n => ({
    id: n.id,
    title: n.student_name || 'Notification',
    message: n.status || '',
    time: getTimeAgo(n.created_at),
    read: n.is_read || false,
  }));

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;
      
      if (isMod && e.key === 'n') {
        e.preventDefault();
        setNotificationsOpen(prev => !prev);
      }
      
      if (isMod && e.key === 'l') {
        e.preventDefault();
        toggleLocale();
      }
      
      if (isMod && e.key === ',') {
        e.preventDefault();
        onSettingsOpen?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleLocale, onSettingsOpen]);

  const searchPlaceholder = isRTL
    ? 'ابحث عن الطالب، أو اكتب "خروج" أو "حضور"...'
    : 'Search students, type \'exit\' or \'attendance\'...';
  const inClassText = t.dashboard.inClass;
  const locale = language;

  return (
    <>
      <motion.header
        initial={false}
        animate={{
          backgroundColor: scrolled ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 1)',
          backdropFilter: scrolled ? 'blur(20px) saturate(180%)' : 'blur(0px)',
        }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="sticky top-0 h-16 border-b border-zinc-200/60 hidden lg:flex items-center px-6 gap-4"
        style={{ zIndex: 40 }}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center text-white font-semibold text-sm shadow-md shadow-purple-500/20">
            {user.name.charAt(0)}
          </div>
          <div className="hidden xl:block">
            <p className="text-sm font-semibold text-zinc-900 leading-[1.3]">
              {locale === 'ar' ? user.nameAr : user.name}
            </p>
            <p className="text-xs text-zinc-500 leading-[1.3]">
              {locale === 'ar' ? user.roleAr : user.role}
            </p>
          </div>
        </div>

        <div className="w-px h-7 bg-zinc-200" />

        <div className="flex items-center gap-1.5">
          <button
            onClick={onSettingsOpen}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-all duration-150"
            aria-label="Settings"
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>

          <button
            ref={bellButtonRef}
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              if (!notificationsOpen) {
                markAllAsSeen();
              }
            }}
            className="relative w-9 h-9 flex items-center justify-center rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-all duration-150"
            aria-label={`Notifications${unseenCount > 0 ? ` (${unseenCount} unread)` : ''}`}
          >
            <Bell className="w-[18px] h-[18px]" />
            {unseenCount > 0 && (
              <span className="absolute top-1.5 end-1.5 w-1.5 h-1.5 bg-red-500 rounded-full ring-[1.5px] ring-white" />
            )}
          </button>

          <button
            onClick={toggleLocale}
            className="h-9 px-3 flex items-center gap-1.5 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-all duration-150"
            aria-label="Toggle language"
          >
            <Globe className="w-4 h-4" />
            <span className="hidden xl:inline">{locale === 'ar' ? 'English' : 'العربية'}</span>
          </button>
        </div>

        <div className="flex-1 max-w-[440px] mx-auto">
          <div className="relative">
            <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <div className="w-full h-9 ps-10 pe-16 text-sm bg-zinc-50 border border-zinc-200 rounded-lg flex items-center text-zinc-400">
              {searchPlaceholder}
            </div>
            <div className="absolute end-2.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 pointer-events-none">
              <kbd className="px-1.5 py-0.5 text-[10px] font-semibold bg-white border border-zinc-200 rounded text-zinc-500 flex items-center shadow-sm">
                <Command className="w-2.5 h-2.5" />
              </kbd>
              <kbd className="px-1.5 py-0.5 text-[10px] font-semibold bg-white border border-zinc-200 rounded text-zinc-500 shadow-sm">
                K
              </kbd>
            </div>
          </div>
        </div>

        {currentClass && (
          <div className="relative">
            <div className="h-10 px-4 flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 shadow-lg shadow-purple-500/30 transition-all duration-200 hover:shadow-xl hover:shadow-purple-500/40 hover:scale-[1.02]">
              <div className="relative flex items-center justify-center">
                <div className="w-2 h-2 bg-emerald-300 rounded-full shadow-sm shadow-emerald-400/50" />
                <div className="absolute w-2 h-2 bg-emerald-300 rounded-full animate-ping opacity-75" />
              </div>
              <span className="text-sm font-bold text-white whitespace-nowrap drop-shadow-sm">
                {inClassText}
              </span>
            </div>
          </div>
        )}
      </motion.header>

      <NotificationsPanel
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={panelNotifications}
        onMarkAllRead={markAllAsSeen}
        anchorRef={bellButtonRef}
      />
    </>
  );
}
