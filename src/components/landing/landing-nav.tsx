'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { LanguageToggle } from './language-toggle';
import { useLanguage } from '@/lib/i18n/use-language';
import { Shield } from 'lucide-react';

export function LandingNav() {
  const { t, language } = useLanguage();
  const isRTL = language === 'ar';

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-purple-100/50 shadow-lg shadow-purple-500/5"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''} justify-between h-20`}>
          {/* Logo */}
          <button 
            onClick={() => scrollToSection('hero')}
            className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''} group`}
          >
            <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-purple-600 via-purple-500 to-purple-400 flex items-center justify-center shadow-xl shadow-purple-500/40 group-hover:scale-110 transition-transform">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <span className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-purple-500 to-purple-400 bg-clip-text text-transparent">DABT</span>
          </button>
          
          {/* Center Navigation Links */}
          <div className={`hidden md:flex items-center gap-8 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button 
              onClick={() => scrollToSection('hero')}
              className="text-gray-700 hover:text-purple-600 font-bold text-base transition-colors relative group"
            >
              {t.nav.home}
              <span className="absolute -bottom-1 left-0 w-0 h-1 bg-gradient-to-r from-purple-600 to-purple-400 rounded-full group-hover:w-full transition-all duration-300" />
            </button>
            <button 
              onClick={() => scrollToSection('features')}
              className="text-gray-700 hover:text-purple-600 font-bold text-base transition-colors relative group"
            >
              {t.nav.features}
              <span className="absolute -bottom-1 left-0 w-0 h-1 bg-gradient-to-r from-purple-600 to-purple-400 rounded-full group-hover:w-full transition-all duration-300" />
            </button>
            <button 
              onClick={() => scrollToSection('safety')}
              className="text-gray-700 hover:text-purple-600 font-bold text-base transition-colors relative group"
            >
              {t.nav.safety}
              <span className="absolute -bottom-1 left-0 w-0 h-1 bg-gradient-to-r from-purple-600 to-purple-400 rounded-full group-hover:w-full transition-all duration-300" />
            </button>
            <button 
              onClick={() => scrollToSection('contact')}
              className="text-gray-700 hover:text-purple-600 font-bold text-base transition-colors relative group"
            >
              {t.nav.contact}
              <span className="absolute -bottom-1 left-0 w-0 h-1 bg-gradient-to-r from-purple-600 to-purple-400 rounded-full group-hover:w-full transition-all duration-300" />
            </button>
          </div>
          
          {/* Right side - Language + Login */}
          <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <LanguageToggle />
            <Link href="/auth/login">
              <Button className="bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-500/25 rounded-full px-10 h-12 font-bold text-base hover:scale-105 transition-all">
                {t.nav.login}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
