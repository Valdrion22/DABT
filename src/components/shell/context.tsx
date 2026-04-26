'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ShellContextValue, ShellState, CurrentClass, Locale } from './types';
import { useLanguageContext } from '@/contexts/language-context';

const ShellContext = createContext<ShellContextValue | null>(null);

interface ShellProviderProps {
  children: React.ReactNode;
  initialLocale?: Locale;
}

export function ShellProvider({ children, initialLocale = 'ar' }: ShellProviderProps) {
  // Sync with global language context
  const globalLanguage = useLanguageContext();
  
  const [state, setState] = useState<ShellState>({
    sidebarCollapsed: false,
    mobileMenuOpen: false,
    overlayOpen: false,
    currentClass: null,
  });

  // Use global language as the source of truth
  const locale = globalLanguage.language as Locale;

  const toggleSidebar = useCallback(() => {
    setState(prev => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed }));
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setState(prev => ({ ...prev, mobileMenuOpen: !prev.mobileMenuOpen }));
  }, []);

  const setOverlayOpen = useCallback((open: boolean) => {
    setState(prev => ({ ...prev, overlayOpen: open }));
    
    if (open) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
  }, []);

  const setCurrentClass = useCallback((classData: CurrentClass | null) => {
    setState(prev => ({ ...prev, currentClass: classData }));
  }, []);

  // Toggle locale by updating global language context
  const toggleLocale = useCallback(() => {
    const newLocale = locale === 'ar' ? 'en' : 'ar';
    globalLanguage.setLanguage(newLocale);
  }, [locale, globalLanguage]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && state.mobileMenuOpen) {
        toggleMobileMenu();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [state.mobileMenuOpen, toggleMobileMenu]);

  const value: ShellContextValue = {
    state,
    locale,
    toggleSidebar,
    toggleMobileMenu,
    setOverlayOpen,
    setCurrentClass,
    toggleLocale,
  };

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export function useShell() {
  const context = useContext(ShellContext);
  if (!context) {
    throw new Error('useShell must be used within ShellProvider');
  }
  return context;
}
