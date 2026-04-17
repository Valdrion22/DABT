/**
 * Quick Links Grid Component
 * Navigation shortcuts to common dashboard features
 * 
 * Improvements:
 * - Extracted from monolithic component
 * - Uses centralized theme constants
 * - Proper TypeScript interfaces
 * - Keyboard navigation support
 * - Accessibility improvements
 */

'use client';

import type { LucideIcon } from 'lucide-react';
import { QUICK_LINK_COLORS } from '@/lib/constants/dashboard-theme';

export interface QuickLink {
  title: string;
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
}

interface QuickLinksGridProps {
  /** Array of quick link items */
  links: QuickLink[];
  /** Callback when a link is clicked */
  onLinkClick?: (link: QuickLink) => void;
}

export function QuickLinksGrid({ links, onLinkClick }: QuickLinksGridProps) {
  const handleClick = (link: QuickLink) => {
    if (link.onClick) {
      link.onClick();
    } else if (onLinkClick) {
      onLinkClick(link);
    }
  };

  return (
    <section className="grid grid-cols-3 md:grid-cols-6 gap-4" aria-label="Quick links">
      {links.map((link) => {
        const colors = QUICK_LINK_COLORS[link.title as keyof typeof QUICK_LINK_COLORS];
        const Icon = link.icon;

        return (
          <button
            key={link.title}
            type="button"
            onClick={() => handleClick(link)}
            className="group flex flex-col items-start gap-4 rounded-2xl p-5 bg-white border border-slate-100 transition-all duration-150 hover:border-slate-200 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2"
            aria-label={`Navigate to ${link.title}`}
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
              style={{ background: colors?.bg || '#F1F5F9' }}
              aria-hidden="true"
            >
              <Icon
                className="w-5 h-5"
                style={{ color: colors?.color || '#64748B' }}
                strokeWidth={2}
              />
            </div>
            <span
              className="text-sm font-semibold leading-tight"
              style={{ color: '#334155' }}
            >
              {link.title}
            </span>
          </button>
        );
      })}
    </section>
  );
}
