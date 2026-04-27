'use client';

import { motion } from 'framer-motion';
import { BookOpen, Smartphone, Brain, MapPin, Bell, Zap } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';

export function ExperienceSection() {
  const { t, language } = useLanguage();
  const isRTL = language === 'ar';

  const steps = [
    { 
      number: '01', 
      title: t.experience.step1.title, 
      titleEn: t.experience.step1.titleEn, 
      icon: BookOpen, 
      color: 'bg-purple-600',
      bg: 'bg-purple-100',
      border: 'border-purple-300'
    },
    { 
      number: '02', 
      title: t.experience.step2.title, 
      titleEn: t.experience.step2.titleEn, 
      icon: Smartphone, 
      color: 'bg-blue-600',
      bg: 'bg-blue-100',
      border: 'border-blue-300'
    },
    { 
      number: '03', 
      title: t.experience.step3.title, 
      titleEn: t.experience.step3.titleEn, 
      icon: Brain, 
      color: 'bg-green-600',
      bg: 'bg-green-100',
      border: 'border-green-300'
    },
    { 
      number: '04', 
      title: t.experience.step4.title, 
      titleEn: t.experience.step4.titleEn, 
      icon: MapPin, 
      color: 'bg-yellow-600',
      bg: 'bg-yellow-100',
      border: 'border-yellow-300'
    },
    { 
      number: '05', 
      title: t.experience.step5.title, 
      titleEn: t.experience.step5.titleEn, 
      icon: Bell, 
      color: 'bg-pink-600',
      bg: 'bg-pink-100',
      border: 'border-pink-300'
    },
  ];

  return (
    <section className="py-32 px-6 lg:px-8 bg-white relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 opacity-20">
        <div className={`absolute top-40 ${isRTL ? 'right-40' : 'left-40'} w-96 h-96 bg-gradient-to-br from-purple-300 to-purple-200 rounded-full blur-3xl`} />
        <div className={`absolute bottom-40 ${isRTL ? 'left-40' : 'right-40'} w-96 h-96 bg-gradient-to-br from-yellow-300 to-yellow-200 rounded-full blur-3xl`} />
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
            <div className="w-24 h-24 rounded-[2rem] bg-yellow-600 flex items-center justify-center shadow-2xl shadow-yellow-500/40">
              <Zap className="w-12 h-12 text-white" />
            </div>
          </motion.div>
          <h2 className="text-5xl lg:text-7xl font-bold text-gray-900 mb-8 leading-tight">
            {t.experience.title}
            <br />
            <span className="text-purple-600">
              {t.experience.titleHighlight}
            </span>
          </h2>
          <p className="text-2xl lg:text-3xl text-gray-600 max-w-4xl mx-auto font-medium leading-relaxed">
            {t.experience.subtitle}
          </p>
        </motion.div>

        <div className="relative max-w-6xl mx-auto">
          {/* Connection line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-purple-300 via-blue-300 via-green-300 via-yellow-300 to-pink-300 rounded-full -translate-y-1/2 opacity-30" />
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 relative">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="relative"
              >
                <div className={`bg-white rounded-[2rem] p-8 border-2 ${step.border} hover:border-purple-400 hover:shadow-2xl hover:-translate-y-3 transition-all duration-300 h-full flex flex-col items-center text-center`}>
                  {/* Icon */}
                  <div className={`w-20 h-20 rounded-[1.5rem] ${step.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <step.icon className="w-10 h-10 text-gray-700" strokeWidth={2.5} />
                  </div>
                  
                  {/* Number badge */}
                  <div className={`w-16 h-16 rounded-[1.25rem] ${step.color} flex items-center justify-center mb-6 shadow-xl`}>
                    <span className="text-white font-bold text-xl">{step.number}</span>
                  </div>
                  
                  {/* Title */}
                  <h3 className="text-xl lg:text-2xl font-bold text-gray-900 mb-3">
                    {step.title}
                  </h3>
                  
                  {/* English subtitle */}
                  <p className="text-sm text-gray-500 font-bold uppercase tracking-wide">
                    {step.titleEn}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
