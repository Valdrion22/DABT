'use client';

import { motion } from 'framer-motion';
import { Scan, MapPin, Bell, Heart, FileText, Zap, Sparkles } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';

export function FeaturesSection() {
  const { t, language } = useLanguage();
  const isRTL = language === 'ar';

  const features = [
    {
      icon: Scan,
      title: t.features.attendance.title,
      description: t.features.attendance.description,
      gradient: 'from-purple-600 via-purple-500 to-purple-400',
      bgGradient: 'from-purple-100 via-purple-50 to-white',
      border: 'border-purple-300',
      iconBg: 'bg-gradient-to-br from-purple-600 to-purple-400',
    },
    {
      icon: MapPin,
      title: t.features.tracking.title,
      description: t.features.tracking.description,
      gradient: 'from-blue-600 via-blue-500 to-blue-400',
      bgGradient: 'from-blue-100 via-blue-50 to-white',
      border: 'border-blue-300',
      iconBg: 'bg-gradient-to-br from-blue-600 to-blue-400',
    },
    {
      icon: Bell,
      title: t.features.alerts.title,
      description: t.features.alerts.description,
      gradient: 'from-amber-600 via-amber-500 to-amber-400',
      bgGradient: 'from-amber-100 via-amber-50 to-white',
      border: 'border-amber-300',
      iconBg: 'bg-gradient-to-br from-amber-600 to-amber-400',
    },
    {
      icon: Heart,
      title: t.features.health.title,
      description: t.features.health.description,
      gradient: 'from-pink-600 via-pink-500 to-pink-400',
      bgGradient: 'from-pink-100 via-pink-50 to-white',
      border: 'border-pink-300',
      iconBg: 'bg-gradient-to-br from-pink-600 to-pink-400',
    },
    {
      icon: FileText,
      title: t.features.behavior.title,
      description: t.features.behavior.description,
      gradient: 'from-green-600 via-green-500 to-green-400',
      bgGradient: 'from-green-100 via-green-50 to-white',
      border: 'border-green-300',
      iconBg: 'bg-gradient-to-br from-green-600 to-green-400',
    },
    {
      icon: Zap,
      title: t.features.teacher.title,
      description: t.features.teacher.description,
      gradient: 'from-violet-600 via-violet-500 to-violet-400',
      bgGradient: 'from-violet-100 via-violet-50 to-white',
      border: 'border-violet-300',
      iconBg: 'bg-gradient-to-br from-violet-600 to-violet-400',
    },
  ];

  return (
    <section id="features" className="py-32 px-6 lg:px-8 bg-gradient-to-b from-white via-purple-50/50 to-white relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 opacity-20">
        <div className={`absolute top-20 ${isRTL ? 'left-20' : 'right-20'} w-96 h-96 bg-gradient-to-br from-purple-300 to-purple-200 rounded-full blur-3xl`} />
        <div className={`absolute bottom-20 ${isRTL ? 'right-20' : 'left-20'} w-96 h-96 bg-gradient-to-br from-yellow-300 to-yellow-200 rounded-full blur-3xl`} />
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
            <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-purple-600 via-purple-500 to-purple-400 flex items-center justify-center shadow-2xl shadow-purple-500/50">
              <Sparkles className="w-12 h-12 text-white" />
            </div>
          </motion.div>
          <h2 className="text-5xl lg:text-7xl font-bold text-gray-900 mb-8 leading-tight">
            {t.features.title}
            <br />
            <span className="bg-gradient-to-r from-purple-600 via-purple-500 to-purple-400 bg-clip-text text-transparent">
              {t.features.titleHighlight}
            </span>
          </h2>
          <p className="text-2xl lg:text-3xl text-gray-600 max-w-4xl mx-auto font-medium leading-relaxed">
            {t.features.subtitle}
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`group relative p-10 rounded-[2.5rem] bg-gradient-to-br ${feature.bgGradient} border-2 ${feature.border} hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 transition-all duration-300`}
            >
              <div className={`w-24 h-24 rounded-[2rem] ${feature.iconBg} flex items-center justify-center mb-8 group-hover:scale-110 group-hover:rotate-3 transition-transform shadow-2xl`}>
                <feature.icon className="w-12 h-12 text-white" strokeWidth={2.5} />
              </div>
              
              <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-5">
                {feature.title}
              </h3>
              
              <p className="text-gray-700 leading-relaxed text-lg font-medium">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
