'use client';

import { motion } from 'framer-motion';
import { useLanguage } from '@/lib/i18n/use-language';
import { Shield, Zap, Lock } from 'lucide-react';

const features = [
  { 
    icon: Shield, 
    label_en: 'Privacy First', 
    label_ar: 'الخصوصية أولاً',
    desc_en: 'Student data stays secure',
    desc_ar: 'بيانات الطلاب آمنة'
  },
  { 
    icon: Zap, 
    label_en: 'Lightning Fast', 
    label_ar: 'سريع جداً',
    desc_en: 'Real-time sync',
    desc_ar: 'مزامنة فورية'
  },
  { 
    icon: Lock, 
    label_en: 'School Isolated', 
    label_ar: 'معزول للمدرسة',
    desc_en: 'Your data, your control',
    desc_ar: 'بياناتك تحت سيطرتك'
  },
];



export function TrustSection() {
  const { language } = useLanguage();

  return (
    <section className="py-16 lg:py-20 px-4 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center text-2xl lg:text-3xl font-bold text-gray-900 mb-10"
        >
          {language === 'ar' ? (
            <>
              نظام مصمم لـ{' '}
              <span style={{ color: '#7C3AED' }}>المدارس العمانية</span>
            </>
          ) : (
            <>
              Built For{' '}
              <span style={{ color: '#7C3AED' }}>Omani Schools</span>
            </>
          )}
        </motion.h2>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="flex flex-wrap items-center justify-center gap-4 lg:gap-6"
        >
          {features.map((feature) => (
            <div
              key={feature.label_en}
              className="flex items-center gap-3 px-6 py-4 rounded-2xl shadow-sm min-w-[200px]"
              style={{
                background: 'rgba(255,255,255,0.9)',
                border: '1px solid rgba(168,85,247,0.18)',
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #F5F0FF 0%, #EDE9FE 100%)',
                }}
              >
                <feature.icon className="w-5 h-5 text-purple-600" strokeWidth={2.5} />
              </div>
              <div>
                <div className="text-sm lg:text-base font-bold text-gray-800">
                  {language === 'ar' ? feature.label_ar : feature.label_en}
                </div>
                <div className="text-xs text-gray-500">
                  {language === 'ar' ? feature.desc_ar : feature.desc_en}
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
