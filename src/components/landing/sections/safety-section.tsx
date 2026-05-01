'use client';

import { motion } from 'framer-motion';
import { Lock, ShieldCheck, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';

export function SafetySection() {
  const { language } = useLanguage();
  const isRTL = language === 'ar';

  return (
    <section id="safety" className="py-20 lg:py-28 px-4 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-5"
            style={{ background: '#F5F0FF', border: '1px solid rgba(168,85,247,0.2)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
            <span className="text-xs font-semibold text-purple-900">
              {language === 'ar' ? 'سلامة الطلاب' : 'Student Safety'}
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-6xl font-bold text-gray-900 leading-tight">
            {language === 'ar' ? (
              <>
                حافظ على أمان طلابك{' '}
                <span style={{ color: '#7C3AED' }}>دائمًا</span>
              </>
            ) : (
              <>
                Keep Your Students Safe{' '}
                <span style={{ color: '#7C3AED' }}>Always</span>
              </>
            )}
          </h2>
          <p className="mt-5 text-base lg:text-lg text-gray-500 max-w-2xl mx-auto">
            {language === 'ar'
              ? 'يحمي DABT بياناتك بنظام أمان عالمي يكتشف المخاطر ويمنع الوصول غير المصرح. صلاحيات دقيقة ومسارات تدقيق كاملة.'
              : 'DABT protects your data with a world-class security system that detects risks and blocks unauthorized access. Granular permissions and full audit trails.'}
          </p>
        </div>

        <div className="relative max-w-5xl mx-auto h-[420px] lg:h-[480px]">
          <Bubble
            label={language === 'ar' ? 'مدير' : 'Principal'}
            stat="100%"
            initial="P"
            className="absolute top-2 left-4 lg:left-12"
          />
          <Bubble
            label={language === 'ar' ? 'معلم' : 'Teacher'}
            stat="98%"
            initial="T"
            className="absolute top-12 right-4 lg:right-16"
          />
          <Bubble
            label={language === 'ar' ? 'حارس' : 'Guard'}
            stat="A+"
            initial="G"
            className="absolute bottom-24 left-2 lg:left-8"
          />
          <Bubble
            label={language === 'ar' ? 'ولي أمر' : 'Parent'}
            stat="✓"
            initial="P"
            className="absolute bottom-10 right-2 lg:right-12"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[300px] lg:w-[380px] z-10"
          >
            <div
              className="rounded-3xl p-6 shadow-2xl"
              style={{ background: 'white', border: '1px solid rgba(168,85,247,0.18)' }}
            >
              <div className="flex items-center gap-3 mb-5">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white"
                  style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}
                >
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-gray-400">
                    {language === 'ar' ? 'حالة المدرسة' : 'Campus Status'}
                  </div>
                  <div className="text-sm font-semibold text-gray-900">
                    {language === 'ar' ? 'محمي' : 'Secured'}
                  </div>
                </div>
              </div>
              <div className="text-3xl lg:text-4xl font-bold text-gray-900 mb-1">
                1,247 / 1,250
              </div>
              <div className="text-xs text-gray-400 mb-5">
                {language === 'ar' ? 'حضور الطلاب الآن' : 'Students On Campus Now'}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl p-3" style={{ background: '#F0FDF4' }}>
                  <div className="flex items-center gap-1.5 text-xs text-green-700 mb-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {language === 'ar' ? 'حاضر' : 'Present'}
                  </div>
                  <div className="text-base font-bold text-green-800">1,247</div>
                </div>
                <div className="rounded-xl p-3" style={{ background: '#FEF2F2' }}>
                  <div className="flex items-center gap-1.5 text-xs text-red-700 mb-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {language === 'ar' ? 'غائب' : 'Absent'}
                  </div>
                  <div className="text-base font-bold text-red-700">3</div>
                </div>
              </div>
            </div>
          </motion.div>

          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 800 480"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M 100 80 Q 300 200 400 240"
              stroke="rgba(168,85,247,0.18)"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
            <path
              d="M 700 110 Q 500 220 400 240"
              stroke="rgba(168,85,247,0.18)"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
            <path
              d="M 80 380 Q 240 320 400 260"
              stroke="rgba(168,85,247,0.18)"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
            <path
              d="M 720 420 Q 580 320 400 260"
              stroke="rgba(168,85,247,0.18)"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}

function Bubble({
  label,
  stat,
  initial,
  className,
}: {
  label: string;
  stat: string;
  initial: string;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`flex items-center gap-2 px-2.5 py-2 rounded-full shadow-lg ${className ?? ''}`}
      style={{ background: 'white', border: '1px solid rgba(168,85,247,0.2)' }}
    >
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm"
        style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}
      >
        {initial}
      </div>
      <div className="pe-3">
        <div className="text-[10px] text-gray-500 leading-none">{label}</div>
        <div className="text-sm font-bold text-gray-900 leading-tight">{stat}</div>
      </div>
    </motion.div>
  );
}
