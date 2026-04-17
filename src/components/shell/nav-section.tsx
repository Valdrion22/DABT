'use client';

import type { NavSection as NavSectionType } from './types';
import { NavItem } from './nav-item';
import { useShell } from './context';

interface NavSectionProps {
  section: NavSectionType;
  collapsed?: boolean;
}

export function NavSection({ section, collapsed = false }: NavSectionProps) {
  const { locale } = useShell();
  const label = locale === 'ar' ? section.labelAr : section.label;

  return (
    <div className="space-y-0.5">
      {!collapsed && (
        <div className="px-2.5 mb-1.5">
          <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
            {label}
          </span>
        </div>
      )}

      {collapsed && (
        <div className="mx-auto w-6 h-px bg-zinc-200 mb-1" />
      )}

      <div className="space-y-0.5">
        {section.items.map(item => (
          <NavItem key={item.id} item={item} collapsed={collapsed} />
        ))}
      </div>
    </div>
  );
}
