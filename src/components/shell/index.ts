/**
 * Dashboard Shell - Public API
 * Export only what consumers need
 */

export { AppShell } from './app-shell';
export { UserMenu } from './user-menu';
export { useShell } from './context';
export { usePopoverPosition } from './use-popover-position';
export type {
  NavItem,
  NavSection,
  CurrentClass,
  UserProfile,
  ShellState,
  Locale,
} from './types';
