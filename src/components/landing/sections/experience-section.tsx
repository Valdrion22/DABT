'use client';

import { motion } from 'framer-motion';
import {
  ScanLine,
  TrendingUp,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Wifi,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';

export function ExperienceSection() {
  const { language } = useLanguage();

  const pills = [
    { icon: ScanLine, label: language === 'ar' ? 'مسح ذكي' : 'Smart Scan' },
    { icon: TrendingUp, label: language === 'ar' ? 'رفع الحضور' : 'Boost Attendance' },
    { icon: Clock, label: language === 'ar' ? 'فوري' : 'Real-time' },
    { icon: ShieldCheck, label: language === 'ar' ? 'آمن أولًا' : 'Safety First' },
  ];

  return (
    <section className="py-20 lg:py-28 px-4 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left: copy + pills */}
          <div className="text-center lg:text-start">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-5"
            style={{ background: '#F5F0FF', border: '1px solid rgba(168,85,247,0.2)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
            <span className="text-xs font-semibold text-purple-900">
              {language === 'ar' ? 'سرعة الإعداد' : 'Setup Speed'}
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-5">
            {language === 'ar' ? (
              <>
                سجّل كل الحضور خلال{' '}
                <span style={{ color: '#7C3AED' }}>دقائق</span>
              </>
            ) : (
              <>
                Track All Attendance Within{' '}
                <span style={{ color: '#7C3AED' }}>Minutes</span>
              </>
            )}
          </h2>
          <p className="text-base lg:text-lg text-gray-500 mb-8 max-w-xl mx-auto lg:mx-0">
            {language === 'ar'
              ? 'ادمج DABT في مدرستك بسهولة عبر تطبيق المعلم والماسح. اسمح لمعلميك أن يسجلوا الحضور كيفما يشاؤون.'
              : 'Integrate DABT into your school easily through our teacher app and scanner. Let your staff record attendance however they prefer.'}
          </p>

          <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
            {pills.map((p) => (
              <div
                key={p.label}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(168,85,247,0.18)' }}
              >
                <p.icon className="w-4 h-4 text-purple-600" strokeWidth={2.5} />
                <span className="text-sm font-semibold text-gray-800">{p.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: scanner-style card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative flex justify-center"
        >
          <div
            aria-hidden
            className="absolute -inset-6 rounded-[2.5rem] opacity-50 blur-3xl"
            style={{ background: 'radial-gradient(circle, #C4B5FD 0%, transparent 70%)' }}
          />
          <div
            className="relative rounded-3xl p-6 lg:p-8 shadow-2xl w-full max-w-md"
            style={{ background: 'white', border: '1px solid rgba(168,85,247,0.18)' }}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="text-xs text-gray-400">
                  {language === 'ar' ? 'جلسة الحضور' : 'Attendance Session'}
                </div>
                <div className="text-base font-bold text-gray-900">
                  {language === 'ar' ? 'الفصل 6أ — الرياضيات' : 'Class 6A — Math'}
                </div>
              </div>
              <span className="text-[10px] px-2 py-1 rounded-full bg-green-50 text-green-700 font-semibold">
                {language === 'ar' ? 'نشط' : 'live'}
              </span>
            </div>

            <div className="text-3xl lg:text-4xl font-bold text-gray-900 mb-1">187</div>
            <div className="text-xs text-gray-400 mb-5">
              {language === 'ar' ? 'تم المسح من 190' : 'Scanned of 190'}
            </div>

            <div
              className="rounded-2xl p-4 mb-4"
              style={{
                background: 'linear-gradient(135deg, #F5F0FF 0%, #EDE9FE 100%)',
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)',
                  }}
                >
                  <ScanLine className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-xs text-purple-900/60">
                    {language === 'ar' ? 'آخر طالب' : 'Last Student'}
                  </div>
                  <div className="text-sm font-bold text-gray-900">
                    Sara Al-Ahmad · 6A
                  </div>
                </div>
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
            </div>

            <div
              className="rounded-2xl p-4 flex items-center justify-between"
              style={{
                background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)',
              }}
            >
              <div className="flex items-center gap-2">
                <Wifi className="w-4 h-4 text-green-400" />
                <span className="text-sm font-semibold text-white">
                  {language === 'ar' ? 'متزامن' : 'Synced'}
                </span>
              </div>
              <span className="text-xs text-white/60">
                {language === 'ar' ? 'منذ 2 ثانية' : '2s ago'}
              </span>
            </div>
          </div>
        </motion.div>
        </div>
      </div>
    </section>
  );
}
