import React, { useState, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { NavSection as NavSectionType, UserProfile, CurrentClass } from './types';
import { NavItem } from './nav-item';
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

  // Collapsible section state - default all expanded, persist to localStorage
  const [expandedSections, setExpandedSections] = useState<Set<string>>(() => {
    if (typeof window === 'undefined') {
      // Default: all sections expanded on server
      const allSectionIds = sections.map(s => s.id);
      return new Set(allSectionIds);
    }
    const stored = localStorage.getItem('shell-sidebar-expanded-sections');
    if (stored) {
      try {
        return new Set(JSON.parse(stored));
      } catch {
        // Fallback: all sections expanded
        const allSectionIds = sections.map(s => s.id);
        return new Set(allSectionIds);
      }
    }
    // Default: all sections expanded
    const allSectionIds = sections.map(s => s.id);
    return new Set(allSectionIds);
  });

  // Persist expanded sections to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('shell-sidebar-expanded-sections', JSON.stringify([...expandedSections]));
    }
  }, [expandedSections]);

  // Toggle section expand/collapse
  const toggleSection = useCallback((sectionId: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  }, []);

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
        {sections.map(section => {
          const isSectionExpanded = expandedSections.has(section.id);
          const sectionLabel = locale === 'ar' ? section.labelAr : section.label;
          
          return (
            <div key={section.id} className="space-y-0.5">
              {!sidebarCollapsed && (
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center justify-between px-2.5 mb-1.5 hover:bg-zinc-50 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1"
                  aria-expanded={isSectionExpanded}
                  aria-label={`${isSectionExpanded ? (isRTL ? 'طي' : 'Collapse') : (isRTL ? 'توسيع' : 'Expand')} ${sectionLabel}`}
                >
                  <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
                    {sectionLabel}
                  </span>
                  <ChevronDown 
                    className={cn(
                      "w-3.5 h-3.5 text-zinc-400 transition-transform duration-200",
                      isSectionExpanded ? "rotate-0" : "-rotate-90"
                    )}
                    aria-hidden="true"
                  />
                </button>
              )}

              {sidebarCollapsed && (
                <div className="mx-auto w-6 h-px bg-zinc-200 mb-1" aria-hidden="true" />
              )}

              {/* Items - animate collapse/expand */}
              <div 
                className={cn(
                  "overflow-hidden transition-all duration-200",
                  isSectionExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
                )}
              >
                <div className="space-y-0.5">
                  {section.items.map(item => (
                    <NavItem key={item.id} item={item} collapsed={sidebarCollapsed} />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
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
