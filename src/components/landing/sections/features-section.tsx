'use client';

import { motion } from 'framer-motion';
import { Scan, MapPin, Bell, Heart, FileText, Sparkles } from 'lucide-react';

export function FeaturesSection() {
  const features = [
    {
      icon: Scan,
      title: 'Smart Attendance',
      description: 'Scanner-based tracking replaces manual lists',
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      icon: MapPin,
      title: 'Real-Time Tracking',
      description: 'Know where every student is, instantly',
      gradient: 'from-indigo-500 to-purple-500',
    },
    {
      icon: Bell,
      title: 'Intelligent Alerts',
      description: 'Late detection and risk notifications',
      gradient: 'from-amber-500 to-orange-500',
    },
    {
      icon: Heart,
      title: 'Health-Aware',
      description: 'Medical conditions inform exit permissions',
      gradient: 'from-pink-500 to-rose-500',
    },
    {
      icon: FileText,
      title: 'Behavior System',
      description: 'Track incidents with full context',
      gradient: 'from-green-500 to-emerald-500',
    },
    {
      icon: Sparkles,
      title: 'Teacher Experience',
      description: 'Seamless workflow, zero friction',
      gradient: 'from-violet-500 to-purple-500',
    },
  ];

  return (
    <section className="py-24 px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Everything you need
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Powerful features that work together seamlessly
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative p-8 rounded-3xl bg-white border border-gray-200 hover:border-gray-300 transition-all hover:shadow-xl"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
