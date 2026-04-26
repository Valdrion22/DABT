/**
 * Settings Page Layout
 * 
 * Standalone layout for settings page that doesn't use the dashboard shell
 * This prevents the ShellProvider requirement error
 */

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
