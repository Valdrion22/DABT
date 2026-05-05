'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock } from 'lucide-react';
import type { NavItem as NavItemType } from './types';
import { useShell } from './context';

interface NavItemProps {
  item: NavItemType;
  collapsed?: boolean;
}

export function NavItem({ item, collapsed = false }: NavItemProps) {
  const pathname = usePathname();
  const { locale } = useShell();
  const isActive = pathname === item.href;
  const label = locale === 'ar' ? item.labelAr : item.label;

  const content = (
    <>
      <div className={`flex items-center justify-center w-9 h-9 rounded-lg transition-all duration-200 ${
        isActive 
          ? 'bg-purple-100 text-purple-600' 
          : item.disabled 
          ? 'text-zinc-300' 
          : 'text-zinc-600 group-hover:bg-zinc-100 group-hover:text-zinc-900'
      }`}>
        <item.icon className="w-[18px] h-[18px]" />
      </div>

      {!collapsed && (
        <span className={`flex-1 text-sm font-medium transition-colors duration-200 ${
          isActive ? 'text-zinc-900' : item.disabled ? 'text-zinc-400' : 'text-zinc-700 group-hover:text-zinc-900'
        }`}>
          {label}
        </span>
      )}

      {!collapsed && item.badge && (
        <div className="flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md bg-purple-100 text-purple-600">
          <span className="text-[11px] font-bold tabular-nums">
            {item.badge}
          </span>
        </div>
      )}

      {!collapsed && item.permissionGated && (
        <Lock className="w-3.5 h-3.5 text-zinc-300" strokeWidth={2} />
      )}

      {isActive && (
        <div className={`absolute ${locale === 'ar' ? 'end-0' : 'start-0'} top-1/2 -translate-y-1/2 w-1 h-7 bg-purple-600 rounded-full`} />
      )}
    </>
  );

  const baseClasses = `group relative flex items-center gap-2.5 h-11 px-2 rounded-xl transition-all duration-200 ${
    collapsed ? 'justify-center' : ''
  } ${isActive ? 'bg-purple-50/80' : ''} ${
    !item.disabled && !isActive ? 'hover:bg-zinc-50' : ''
  } ${item.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`;

  if (item.disabled) {
    const disabledReason = item.permissionGated
      ? (locale === 'ar' ? 'يتطلب صلاحيات إضافية' : 'Requires additional permissions')
      : (locale === 'ar' ? 'غير متاح حالياً' : 'Not available');

    return (
      <div
        className={baseClasses}
        aria-disabled="true"
        title={`${label} (${disabledReason})`}
      >
        {content}
      </div>
    );
  }

  return (
    <Link href={item.href} className={baseClasses} aria-label={label}>
      {content}
    </Link>
  );
}
