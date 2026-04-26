'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavItem } from './types';
import { useTranslation } from '@/lib/i18n-stub';

interface BottomNavProps {
  items: NavItem[];
  elevatedItem?: NavItem;
  onElevatedClick?: () => void;
}

export function BottomNav({ items, elevatedItem, onElevatedClick }: BottomNavProps) {
  const pathname = usePathname();
  const { language } = useTranslation();
  const locale = language;

  const beforeItems = items.slice(0, 2);
  const afterItems = items.slice(2, 4);

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-zinc-200/60 pb-safe shadow-[0_-8px_24px_-8px_rgba(124,58,237,0.08)]"
      style={{ height: 'calc(64px + env(safe-area-inset-bottom))', zIndex: 40 }}
      aria-label={locale === 'ar' ? 'التنقل الرئيسي' : 'Primary mobile navigation'}
    >
      <div className="h-16 flex items-center justify-around px-2">
        {beforeItems.map(item => (
          <BottomNavItem key={item.id} item={item} pathname={pathname} locale={locale} />
        ))}

        {elevatedItem && (
          <button
            onClick={onElevatedClick}
            className="relative -mt-6 w-14 h-14 flex items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-purple-500 text-white shadow-xl shadow-purple-500/40 transition-transform duration-150 active:scale-95"
            aria-label={locale === 'ar' ? elevatedItem.labelAr : elevatedItem.label}
          >
            <elevatedItem.icon className="w-6 h-6" />
          </button>
        )}

        {afterItems.map(item => (
          <BottomNavItem key={item.id} item={item} pathname={pathname} locale={locale} />
        ))}
      </div>
    </nav>
  );
}

interface BottomNavItemProps {
  item: NavItem;
  pathname: string;
  locale: 'en' | 'ar';
}

function BottomNavItem({ item, pathname, locale }: BottomNavItemProps) {
  const isActive = pathname === item.href;
  const label = locale === 'ar' ? item.labelAr : item.label;

  return (
    <Link
      href={item.href}
      className="flex flex-col items-center justify-center gap-1 min-w-[48px] min-h-[48px] px-2 transition-colors duration-150 rounded-lg"
      aria-label={label}
      aria-current={isActive ? 'page' : undefined}
    >
      {isActive && <div className="w-1 h-1 bg-purple-600 rounded-full" />}
      <item.icon className={`w-[22px] h-[22px] ${isActive ? 'text-purple-600' : 'text-zinc-500'}`} />
      <span className={`text-[11px] font-medium ${isActive ? 'text-purple-600' : 'text-zinc-500'}`}>
        {label}
      </span>
    </Link>
  );
}
