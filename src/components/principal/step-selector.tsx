'use client';

import { motion } from 'framer-motion';
import { ChevronRight, LucideIcon } from 'lucide-react';
import {} from 'react';

interface StepOption {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  recommended?: boolean;
}

interface StepSelectorProps {
  title: string;
  subtitle?: string;
  options: StepOption[];
  onSelect: (id: string) => void;
  columns?: 2 | 3 | 4;
}

export function StepSelector({ title, subtitle, options, onSelect, columns = 2 }: StepSelectorProps) {
  const gridCols = {
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-3',
    4: 'md:grid-cols-4'
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl font-bold text-slate-900 mb-3">{title}</h1>
        {subtitle && <p className="text-lg text-slate-600">{subtitle}</p>}
      </motion.div>

      {/* Options Grid */}
      <div className={`grid grid-cols-1 ${gridCols[columns]} gap-6`}>
        {options.map((option, index) => (
          <motion.button
            key={option.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(option.id)}
            className="group relative overflow-hidden p-8 rounded-3xl border-2 transition-all duration-300 hover:shadow-2xl text-left"
            style={{
              backgroundColor: option.bgColor,
              borderColor: `${option.color}40`
            }}
          >
            {/* Decorative blob */}
            <div
              className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 -translate-y-16 translate-x-16 group-hover:scale-150 transition-transform duration-700"
              style={{ background: `radial-gradient(circle, ${option.color}, transparent 70%)` }}
            />

            {/* Recommended badge */}
            {option.recommended && (
              <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm">
                <span className="text-xs font-bold" style={{ color: option.color }}>
                  Recommended
                </span>
              </div>
            )}

            <div className="relative z-10">
              {/* Icon */}
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500"
                style={{ backgroundColor: option.color }}
              >
                <option.icon className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>

              {/* Content */}
              <h3 className="text-2xl font-bold text-slate-900 mb-2">{option.label}</h3>
              <p className="text-slate-600 mb-4 leading-relaxed">{option.description}</p>

              {/* Arrow */}
              <div className="flex items-center font-semibold" style={{ color: option.color }}>
                <span>Select</span>
                <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform duration-300" />
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
