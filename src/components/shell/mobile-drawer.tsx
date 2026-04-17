'use client';

/**
 * Mobile Drawer
 * Full-height slide-in menu for secondary navigation
 * Slides from trailing edge (right in LTR, left in RTL)
 */

import React from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { NavSection as NavSectionType, UserProfile } from './types';
import { NavSection } from './nav-section';
import { useShell } from './context';

interface MobileDrawerProps {
  sections: NavSectionType[];
  user: UserProfile;
}

export function MobileDrawer({ sections, user }: MobileDrawerProps) {
  const { state, locale, toggleMobileMenu } = useShell();
  const { mobileMenuOpen } = state;
  const isRTL = locale === 'ar';

  return (
    <AnimatePresence>
      {mobileMenuOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={toggleMobileMenu}
            className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm"
            style={{ zIndex: 'var(--z-dropdown)' }}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: isRTL ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRTL ? '-100%' : '100%' }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`
              lg:hidden fixed top-0 ${isRTL ? 'start-0' : 'end-0'} bottom-0
              w-[280px] bg-[var(--bg-surface)] flex flex-col
            `}
            style={{ zIndex: 'var(--z-dropdown)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between h-14 px-4 border-b border-[var(--border-hairline)]">
              <span className="text-[var(--text-lg)] font-[var(--font-semibold)] text-[var(--text-primary)]">
                Dabt
              </span>
              <button
                onClick={toggleMobileMenu}
                className="
                  w-9 h-9 flex items-center justify-center rounded-full
                  text-[var(--text-secondary)] hover:text-[var(--text-primary)]
                  hover:bg-[var(--bg-muted)] transition-all duration-[var(--duration-micro)]
                "
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto py-4 px-2 space-y-6">
              {sections.map(section => (
                <NavSection key={section.id} section={section} />
              ))}
            </div>

            {/* User Row */}
            <div className="border-t border-[var(--border-hairline)] p-4">
              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-full bg-[var(--brand-gradient)] flex items-center justify-center text-white font-[var(--font-semibold)] text-sm">
                  {user.name.charAt(0)}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="text-[var(--text-sm)] font-[var(--font-semibold)] text-[var(--text-primary)] truncate">
                    {locale === 'ar' ? user.nameAr : user.name}
                  </p>
                  <p className="text-[var(--text-xs)] text-[var(--text-secondary)] truncate">
                    {locale === 'ar' ? user.roleAr : user.role}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
