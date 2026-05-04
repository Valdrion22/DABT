'use client';

import { motion } from 'framer-motion';
import { Play, Shield, Users, ScanLine, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '@/lib/i18n/use-language';

export function HeroSection() {
  const { language } = useLanguage();
  const [email, setEmail] = useState('');

  return (
    <section
      id="hero"
      className="relative pt-32 pb-12 lg:pt-40 lg:pb-16 px-4 lg:px-8 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        <div
          className="relative rounded-[2.5rem] lg:rounded-[3rem] overflow-hidden px-6 py-16 lg:px-12 lg:py-24"
          style={{
            background:
              'linear-gradient(180deg, #F5F0FF 0%, #E9DDFF 35%, #D8C4FF 100%)',
          }}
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
            className="absolute -top-40 -right-32 w-[520px] h-[520px] rounded-full blur-3xl opacity-50"
            style={{ background: 'radial-gradient(circle, #C4B5FD 0%, transparent 70%)' }}
          />
          <div
            aria-hidden
            className="absolute -bottom-32 -left-32 w-[420px] h-[420px] rounded-full blur-3xl opacity-50"
            style={{ background: 'radial-gradient(circle, #DDD6FE 0%, transparent 70%)' }}
          />

          <div className="relative z-10 text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 backdrop-blur-md"
              style={{ background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(168,85,247,0.2)' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
              <span className="text-xs lg:text-sm font-semibold text-purple-900">
                {language === 'ar' ? 'حضور أذكى للمدارس' : 'Smarter School Attendance'}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl md:text-5xl lg:text-7xl font-bold mb-6 leading-[1.05] text-gray-900"
            >
              {language === 'ar' ? (
                <>
                  اجعل حضور مدرستك أسرع<br />وأكثر أمانًا، مع{' '}
                  <span className="inline-flex items-center gap-3 align-middle">
                    <span
                      className="inline-flex w-12 h-12 lg:w-16 lg:h-16 rounded-2xl items-center justify-center shadow-lg"
                      style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}
                    >
                      <Shield className="w-6 h-6 lg:w-8 lg:h-8 text-white" strokeWidth={2.5} />
                    </span>
                    DABT
                  </span>
                </>
              ) : (
                <>
                  Make Your School Attendance<br />Fast and Secure, with{' '}
                  <span className="inline-flex items-center gap-3 align-middle">
                    <span
                      className="inline-flex w-12 h-12 lg:w-16 lg:h-16 rounded-2xl items-center justify-center shadow-lg"
                      style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}
                    >
                      <Shield className="w-6 h-6 lg:w-8 lg:h-8 text-white" strokeWidth={2.5} />
                    </span>
                    DABT
                  </span>
                </>
              )}
            </motion.h1>

            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              onSubmit={(e) => {
                e.preventDefault();
                window.location.href = `/login?email=${encodeURIComponent(email)}`;
              }}
              className="mx-auto mt-6 flex items-center gap-1.5 p-1.5 rounded-full max-w-md shadow-lg"
              style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(168,85,247,0.2)' }}
              suppressHydrationWarning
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
            </motion.form>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-3 text-xs text-purple-900/60"
            >
              {language === 'ar' ? 'بدون بطاقة. إعداد في 4 دقائق.' : 'No credit card. Setup in 4 minutes.'}
            </motion.div>
          </div>

          {/* Floating cards row — mimics Gabrun bottom-row showcase */}
          <div className="relative z-10 mt-14 lg:mt-20 grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="md:translate-y-6 rounded-2xl p-5 shadow-xl backdrop-blur-xl"
              style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(168,85,247,0.15)' }}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}
                >
                  <Users className="w-5 h-5 text-white" />
                </div>
                <span className="text-[10px] px-2 py-1 rounded-full bg-green-50 text-green-700 font-semibold">
                  {language === 'ar' ? 'نشط' : 'live'}
                </span>
              </div>
              <div className="text-2xl font-bold text-gray-900">+10K</div>
              <div className="text-xs text-gray-500 mt-1">
                {language === 'ar' ? 'الطلاب المسجلون' : 'Students Enrolled'}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {language === 'ar' ? 'خطة المدرسة' : 'Your School Plan'}
                </span>
                <span className="text-sm font-bold text-purple-700">Pro</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="rounded-2xl p-5 shadow-xl backdrop-blur-xl"
              style={{ background: 'rgba(255,255,255,0.98)', border: '1px solid rgba(168,85,247,0.15)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-gray-500">
                  {language === 'ar' ? 'مسح الحضور' : 'Attendance Scan'}
                </span>
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}
                >
                  <ScanLine className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900">95.2%</div>
              <div className="text-xs text-gray-400 mt-1">
                {language === 'ar' ? 'حضور اليوم' : "Today's Presence"}
              </div>
              <div
                className="mt-4 rounded-xl p-3"
                style={{ background: 'linear-gradient(135deg, #F5F0FF 0%, #EDE9FE 100%)' }}
              >
                <div className="flex items-center gap-2 text-xs text-purple-900">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-700" />
                  <span className="font-medium">
                    {language === 'ar' ? 'مزامنة في الوقت الفعلي' : 'Synced in real-time'}
                  </span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="md:translate-y-6 rounded-2xl p-5 shadow-xl backdrop-blur-xl"
              style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(168,85,247,0.15)' }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold"
                  style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}
                >
                  S
                </div>
                <div>
                  <div className="text-xs text-gray-400">
                    {language === 'ar' ? 'الطالب' : 'Student'}
                  </div>
                  <div className="text-sm font-semibold text-gray-900">Sara Al-Ahmad</div>
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900">98.5%</div>
              <div className="text-xs text-gray-400 mt-1">
                {language === 'ar' ? 'معدل الحضور' : 'Attendance Rate'}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-gray-400">{language === 'ar' ? 'حاضر' : 'Present'}</div>
                  <div className="font-bold text-gray-900 mt-0.5">187</div>
                </div>
                <div>
                  <div className="text-gray-400">{language === 'ar' ? 'غائب' : 'Absent'}</div>
                  <div className="font-bold text-red-500 mt-0.5">3</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
