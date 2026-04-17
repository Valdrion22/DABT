'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

interface SmartCardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  gradient?: string;
  children?: ReactNode;
  onClick?: () => void;
  className?: string;
  hover?: boolean;
  delay?: number;
}

export function SmartCard({
  title,
  description,
  icon: Icon,
  iconColor = '#8B5CF6',
  iconBg = '#F5F3FF',
  gradient,
  children,
  onClick,
  className = '',
  hover = true,
  delay = 0,
}: SmartCardProps) {
  const isClickable = !!onClick;

  const hoverVariants = hover
    ? {
        scale: 1.02,
        transition: { duration: 0.2 },
      }
    : {};

  const Component = isClickable ? motion.button : motion.div;

  return (
    <Component
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.4, delay } }}
      whileHover={hoverVariants as any}
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-2xl p-6
        ${gradient ? '' : 'bg-white border border-slate-200'}
        ${hover ? 'hover:shadow-xl' : 'shadow-sm'}
        ${isClickable ? 'cursor-pointer' : ''}
        transition-shadow duration-300
        ${className}
      `}
      style={gradient ? { background: gradient } : undefined}
    >
      {/* Decorative blob */}
      {hover && (
        <div
          className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 -translate-y-16 translate-x-16 transition-transform duration-700 group-hover:scale-150"
          style={{ background: `radial-gradient(circle, ${iconColor}, transparent 70%)` }}
        />
      )}

      <div className="relative z-10">
        {/* Icon */}
        {Icon && (
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
            style={{ backgroundColor: iconBg }}
          >
            <Icon className="w-6 h-6" style={{ color: iconColor }} strokeWidth={2} />
          </div>
        )}

        {/* Content */}
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          {description && <p className="text-sm text-slate-600 leading-relaxed">{description}</p>}
        </div>

        {/* Children */}
        {children && <div className="mt-4">{children}</div>}
      </div>
    </Component>
  );
}
