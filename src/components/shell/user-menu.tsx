'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Settings, LogOut, HelpCircle, Moon, Sun } from 'lucide-react';
import type { UserProfile } from './types';
import { useShell } from './context';

interface UserMenuProps {
  user: UserProfile;
  onSettingsClick?: () => void;
  onProfileClick?: () => void;
  onLogoutClick?: () => void;
  onHelpClick?: () => void;
}

export function UserMenu({
  user,
  onSettingsClick,
  onProfileClick,
  onLogoutClick,
  onHelpClick,
}: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { locale } = useShell();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const menuItems = [
    {
      id: 'profile',
      label: locale === 'ar' ? 'الملف الشخصي' : 'Profile',
      icon: User,
      onClick: () => {
        onProfileClick?.();
        setIsOpen(false);
      },
    },
    {
      id: 'settings',
      label: locale === 'ar' ? 'الإعدادات' : 'Settings',
      icon: Settings,
      onClick: () => {
        onSettingsClick?.();
        setIsOpen(false);
      },
    },
    {
      id: 'theme',
      label: locale === 'ar' ? 'المظهر' : 'Theme',
      icon: theme === 'light' ? Moon : Sun,
      onClick: () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
      },
    },
    {
      id: 'help',
      label: locale === 'ar' ? 'المساعدة' : 'Help',
      icon: HelpCircle,
      onClick: () => {
        onHelpClick?.();
        setIsOpen(false);
      },
    },
    {
      id: 'divider',
      label: '',
      icon: null,
      onClick: () => {},
    },
    {
      id: 'logout',
      label: locale === 'ar' ? 'تسجيل الخروج' : 'Logout',
      icon: LogOut,
      onClick: () => {
        onLogoutClick?.();
        setIsOpen(false);
      },
      danger: true,
    },
  ];

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-zinc-100 transition-all duration-150"
        aria-label="Open user menu"
        aria-expanded={isOpen}
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 shadow-md shadow-purple-500/20">
          {user.name.charAt(0)}
        </div>

        <div className="flex-1 text-start overflow-hidden">
          <p className="text-[13px] font-semibold text-zinc-900 truncate">
            {locale === 'ar' ? user.nameAr : user.name}
          </p>
          <p className="text-[11px] text-zinc-500 truncate">
            {locale === 'ar' ? user.roleAr : user.role}
          </p>
        </div>

        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0"
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <path d="m9 18 6-6-6-6" />
        </motion.svg>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute ${locale === 'ar' ? 'start-0' : 'end-0'} bottom-full mb-2 w-56 bg-white rounded-xl border border-zinc-200 shadow-xl shadow-zinc-900/10 overflow-hidden`}
            style={{ zIndex: 50 }}
          >
            <div className="p-3 border-b border-zinc-100 bg-zinc-50">
              <p className="text-sm font-semibold text-zinc-900 truncate">
                {locale === 'ar' ? user.nameAr : user.name}
              </p>
              <p className="text-xs text-zinc-500 truncate">
                {locale === 'ar' ? user.roleAr : user.role}
              </p>
            </div>

            <div className="py-1">
              {menuItems.map((item) => {
                if (item.id === 'divider') {
                  return <div key={item.id} className="my-1 h-px bg-zinc-200" />;
                }

                const Icon = item.icon!;
                return (
                  <button
                    key={item.id}
                    onClick={item.onClick}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors duration-150 ${
                      item.danger
                        ? 'text-red-600 hover:bg-red-50'
                        : 'text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="flex-1 text-start">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
