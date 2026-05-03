'use client';

import { usePathname } from 'next/navigation';
import { memo, useState, useCallback, useEffect } from 'react';
import { ChevronRight, ChevronLeft, ChevronDown } from 'lucide-react';
import { getNavigationByRole } from '@/lib/config/navigation-by-role';
import type { NavigationItem } from '@/lib/config/navigation.config';
import { DabtLogoIcon } from './dabt-logo-icon';
import { SidebarNavItem } from './sidebar-nav-item';
import { SidebarProfileMenu } from './sidebar-profile-menu';
import { useSidebarState } from '@/hooks/use-sidebar-state';
import { useSidebarKeyboard } from '@/hooks/use-sidebar-keyboard';
import { useUser } from '@/lib/contexts/user-context';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';
import { useLanguage } from '@/contexts/language-context';
/**
 * World-Class Sidebar Navigation Component
 * Inspired by Apple, Duolingo, and Samsung's best practices
 * 
 * Architecture:
 * - Adaptive design: Full sidebar on desktop, floating on tablets, hidden on mobile
 * - Role-based navigation: Different menu items per user role
 * - Smooth animations with GPU acceleration
 * - Smart auto-collapse on tablets for more content space
 * - Keyboard accessible with focus management
 * 
 * Features:
 * - Icon-only collapsed state (72px width)
 * - Full expanded state (280px width)
 * - Floating mode on tablets with backdrop blur
 * - Toggle button for expand/collapse
 * - Keyboard shortcut (Ctrl/Cmd + B) to toggle
 * - State persists to localStorage
 * - Role-specific quick actions
 * - Smooth animations and transitions
 * - Arabic RTL support
 * - WCAG 2.1 AA compliant
 */
