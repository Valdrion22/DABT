'use client';

import type { NavSection, UserProfile, CurrentClass } from './types';
import { ShellProvider, useShell } from './context';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { TopbarMobile } from './topbar-mobile';
import { BottomNav } from './bottom-nav';
import { MobileDrawer } from './mobile-drawer';
import { Scrim } from './scrim';

interface AppShellProps {
  children: React.ReactNode;
  sections: NavSection[];
  bottomNavItems: any[];
  elevatedNavItem?: any;
  user: UserProfile;
  currentClass: CurrentClass | null;
  notificationCount?: number;
  onTakeAttendance?: () => void;
  onSettingsOpen?: () => void;
  onProfileOpen?: () => void;
  onLogout?: () => void;
  onHelpOpen?: () => void;
  onElevatedClick?: () => void;
  logo?: React.ReactNode;
}

function AppShellContent({
  children,
  sections,
  bottomNavItems,
  elevatedNavItem,
  user,
  currentClass,
  notificationCount,
  onTakeAttendance,
  onSettingsOpen,
  onProfileOpen,
  onLogout,
  onHelpOpen,
  onElevatedClick,
  logo,
}: AppShellProps) {
  const { state, locale } = useShell();
  const isRTL = locale === 'ar';

  return (
    <div className="min-h-[100dvh] w-full max-w-full bg-zinc-50 overflow-x-hidden" dir={isRTL ? 'rtl' : 'ltr'} lang={locale}>
      {/* Mobile topbar - rendered before grid so it appears at top of page */}
      <TopbarMobile
        user={user}
        notificationCount={notificationCount}
      />

      {/* Fixed Sidebar */}
      <Sidebar
        sections={sections}
        user={user}
        currentClass={currentClass}
        onTakeAttendance={onTakeAttendance}
        onSettingsOpen={onSettingsOpen}
        onProfileOpen={onProfileOpen}
        onLogout={onLogout}
        onHelpOpen={onHelpOpen}
        logo={logo}
      />

      {/* Main content wrapper with margin for sidebar */}
      <div className={`min-h-[100dvh] transition-all duration-300 ${
        state.sidebarCollapsed ? 'lg:ms-[64px]' : 'lg:ms-[240px]'
      }`}>
        {/* Desktop Topbar */}
        <Topbar
          user={user}
          currentClass={currentClass}
          notificationCount={notificationCount}
          onSettingsOpen={onSettingsOpen}
        />

        {/* Main content area - pt-14/pb-24 on mobile for fixed topbar and bottom nav */}
        <main 
          className="w-full max-w-full overflow-x-hidden overflow-y-auto pt-14 pb-24 lg:pt-0 lg:pb-0"
          aria-hidden={state.overlayOpen}
        >
          {children}
        </main>
      </div>

      <BottomNav items={bottomNavItems} elevatedItem={elevatedNavItem} onElevatedClick={onElevatedClick} />

      <MobileDrawer sections={sections} user={user} />

      <Scrim open={state.overlayOpen} onClose={() => {}} />
    </div>
  );
}

export function AppShell(props: AppShellProps) {
  return (
    <ShellProvider initialLocale={props.user.name.includes('محمد') ? 'ar' : 'en'}>
      <AppShellContent {...props} />
    </ShellProvider>
  );
}
