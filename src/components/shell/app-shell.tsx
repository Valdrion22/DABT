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
    <div className="min-h-screen bg-zinc-50" dir={isRTL ? 'rtl' : 'ltr'} lang={locale}>
      <div
        className="grid min-h-screen"
        style={{ gridTemplateColumns: isRTL ? '1fr auto' : 'auto 1fr', gridTemplateRows: 'auto 1fr' }}
      >
        <div style={{ gridColumn: '1 / -1' }}>
          <Topbar
            user={user}
            currentClass={currentClass}
            notificationCount={notificationCount}
            onSettingsOpen={onSettingsOpen}
          />
        </div>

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

        <main className="overflow-x-hidden" aria-hidden={state.overlayOpen}>
          {children}
        </main>
      </div>

      <TopbarMobile
        user={user}
        notificationCount={notificationCount}
      />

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
