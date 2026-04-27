'use client';

import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';
import { DashboardIllustration } from '../icons/custom-icons';

export function HeroSection() {
  const { t, language } = useLanguage();
  const isRTL = language === 'ar';

  return (
    <section id="hero" className="relative pt-32 pb-24 px-6 lg:px-8 overflow-hidden bg-gradient-to-b from-white via-purple-50/30 to-white">
      {/* Premium background with soft gradients */}
      <div className="absolute inset-0 -z-10">
        <div className={`absolute top-20 ${isRTL ? 'right-10' : 'left-10'} w-[600px] h-[600px] bg-gradient-to-br from-purple-200/40 to-purple-100/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob`} />
        <div className={`absolute top-40 ${isRTL ? 'left-10' : 'right-10'} w-[600px] h-[600px] bg-gradient-to-br from-pink-200/30 to-pink-100/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000`} />
        <div className="absolute bottom-20 left-1/3 w-[600px] h-[600px] bg-gradient-to-br from-yellow-200/30 to-yellow-100/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000" />
      </div>
      
      {/* Abstract SVG shapes */}
      <motion.div
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className={`absolute top-40 ${isRTL ? 'right-20' : 'left-20'} w-20 h-20 opacity-10`}
      >
        <svg viewBox="0 0 100 100" fill="none">
          <rect width="100" height="100" rx="24" stroke="url(#grad1)" strokeWidth="4" />
          <defs>
            <linearGradient id="grad1">
              <stop offset="0%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>
      
      <div className="max-w-7xl mx-auto">
        <div className={`grid lg:grid-cols-2 gap-20 items-center ${isRTL ? 'lg:flex-row-reverse' : ''}`}>
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className={`space-y-10 ${isRTL ? 'order-2 lg:order-1' : 'order-2 lg:order-1'}`}
          >
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-gradient-to-r from-purple-100 via-pink-50 to-purple-100 border-2 border-purple-300/50 shadow-xl shadow-purple-500/10"
            >
              <Sparkles className="w-6 h-6 text-purple-600" />
              <span className="text-base font-bold text-purple-900">{t.hero.badge}</span>
            </motion.div>
            
            <h1 className="text-6xl lg:text-7xl xl:text-8xl font-bold leading-[1.05]">
              <span className="text-gray-900">{t.hero.title}</span>
              <br />
              <span className="relative inline-block mt-3">
                <span className="bg-gradient-to-r from-purple-600 via-purple-500 to-purple-400 bg-clip-text text-transparent">
                  {t.hero.titleHighlight}
                </span>
                <motion.svg
                  className={`absolute -bottom-4 ${isRTL ? 'right-0' : 'left-0'} w-full`}
                  viewBox="0 0 400 16"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.8, duration: 0.8 }}
                >
                  <motion.path
                    d="M8 10 Q 200 3, 392 10"
                    stroke="#FBBF24"
                    strokeWidth="10"
                    fill="none"
                    strokeLinecap="round"
                  />
                </motion.svg>
              </span>
            </h1>
            
            <p className="text-2xl lg:text-3xl text-gray-600 leading-relaxed max-w-2xl font-medium">
              {t.hero.subtitle}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-5 pt-6">
              <Link href="/auth/login">
                <Button className="bg-purple-600 hover:bg-purple-700 text-xl h-16 px-12 shadow-xl shadow-purple-500/30 rounded-full font-bold hover:scale-105 hover:shadow-purple-500/40 transition-all">
                  {t.hero.ctaPrimary}
                  {isRTL ? <ArrowLeft className="mr-3 w-6 h-6" /> : <ArrowRight className="ml-3 w-6 h-6" />}
                </Button>
              </Link>
              
              <Button variant="outline" className="text-xl h-16 px-12 border-2 border-purple-300 hover:bg-purple-50 hover:border-purple-400 rounded-full font-bold hover:scale-105 hover:shadow-lg transition-all">
                {t.hero.ctaSecondary}
              </Button>
            </div>
          </motion.div>
          
          {/* Premium mockup with custom illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className={`relative ${isRTL ? 'order-1 lg:order-2' : 'order-1 lg:order-2'}`}
          >
            {/* Main dashboard illustration */}
            <div className="relative">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10"
              >
                <DashboardIllustration className="w-full h-auto drop-shadow-2xl" />
              </motion.div>
              
              {/* Floating decorative elements */}
              <motion.div
                animate={{ rotate: [0, 15, 0], y: [0, -20, 0] }}
                transition={{ duration: 5, repeat: Infinity }}
                className={`absolute -top-12 ${isRTL ? '-right-12' : '-left-12'} w-32 h-32 rounded-[2rem] bg-gradient-to-br from-pink-400 to-pink-300 shadow-2xl flex items-center justify-center`}
              >
                <svg className="w-16 h-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </motion.div>
              
              <motion.div
                animate={{ rotate: [0, -15, 0], y: [0, 20, 0] }}
                transition={{ duration: 4.5, repeat: Infinity }}
                className={`absolute -bottom-12 ${isRTL ? '-left-12' : '-right-12'} w-36 h-36 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-300 shadow-2xl flex items-center justify-center`}
              >
                <svg className="w-18 h-18 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </motion.div>
              
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                className={`absolute top-1/2 ${isRTL ? '-left-8' : '-right-8'} w-20 h-20 rounded-[1.5rem] bg-gradient-to-br from-purple-400 to-purple-300 shadow-xl flex items-center justify-center`}
              >
                <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
