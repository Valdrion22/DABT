'use client';

import { motion } from 'framer-motion';
import { Shield, Zap, Users } from 'lucide-react';

export function TrustSection() {
  const items = [
    {
      icon: Shield,
      text: 'Built for modern schools',
    },
    {
      icon: Zap,
      text: 'Designed for real-world classrooms',
    },
    {
      icon: Users,
      text: 'Engineered for safety and clarity',
    },
  ];

  return (
    <section className="py-16 px-6 lg:px-8 bg-white">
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
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-4 p-6 rounded-2xl bg-gradient-to-br from-gray-50 to-white border border-gray-200"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center flex-shrink-0">
                <item.icon className="w-6 h-6 text-white" />
              </div>
              <p className="text-lg font-medium text-gray-900">{item.text}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
