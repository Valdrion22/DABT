'use client';

import { motion } from 'framer-motion';
import { GraduationCap, Building2, ScanLine, BarChart3 } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';

export function FeaturesSection() {
  const { language } = useLanguage();

  return (
    <section id="features" className="py-20 lg:py-28 px-4 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-5"
            style={{ background: '#F5F0FF', border: '1px solid rgba(168,85,247,0.2)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
            <span className="text-xs font-semibold text-purple-900">
              {language === 'ar' ? 'رؤى ذكية' : 'Smart Insights'}
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-6xl font-bold text-gray-900 leading-tight">
            {language === 'ar' ? (
              <>
                رؤى لا تنتهي{' '}
                <span style={{ color: '#7C3AED' }}>تكشف</span>
                <br />كل ما يحدث في المدرسة
              </>
            ) : (
              <>
                Insights That are Endlessly
                <br />
                <span style={{ color: '#7C3AED' }}>Revealing</span> For Every Student
              </>
            )}
          </h2>
          <p className="mt-5 text-base lg:text-lg text-gray-500 max-w-2xl mx-auto">
            {language === 'ar'
              ? 'سجل حضور وسلوك كل طالب لحظة بلحظة. حوّل البيانات إلى قرارات يومية لرفع نسب الحضور والأمان.'
              : 'Track every student\'s attendance and behavior moment by moment. Turn raw data into daily decisions that lift attendance and safety.'}
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative max-w-2xl mx-auto"
        >
          <div
            aria-hidden
            className="absolute -top-10 -left-10 w-40 h-40 rounded-full blur-3xl opacity-50"
            style={{ background: '#DDD6FE' }}
          />
          <div
            aria-hidden
            className="absolute -bottom-10 -right-10 w-48 h-48 rounded-full blur-3xl opacity-50"
            style={{ background: '#C4B5FD' }}
          />

          <div
            className="relative rounded-3xl p-6 lg:p-8 shadow-2xl"
            style={{
              background: 'white',
              border: '1px solid rgba(168,85,247,0.18)',
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}
                >
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-base lg:text-lg font-bold text-gray-900">
                    {language === 'ar' ? 'تقرير الطالب' : 'Student Report'}
                  </div>
                  <div className="text-xs text-gray-400">
                    {language === 'ar' ? 'الفصل: 6أ · مارس 2026' : 'Class: 6A · Mar 2026'}
                  </div>
                </div>
              </div>
              <div className="text-end">
                <div className="text-2xl lg:text-3xl font-bold text-gray-900">98.5%</div>
                <div className="text-xs text-gray-400">
                  {language === 'ar' ? 'معدل الحضور' : 'Attendance Rate'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <div
                className="rounded-xl px-4 py-3"
                style={{ background: '#F9FAFB', border: '1px solid #F3F4F6' }}
              >
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                  <ScanLine className="w-3.5 h-3.5 text-purple-600" />
                  {language === 'ar' ? 'مرات المسح' : 'Scans'}
                </div>
                <div className="text-base font-semibold text-gray-900">187 / 190</div>
              </div>
              <div
                className="rounded-xl px-4 py-3"
                style={{ background: '#F9FAFB', border: '1px solid #F3F4F6' }}
              >
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                  <Building2 className="w-3.5 h-3.5 text-purple-600" />
                  {language === 'ar' ? 'الحصص' : 'Sessions'}
                </div>
                <div className="text-base font-semibold text-gray-900">42</div>
              </div>
            </div>

            <div
              className="rounded-2xl p-4 lg:p-5 flex items-center justify-between"
              style={{
                background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)',
              }}
            >
              <div className="flex items-center gap-3">
                <BarChart3 className="w-5 h-5 text-white" />
                <span className="text-sm font-semibold text-white">
                  {language === 'ar' ? 'عرض السجل الكامل' : 'View Full History'}
                </span>
              </div>
              <span className="text-white/70 text-sm">→</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
