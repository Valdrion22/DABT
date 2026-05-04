'use client';

import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '@/lib/i18n/use-language';

export function FinalCTASection() {
  const { language } = useLanguage();
  const [email, setEmail] = useState('');

  return (
    <section id="contact" className="py-12 lg:py-20 px-4 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-[2.5rem] lg:rounded-[3rem] overflow-hidden px-6 py-16 lg:px-12 lg:py-24 text-center"
          style={{
            background:
              'linear-gradient(180deg, #F5F0FF 0%, #E9DDFF 35%, #D8C4FF 100%)',
          }}
          suppressHydrationWarning
        >
          <div
            aria-hidden
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                'radial-gradient(rgba(168,85,247,0.10) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div
            aria-hidden
            className="absolute -top-32 -right-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-50"
            style={{ background: 'radial-gradient(circle, #C4B5FD 0%, transparent 70%)' }}
          />
          <div
            aria-hidden
            className="absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-50"
            style={{ background: 'radial-gradient(circle, #DDD6FE 0%, transparent 70%)' }}
          />

          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl lg:text-6xl font-bold text-gray-900 leading-tight mb-8">
              {language === 'ar' ? (
                <>
                  ابدأ تسجيل الحضور
                  <br />
                  في{' '}
                  <span style={{ color: '#7C3AED' }}>4 دقائق فقط</span>
                </>
              ) : (
                <>
                  Start Tracking Attendance
                  <br />
                  in Just{' '}
                  <span style={{ color: '#7C3AED' }}>4 Minutes</span>
                </>
              )}
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                window.location.href = `/login?email=${encodeURIComponent(email)}`;
              }}
              className="mx-auto flex items-center gap-1.5 p-1.5 rounded-full max-w-md shadow-lg"
              style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(168,85,247,0.2)' }}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={language === 'ar' ? 'بريدك الإلكتروني' : 'Your email address'}
                className="flex-1 bg-transparent px-5 py-3 text-sm lg:text-base text-gray-800 placeholder-gray-400 outline-none"
              />
              <button
                type="submit"
                className="flex items-center gap-2 px-4 lg:px-6 py-3 rounded-full text-sm lg:text-base font-semibold text-white whitespace-nowrap"
                style={{ background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)' }}
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                {language === 'ar' ? 'ابدأ الآن' : 'Get Started'}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
