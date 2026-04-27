'use client';

import { motion } from 'framer-motion';
import { Eye, AlertTriangle, Shield } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';
import { ShieldCheckIllustration, AlertSystemIllustration } from '../icons/custom-icons';

export function SafetySection() {
  const { t, language } = useLanguage();
  const isRTL = language === 'ar';

  const safetyFeatures = [
    {
      icon: Eye,
      title: t.safety.admin.title,
      titleEn: t.safety.admin.titleEn,
      description: t.safety.admin.description,
      bgGradient: 'from-purple-100 via-purple-50 to-white',
      border: 'border-purple-300',
      iconBg: 'bg-purple-600',
      illustration: ShieldCheckIllustration,
    },
    {
      icon: AlertTriangle,
      title: t.safety.escalation.title,
      titleEn: t.safety.escalation.titleEn,
      description: t.safety.escalation.description,
      bgGradient: 'from-amber-100 via-amber-50 to-white',
      border: 'border-amber-300',
      iconBg: 'bg-amber-600',
      illustration: AlertSystemIllustration,
    },
  ];

  return (
    <section id="safety" className="py-32 px-6 lg:px-8 bg-gradient-to-b from-purple-50/50 via-white to-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-20">
        <div className={`absolute top-20 ${isRTL ? 'left-20' : 'right-20'} w-[500px] h-[500px] bg-gradient-to-br from-purple-300 to-purple-200 rounded-full blur-3xl`} />
        <div className={`absolute bottom-20 ${isRTL ? 'right-20' : 'left-20'} w-[500px] h-[500px] bg-gradient-to-br from-pink-300 to-pink-200 rounded-full blur-3xl`} />
      </div>
      
      <div className="max-w-7xl mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-24"
        >
          <motion.div 
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            className="inline-block mb-8"
          >
            <div className="w-24 h-24 rounded-[2rem] bg-green-600 flex items-center justify-center shadow-2xl shadow-green-500/40">
              <Shield className="w-12 h-12 text-white" />
            </div>
          </motion.div>
          <h2 className="text-5xl lg:text-7xl font-bold text-gray-900 mb-8 leading-tight">
            {t.safety.title}
            <br />
            <span className="text-purple-600">
              {t.safety.titleHighlight}
            </span>
          </h2>
          <p className="text-2xl lg:text-3xl text-gray-600 max-w-4xl mx-auto font-medium leading-relaxed">
            {t.safety.subtitle}
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-10 max-w-6xl mx-auto">
          {safetyFeatures.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className={`group relative p-12 rounded-[3rem] bg-gradient-to-br ${feature.bgGradient} border-2 ${feature.border} shadow-2xl hover:scale-105 hover:shadow-purple-500/20 transition-all duration-300`}
            >
              {/* Illustration */}
              <div className="mb-8">
                <feature.illustration className="w-48 h-48 mx-auto" />
              </div>
              
              {/* Icon badge */}
              <div className={`w-20 h-20 rounded-[1.5rem] ${feature.iconBg} flex items-center justify-center mb-6 shadow-xl group-hover:scale-110 group-hover:rotate-3 transition-transform`}>
                <feature.icon className="w-10 h-10 text-white" strokeWidth={2.5} />
              </div>
              
              <h3 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                {feature.title}
              </h3>
              
              <p className="text-sm text-gray-500 mb-6 font-bold uppercase tracking-wide">
                {feature.titleEn}
              </p>
              
              <p className="text-gray-700 leading-relaxed text-xl font-medium">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
