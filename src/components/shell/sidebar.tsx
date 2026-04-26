import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import type { NavSection as NavSectionType, UserProfile, CurrentClass } from './types';
import { NavSection } from './nav-section';
import { CurrentClassWidget } from './current-class-widget';
import { UserMenu } from './user-menu';
import { useShell } from './context';
import { useTranslation } from '@/lib/i18n';

interface SidebarProps {
  sections: NavSectionType[];
  user: UserProfile;
  currentClass: CurrentClass | null;
  onTakeAttendance?: () => void;
  onSettingsOpen?: () => void;
  onProfileOpen?: () => void;
  onLogout?: () => void;
  onHelpOpen?: () => void;
  logo?: React.ReactNode;
}

export function Sidebar({
  sections,
  user,
  currentClass,
  onTakeAttendance,
  onSettingsOpen,
  onProfileOpen,
  onLogout,
  onHelpOpen,
  logo,
}: SidebarProps) {
  const { state, toggleSidebar } = useShell();
  const { sidebarCollapsed } = state;
  const { t, isRTL, language } = useTranslation();
  const locale = language;

  const ChevronIcon = isRTL
    ? sidebarCollapsed ? ChevronLeft : ChevronRight
    : sidebarCollapsed ? ChevronRight : ChevronLeft;

  return (
    <motion.aside
      key={`sidebar-${locale}`}
      initial={false}
      animate={{ width: sidebarCollapsed ? 64 : 240 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={`hidden lg:flex flex-col fixed top-0 ${isRTL ? 'right-0' : 'left-0'} h-screen overflow-y-auto bg-white ${isRTL ? 'border-l' : 'border-r'} border-zinc-200/60`}
      style={{ zIndex: 40 }}
      aria-label={isRTL ? 'القائمة الرئيسية' : 'Main navigation'}
      aria-hidden={state.overlayOpen}
    >
      <div className="flex items-center h-16 px-3 border-b border-zinc-100 flex-shrink-0 bg-white">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2.5 flex-1">
            {logo || (
              <>
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-sm">
                  <span className="text-white font-bold text-sm">D</span>
                </div>
                <span className="text-lg font-bold text-zinc-900">
                  Dabt
                </span>
              </>
            )}
          </div>
        )}

        <button
          onClick={toggleSidebar}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-all duration-200"
          aria-label={sidebarCollapsed ? (isRTL ? 'توسيع القائمة' : 'Expand sidebar') : (isRTL ? 'طي القائمة' : 'Collapse sidebar')}
        >
          <ChevronIcon className="w-4 h-4" strokeWidth={2.5} />
        </button>
      </div>

      <div className="pt-2 px-2 space-y-3">
        {sections.map(section => (
          <NavSection key={section.id} section={section} collapsed={sidebarCollapsed} />
        ))}
      </div>

      {!sidebarCollapsed && (
        <div className="pb-2 mt-[140px]">
          <CurrentClassWidget classData={currentClass} onTakeAttendance={onTakeAttendance} />
        </div>
      )}

      <div className="border-t border-zinc-100 p-2 mt-auto bg-white">
        {!sidebarCollapsed ? (
          <UserMenu
            user={user}
            onSettingsClick={onSettingsOpen}
            onProfileClick={onProfileOpen}
            onLogoutClick={onLogout}
            onHelpClick={onHelpOpen}
          />
        ) : (
          <button
            onClick={toggleSidebar}
            className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-zinc-100 transition-all duration-150"
            aria-label={isRTL ? 'توسيع لرؤية قائمة المستخدم' : 'Expand to see user menu'}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center text-white font-semibold text-xs shadow-md shadow-purple-500/20">
              {user.name.charAt(0)}
            </div>
          </button>
        )}
      </div>
    </motion.aside>
  );
}
