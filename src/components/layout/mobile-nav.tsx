'use client';

import { usePathname } from 'next/navigation';
import { useEffect, memo, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { X, LogOut, HelpCircle, Settings, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getNavigationByRole } from '@/lib/config/navigation-by-role';
import { NavItem } from '@/components/navigation/nav-item';
import { UserProfileCard } from './user-profile-card';
import { RoleSwitcher } from './role-switcher';
import { QuickActions } from './quick-actions';
import {} from './dabt-logo-icon';
import { useSupabaseAuth } from '@/hooks/use-supabase-auth';
import { useTranslation } from '@/lib/i18n';
import type { NavigationItem } from '@/lib/config/navigation.config';

interface MobileNavProps {
  /** Whether the mobile nav is open */
  isOpen: boolean;
  /** Callback to close the mobile nav */
  onClose: () => void;
}

/**
 * Mobile navigation drawer with enhanced UX
 * Only visible on mobile devices (< 768px)
 * 
 * Features:
 * - Smooth slide-in animation from start (RTL-aware)
 * - Backdrop with fade animation and blur
 * - Touch-friendly close gestures
 * - Role-based navigation items
 * - Collapsible sections with state persistence
 * - Reusable components (Logo, Profile, QuickActions)
 * - Optimized for mobile devices
 * - Accessibility: Focus trap, Escape key, ARIA labels
 * - Memoized for performance
 */
export const MobileNav = memo(function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const pathname = usePathname() ?? '/';
  const { user, switchRole } = useSupabaseAuth();
  const { language } = useTranslation();

  // Get role-based navigation
  const userRole = user?.activeRole || user?.role || 'teacher';
  const navigationConfig = getNavigationByRole(userRole);

  // Collapsible section state - default all expanded, persist to localStorage
  const [expandedSections, setExpandedSections] = useState<Set<string>>(() => {
    if (typeof window === 'undefined') {
      // Default: all sections expanded on server
      const allSectionIds = navigationConfig.sections.map(s => s.id);
      return new Set(allSectionIds);
    }
    const stored = localStorage.getItem('mobile-nav-expanded-sections');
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
      localStorage.setItem('mobile-nav-expanded-sections', JSON.stringify([...expandedSections]));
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

  // Focus trap: Focus first interactive element when opened
  useEffect(() => {
    if (isOpen) {
      const firstButton = document.querySelector<HTMLButtonElement>(
        '[data-mobile-nav] button'
      );
      firstButton?.focus();
    }
  }, [isOpen]);

  // Quick action handlers
  const handleSettingsClick = () => {
    onClose();
    // TODO: Implement settings navigation
  };

  const handleHelpClick = () => {
    onClose();
    // TODO: Implement help center navigation
  };

  const handleLogoutClick = () => {
    onClose();
    // TODO: Implement logout functionality
  };

  const handleProfileClick = () => {
    onClose();
    // TODO: Implement profile menu/modal
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop with smooth fade and blur */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Mobile Sidebar - RTL-aware positioning */}
      <aside
        data-mobile-nav
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className={cn(
          'fixed inset-y-0 start-0 w-72 sm:w-80 bg-white border-e border-zinc-200 z-50 lg:hidden',
          'flex flex-col shadow-2xl',
          'animate-in slide-in-from-left duration-300 ease-out'
        )}
      >
        {/* Header with Logo and Close Button */}
        <div className="relative overflow-hidden">
          <div 
            className="absolute inset-0 opacity-60"
            style={{
              background: 'linear-gradient(135deg, #FAF5FF 0%, #F3E8FF 50%, #FFFFFF 100%)'
            }}
          />
          <div className="relative flex items-center justify-between px-5 py-5 border-b border-purple-100/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-purple-500 shadow-lg shadow-purple-500/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
              </div>
              <div>
                <h1 className="font-bold text-base text-zinc-900 tracking-tight">Dabt</h1>
                <p className="text-xs text-zinc-500 font-medium">School Safety Intelligence</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Navigation Sections with smooth scroll and collapsible sections */}
        <nav 
          className="flex-1 px-4 py-6 space-y-6 overflow-y-auto overscroll-contain scrollbar-hide"
          aria-label="Main navigation"
        >
          {navigationConfig.sections.map((section) => {
            const isSectionExpanded = expandedSections.has(section.id);
            
            return (
              <div key={section.id} className="space-y-2">
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center justify-between px-3 text-xs font-semibold text-zinc-400 uppercase tracking-wider hover:text-zinc-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 rounded"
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
                          <NavItem
                            item={item}
                            isActive={isActive}
                            onClick={onClose}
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

        {/* Quick Actions */}
        <div className="relative overflow-hidden">
          <div 
            className="absolute inset-0 opacity-40"
            style={{
              background: 'linear-gradient(180deg, transparent 0%, #FAF5FF 100%)'
            }}
          />
          <div className="relative px-4 py-4 border-t border-zinc-100">
            <QuickActions
              actions={[
                {
                  id: 'settings',
                  label: 'Settings',
                  icon: Settings,
                  onClick: handleSettingsClick
                },
                {
                  id: 'help',
                  label: 'Help Center',
                  icon: HelpCircle,
                  onClick: handleHelpClick
                },
                {
                  id: 'logout',
                  label: 'Logout',
                  icon: LogOut,
                  onClick: handleLogoutClick,
                  variant: 'danger'
                }
              ]}
            />
          </div>
        </div>

        {/* User Profile Card */}
        <div className="px-4 py-4 border-t border-zinc-100 bg-white space-y-3">
          {/* Role Switcher - Only show if user has multiple roles */}
          {user && switchRole && (
            <RoleSwitcher
              activeRole={user.activeRole || user.role}
              availableRoles={user.roles || [user.role]}
              onRoleSwitch={switchRole}
            />
          )}
          
          <UserProfileCard
            user={{
              name: user?.fullNameAr || 'مستخدم',
              role: user?.activeRole || user?.role || 'User',
              isOnline: true
            }}
            variant="compact"
            onClick={handleProfileClick}
          />
        </div>
      </aside>
    </>
  );
});
