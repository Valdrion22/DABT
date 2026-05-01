'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Shield, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '@/lib/i18n/use-language';
import { LanguageToggle } from './language-toggle';

export function LandingNav() {
  const { t, language } = useLanguage();
  const isRTL = language === 'ar';
  const [open, setOpen] = useState(false);

  const scrollTo = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-4 lg:top-6 left-0 right-0 z-50 px-4 lg:px-8"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl shadow-lg backdrop-blur-xl"
          style={{ background: 'rgba(255,255,255,0.85)', border: '1px solid rgba(168,85,247,0.15)' }}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shadow-md"
            style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}
          >
            <Shield className="w-4 h-4 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-base font-bold text-gray-900">DABT</span>
        </Link>

        <div className="flex items-center gap-2 lg:gap-3">
          <div className="hidden lg:block">
            <LanguageToggle />
          </div>
          <Link href="/login" className="hidden lg:block">
            <button
              className="px-5 py-2.5 rounded-2xl text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl hover:scale-105"
              style={{ background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)' }}
            >
              {t.nav.login}
            </button>
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl shadow-lg backdrop-blur-xl text-sm font-semibold text-gray-900"
            style={{ background: 'rgba(255,255,255,0.85)', border: '1px solid rgba(168,85,247,0.15)' }}
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>{language === 'ar' ? 'القائمة' : 'Menu'}</span>
          </button>
        </div>
      </div>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto mt-3 p-4 rounded-2xl shadow-xl backdrop-blur-xl"
          style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(168,85,247,0.15)' }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-2">
            <button onClick={() => scrollTo('hero')} className="px-4 py-3 rounded-xl text-start font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition">
              {t.nav.home}
            </button>
            <button onClick={() => scrollTo('audience')} className="px-4 py-3 rounded-xl text-start font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition">
              {language === 'ar' ? 'لمن نخدم' : 'Who we serve'}
            </button>
            <button onClick={() => scrollTo('features')} className="px-4 py-3 rounded-xl text-start font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition">
              {t.nav.features}
            </button>
            <button onClick={() => scrollTo('safety')} className="px-4 py-3 rounded-xl text-start font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition">
              {t.nav.safety}
            </button>
          </div>
          <div className="lg:hidden mt-3 flex items-center justify-between gap-2">
            <LanguageToggle />
            <Link href="/login" className="flex-1">
              <button
                className="w-full px-5 py-3 rounded-2xl text-sm font-semibold text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)' }}
              >
                {t.nav.login}
              </button>
            </Link>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
}
