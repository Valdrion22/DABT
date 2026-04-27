'use client';

import { motion } from 'framer-motion';
import { Shield, Zap, Users } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';

export function TrustSection() {
  const { t, language } = useLanguage();
  const isRTL = language === 'ar';

  const items = [
    {
      icon: Shield,
      text: t.trust.item1,
      textEn: t.trust.item1En,
      color: 'bg-purple-600',
      bg: 'from-purple-100 to-purple-50',
      border: 'border-purple-300',
    },
    {
      icon: Zap,
      text: t.trust.item2,
      textEn: t.trust.item2En,
      color: 'bg-yellow-600',
      bg: 'from-yellow-100 to-yellow-50',
      border: 'border-yellow-300',
    },
    {
      icon: Users,
      text: t.trust.item3,
      textEn: t.trust.item3En,
      color: 'bg-green-600',
      bg: 'from-green-100 to-green-50',
      border: 'border-green-300',
    },
  ];

  return (
    <section className="py-24 px-6 lg:px-8 bg-gradient-to-b from-white to-purple-50/30">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="grid md:grid-cols-3 gap-8"
        >
          {items.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className={`flex flex-col items-center gap-6 p-12 rounded-[2.5rem] bg-gradient-to-br ${item.bg} border-2 ${item.border} hover:border-purple-400 hover:shadow-2xl hover:-translate-y-3 transition-all duration-300`}
            >
              <div className={`w-24 h-24 rounded-[2rem] ${item.color} flex items-center justify-center flex-shrink-0 shadow-2xl hover:scale-110 hover:rotate-3 transition-transform`}>
                <item.icon className="w-12 h-12 text-white" strokeWidth={2.5} />
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900 mb-3">{item.text}</p>
                <p className="text-sm text-gray-500 font-bold uppercase tracking-wide">{item.textEn}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