export const Sidebar = memo(function Sidebar() {
  const pathname = usePathname() ?? '/';
  const { language  } = useLanguage();
  const { t } = useTranslation();
  
  // Sidebar state with localStorage persistence
  const { isExpanded, toggleSidebar } = useSidebarState();
  
  // User context with Supabase/mock data integration
  const { user, logout } = useUser();
  
  // Dark mode state (TODO: Connect to global theme context)
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Collapsible section state - default all expanded, persist to localStorage
  const [expandedSections, setExpandedSections] = useState<Set<string>>(() => {
    if (typeof window === 'undefined') {
      // Default: all sections expanded on server
      const allSectionIds = getNavigationByRole('teacher').sections.map(s => s.id);
      return new Set(allSectionIds);
    }
    const stored = localStorage.getItem('sidebar-expanded-sections');
    if (stored) {
      try {
        return new Set(JSON.parse(stored));
      } catch {
        // Fallback: all sections expanded
        const allSectionIds = navigationConfig.sections.map(s => s.id);
        return new Set(allSectionIds);
      }
    }
    // Default: all sections expanded
    const allSectionIds = navigationConfig.sections.map(s => s.id);
    return new Set(allSectionIds);
  });

  // Persist expanded sections to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('sidebar-expanded-sections', JSON.stringify([...expandedSections]));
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

  // Keyboard shortcut support (Ctrl/Cmd + B)
  useSidebarKeyboard(toggleSidebar);

  // Memoized event handlers
  const toggleDarkMode = useCallback(() => setIsDarkMode(prev => !prev), []);

  // Get role-based navigation from user role
  // Map display role to database role format
  const roleMapping: Record<string, string> = {
    'teacher': 'teacher',
    'principal': 'principal',
    'vice_principal': 'principal', // Vice principal uses same nav as principal
    'vice principal': 'principal',
    'student_affairs': 'student_affairs',
    'student affairs': 'student_affairs',
    'attendance_officer': 'attendance_officer',
    'attendance officer': 'attendance_officer',
    'yard_supervisor': 'teacher', // Yard supervisor uses teacher nav
    'yard supervisor': 'teacher',
  };
  
  const activeRole = user?.activeRole || user?.role;
  const userRole = activeRole ? roleMapping[activeRole.toLowerCase()] || 'teacher' : 'teacher';
  const navigationConfig = getNavigationByRole(userRole);

  // Event handlers for quick attendance action
  const handleTakeAttendance = useCallback(() => {
    // TODO: Navigate to attendance taking page for current lesson
  }, []);

  const handleSettings = useCallback(() => {
    // TODO: Navigate to settings page
  }, []);

  const handleLogout = useCallback(async () => {
    await logout();
  }, [logout]);

  return (
    <>
      {/* Screen reader announcement for sidebar state */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {isExpanded ? 'Sidebar expanded' : 'Sidebar collapsed'}
      </div>

      {/* Main Sidebar - Adaptive Design */}
      <aside 
        className={cn(
          // Base layout - hidden on mobile, visible on tablet+
          "hidden md:flex flex-col fixed inset-y-0 top-0 start-0 z-40 h-screen overflow-y-auto",
          // Smooth transitions with GPU acceleration
          "transition-all duration-300 ease-out will-change-transform",
          // Desktop: Traditional sidebar with border
          "lg:bg-white lg:border-e lg:border-zinc-200/60 lg:rounded-none",
          // Tablet: Floating sidebar with backdrop blur and shadow
          "md:bg-white/95 md:backdrop-blur-xl md:shadow-2xl md:shadow-black/10",
          "md:border-e md:border-zinc-200/40 md:rounded-e-2xl",
          // Width transitions
          isExpanded ? "w-[280px]" : "w-[72px]"
        )}
        aria-label="Main sidebar navigation"
        aria-expanded={isExpanded}
        suppressHydrationWarning
      >
        {/* Logo Section with Toggle Button */}
        <div className={cn(
          "flex items-center py-6 border-b border-zinc-100",
          isExpanded ? "justify-between px-6" : "flex-col gap-3 px-3"
        )}>
          {isExpanded ? (
            <>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center">
                  <DabtLogoIcon className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="font-bold text-xl text-zinc-900">Dabt</span>
              </div>
              
              {/* Collapse Button */}
              <button
                onClick={toggleSidebar}
                className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-all focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                aria-label={t.sidebar.collapseSidebar}
                title={t.sidebar.collapseSidebar}
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <div 
                className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center"
                aria-hidden="true"
              >
                <DabtLogoIcon className="w-5 h-5 text-purple-600" />
              </div>
              
              {/* Expand Button */}
              <button
                onClick={toggleSidebar}
                className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-all focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                aria-label={t.sidebar.expandSidebar}
                title={t.sidebar.expandSidebar}
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Search Bar (only when expanded) */}
        {isExpanded && (
          <div className="px-4 py-4">
            <div className="relative">
              <input
                type="text"
                placeholder={t.common.search}
                className="w-full px-4 py-2.5 text-sm bg-zinc-50 border border-zinc-200/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-300 transition-colors placeholder:text-zinc-400"
                aria-label={t.sidebar.searchNavigation}
              />
              <kbd 
                className="absolute end-3 top-1/2 -translate-y-1/2 px-2 py-0.5 text-xs text-zinc-400 bg-white border border-zinc-200 rounded shadow-sm"
                aria-label="Keyboard shortcut: forward slash"
              >
                /
              </kbd>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav 
          className={cn(
            "flex-1 overflow-y-auto scrollbar-hide",
            isExpanded ? "px-4 py-4" : "px-3 py-4"
          )}
          role="navigation"
          aria-label={t.sidebar.primaryNavigation}
        >
          {navigationConfig.sections.map((section) => {
            const isSectionExpanded = expandedSections.has(section.id);
            
            return (
              <div key={section.id} className="mb-6">
                {isExpanded && (
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="w-full flex items-center justify-between px-3 mb-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider hover:text-zinc-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 rounded"
                    aria-expanded={isSectionExpanded}
                    aria-label={`${isSectionExpanded ? 'Collapse' : 'Expand'} ${language === 'ar' ? section.titleAr : section.title} section`}
                  >
                    <span>{language === 'ar' ? section.titleAr : section.title}</span>
                    <ChevronDown 
                      className={cn(
                        "w-4 h-4 transition-transform duration-200",
                        isSectionExpanded ? "rotate-0" : "-rotate-90"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                )}
                
                {/* Collapsed state: show icon-only divider */}
                {!isExpanded && (
                  <div className="mx-auto w-6 h-px bg-zinc-200 mb-2" aria-hidden="true" />
                )}
                
                {/* Items - animate collapse/expand */}
                <div 
                  className={cn(
                    "overflow-hidden transition-all duration-200",
                    isSectionExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
                  )}
                >
                  <ul className="space-y-1">
                    {section.items.map((navItem) => {
                      const item = navItem as NavigationItem;
                      const isActive = pathname === item.href;
                      
                      return (
                        <li key={item.href}>
                          <SidebarNavItem
                            item={item}
                            isActive={isActive}
                            variant={isExpanded ? "full" : "icon"}
                          />
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            );
          })}
        </nav>

        {/* Quick Attendance Card (only when expanded) */}
        {isExpanded && (
          <div className="px-4 pb-4">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 via-purple-600 to-purple-700 p-5 text-white shadow-xl">
              {/* Decorative background */}
              <div className="absolute inset-0 opacity-10" aria-hidden="true">
                <div className="absolute top-0 end-0 w-24 h-24 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 start-0 w-20 h-20 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
              </div>

              <div className="relative">
                {/* Current Lesson Info */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                      <span className="text-xs font-bold uppercase tracking-wider opacity-90">{t.sidebar.currentLesson}</span>
                    </div>
                    <h4 className="text-base font-bold mb-0.5" dir="rtl" lang="ar">الصف الثامن أ</h4>
                    <p className="text-xs text-purple-100 font-medium">
                      08:00-09:00 • {t.sidebar.room} 201
                    </p>
                  </div>
                  
                  {/* Quick Status Badge */}
                  <div className="flex flex-col items-end gap-1">
                    <div className="px-2 py-1 bg-white/20 rounded-lg backdrop-blur-sm">
                      <p className="text-xs font-bold">5/30</p>
                    </div>
                    <p className="text-[10px] text-purple-100">{t.sidebar.notMarked}</p>
                  </div>
                </div>
                
                {/* Quick Action Button */}
                <button 
                  onClick={handleTakeAttendance}
                  className="w-full py-3 px-4 bg-white hover:bg-white/95 text-purple-600 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-lg group focus:outline-none focus:ring-2 focus:ring-white/50"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                  <span>{t.sidebar.takeAttendance}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Profile Menu */}
        {user && (
          <div>
            <SidebarProfileMenu
              user={user}
              isDarkMode={isDarkMode}
              onToggleDarkMode={toggleDarkMode}
              onSettings={handleSettings}
              onLogout={handleLogout}
              isExpanded={isExpanded}
            />
          </div>
        )}
      </aside>

    </>
  );
});
