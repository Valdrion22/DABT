/**
 * Dashboard Shell Type Definitions
 * Strict TypeScript contracts for all shell components
 */

export interface NavItem {
  id: string;
  label: string;
  labelAr: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  badge?: number | string;
  disabled?: boolean;
  permissionGated?: boolean;
}

export interface NavSection {
  id: string;
  label: string;
  labelAr: string;
  items: NavItem[];
}

export interface CurrentClass {
  id: string;
  title: string;
  titleAr: string;
  startTime: string;
  endTime: string;
  room: string;
  attendanceCount: number;
  totalStudents: number;
}

export interface UserProfile {
  id: string;
  name: string;
  nameAr: string;
  role: string;
  roleAr: string;
  avatar?: string;
}

export interface ShellState {
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  overlayOpen: boolean;
  currentClass: CurrentClass | null;
}

export type Locale = 'en' | 'ar';

export interface ShellContextValue {
  state: ShellState;
  locale: Locale;
  toggleSidebar: () => void;
  toggleMobileMenu: () => void;
  setOverlayOpen: (open: boolean) => void;
  setCurrentClass: (classData: CurrentClass | null) => void;
  toggleLocale: () => void;
}
