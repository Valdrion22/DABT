'use client';

import { motion } from 'framer-motion';
import { Sparkles, Rocket, School, Star } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';

export function BetaSection() {
  const { t, language } = useLanguage();
  const isRTL = language === 'ar';

  const stats = [
    { label: t.beta.stat1.label, labelEn: t.beta.stat1.labelEn, icon: Rocket, color: 'bg-purple-600' },
    { label: t.beta.stat2.label, labelEn: t.beta.stat2.labelEn, icon: School, color: 'bg-green-600' },
    { label: t.beta.stat3.label, labelEn: t.beta.stat3.labelEn, icon: Star, color: 'bg-yellow-600' },
  ];

  return (
    <section className="py-32 px-6 lg:px-8 bg-white">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative p-20 rounded-[3rem] bg-purple-600 text-white overflow-hidden shadow-2xl"
        >
          {/* Background decoration */}
          <div className="absolute inset-0">
            <div className={`absolute top-0 ${isRTL ? 'left-0' : 'right-0'} w-[500px] h-[500px] bg-white/10 rounded-full blur-3xl`} />
            <div className={`absolute bottom-0 ${isRTL ? 'right-0' : 'left-0'} w-[500px] h-[500px] bg-white/10 rounded-full blur-3xl`} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full">
              <div className={`absolute top-10 ${isRTL ? 'left-10' : 'right-10'} w-40 h-40 border-4 border-white/20 rounded-[2rem] rotate-12`} />
              <div className={`absolute bottom-10 ${isRTL ? 'right-10' : 'left-10'} w-32 h-32 bg-white/10 rounded-full`} />
            </div>
          </div>
          
          <div className="relative text-center space-y-10">
            <motion.div 
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", delay: 0.2 }}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/30 shadow-xl"
            >
              <Sparkles className="w-7 h-7" />
              <span className="text-xl font-bold">{t.beta.badge}</span>
            </motion.div>
            
            <h2 className="text-5xl lg:text-7xl font-bold leading-tight">
              {t.beta.title}
            </h2>
            
            <p className="text-2xl lg:text-3xl text-purple-100 max-w-3xl mx-auto leading-relaxed font-medium">
              {t.beta.subtitle}
            </p>
            
            <div className="grid md:grid-cols-3 gap-8 pt-10">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="p-10 rounded-[2rem] bg-white/10 backdrop-blur-sm border-2 border-white/20 hover:bg-white/20 hover:scale-105 transition-all"
                >
                  <div className={`w-20 h-20 rounded-[1.5rem] ${stat.color} flex items-center justify-center mx-auto mb-6 shadow-xl`}>
                    <stat.icon className="w-10 h-10 text-white" strokeWidth={2.5} />
                  </div>
                  <div className="text-4xl lg:text-5xl font-bold mb-3">{stat.label}</div>
                  <div className="text-base text-purple-100 font-bold uppercase tracking-wide">{stat.labelEn}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
