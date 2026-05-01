'use client';

import { motion } from 'framer-motion';
import { useLanguage } from '@/lib/i18n/use-language';
import { Shield, Zap, Lock, X } from 'lucide-react';
import { useState } from 'react';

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

const testPartners = [
  {
    id: 'omantel',
    name: 'Omantel',
    name_ar: 'عمانتل',
    color: 'text-red-600',
    logo: 'Omantel',
    description_en: 'Leading telecommunications provider in Oman since 1970. Offering mobile, internet, and enterprise solutions.',
    description_ar: 'مزود الاتصالات الرائد في عمان منذ عام 1970. يقدم خدمات الهاتف المحمول والإنترنت والحلول المؤسسية.',
    website: 'https://www.omantel.om',
  },
  {
    id: 'ooredoo',
    name: 'ooredoo',
    name_ar: 'أوريدو',
    color: 'text-red-500',
    logo: 'ooredoo',
    description_en: 'International telecommunications company serving millions across the Middle East, North Africa, and Southeast Asia.',
    description_ar: 'شركة اتصالات دولية تخدم الملايين في الشرق الأوسط وشمال أفريقيا وجنوب شرق آسيا.',
    website: 'https://www.ooredoo.om',
  },
  {
    id: 'lulu',
    name: 'LuLu',
    name_ar: 'لولو',
    color: 'text-yellow-600',
    logo: 'LuLu',
    description_en: 'Leading retail chain in the Middle East with hypermarkets across the region. Committed to quality and value.',
    description_ar: 'سلسلة بيع بالتجزئة رائدة في الشرق الأوسط مع هايبرماركت في جميع أنحاء المنطقة. ملتزمون بالجودة والقيمة.',
    website: 'https://www.luluhypermarket.com',
  },
];

export function TrustSection() {
  const { language } = useLanguage();
  const [selectedPartner, setSelectedPartner] = useState<typeof testPartners[0] | null>(null);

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

        {/* Test Partners - Development Only */}
        {process.env.NODE_ENV === 'development' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 pt-8 border-t border-gray-200"
          >
            <p className="text-center text-sm text-gray-500 mb-6">
              {language === 'ar' ? 'شركاء التجربة' : 'Test Partners'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-12">
              {testPartners.map((partner) => (
                <button
                  key={partner.id}
                  onClick={() => setSelectedPartner(partner)}
                  className="grayscale hover:grayscale-0 transition-all opacity-60 hover:opacity-100 cursor-pointer"
                >
                  <div className={`text-2xl font-bold ${partner.color}`}>
                    {partner.logo}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Partner Modal */}
      {selectedPartner && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedPartner(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative"
          >
            <button
              onClick={() => setSelectedPartner(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="text-center mb-6">
              <div className={`text-4xl font-bold ${selectedPartner.color} mb-2`}>
                {selectedPartner.logo}
              </div>
              <h3 className="text-xl font-bold text-gray-900">
                {language === 'ar' ? selectedPartner.name_ar : selectedPartner.name}
              </h3>
            </div>

            <p className="text-gray-600 text-sm leading-relaxed mb-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
              {language === 'ar' ? selectedPartner.description_ar : selectedPartner.description_en}
            </p>

            <a
              href={selectedPartner.website}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-xl transition-colors"
            >
              {language === 'ar' ? 'زيارة الموقع' : 'Visit Website'}
            </a>
          </motion.div>
        </div>
      )}
    </section>
  );
}
