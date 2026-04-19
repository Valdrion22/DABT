'use client';

import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Check, Star, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

interface WizardStudentCardProps {
  id: string;
  nameAr: string;
  nameEn: string;
  grade: string;
  section: string;
  avatarUrl?: string;
  isSelected: boolean;
  onSelect: () => void;
  stats?: {
    stars?: number;
    faults?: number;
  };
  accentColor?: 'orange' | 'purple' | 'green' | 'red' | 'blue';
  delay?: number;
}

const accentColors = {
  orange: { main: '#FF9500', light: '#FFF3E0', glow: 'rgba(255, 149, 0, 0.3)' },
  purple: { main: '#A855F7', light: '#F3E8FF', glow: 'rgba(168, 85, 247, 0.3)' },
  green: { main: '#10B981', light: '#D1FAE5', glow: 'rgba(16, 185, 129, 0.3)' },
  red: { main: '#EF4444', light: '#FEE2E2', glow: 'rgba(239, 68, 68, 0.3)' },
  blue: { main: '#3B82F6', light: '#DBEAFE', glow: 'rgba(59, 130, 246, 0.3)' },
};

export function WizardStudentCard({
  id,
  nameAr,
  nameEn,
  grade,
  section,
  avatarUrl,
  isSelected,
  onSelect,
  stats,
  accentColor = 'blue',
  delay = 0,
}: WizardStudentCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const colors = accentColors[accentColor];

  // Tilt effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-50, 50], [5, -5]);
  const rotateY = useTransform(x, [-50, 50], [-5, 5]);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((event.clientX - centerX) / 10);
    y.set((event.clientY - centerY) / 10);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
    setIsHovered(false);
  }

  return (
    <motion.div
      className="relative group cursor-pointer"
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: 'spring',
        damping: 20,
        stiffness: 200,
        delay,
      }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: 1000,
        rotateX,
        rotateY,
      }}
    >
      {/* Selection Glow */}
      {isSelected && (
        <motion.div
          className="absolute -inset-1 rounded-3xl"
          style={{
            background: `linear-gradient(135deg, ${colors.main}, ${colors.main}80)`,
            filter: 'blur(15px)',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ duration: 0.3 }}
        />
      )}

      {/* Card Container */}
      <div
        className={`relative overflow-hidden rounded-3xl border-2 transition-all duration-300 ${
          isSelected
            ? 'border-transparent shadow-2xl'
            : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 shadow-lg'
        }`}
        style={{
          background: isSelected
            ? `linear-gradient(135deg, ${colors.light}, white)`
            : 'white',
        }}
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, ${colors.main} 1px, transparent 0)`,
              backgroundSize: '24px 24px',
            }}
          />
        </div>

        {/* Shimmer Effect */}
        {(isHovered || isSelected) && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
            animate={{
              x: ['-100%', '200%'],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        )}

        {/* Content */}
        <div className="relative p-5">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <motion.div
              className="relative"
              animate={{
                scale: isSelected ? [1, 1.1, 1] : 1,
              }}
              transition={{
                duration: 0.5,
                ease: 'easeInOut',
              }}
            >
              <div
                className={`w-16 h-16 rounded-2xl overflow-hidden transition-all duration-300 ${
                  isSelected ? 'ring-2' : 'ring-0'
                }`}
                style={{
                  '--tw-ring-color': isSelected ? colors.main : 'transparent',
                } as React.CSSProperties}
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={nameAr}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-2xl font-bold text-white"
                    style={{
                      background: `linear-gradient(135deg, ${colors.main}, ${colors.main}CC)`,
                    }}
                  >
                    {nameAr.charAt(0)}
                  </div>
                )}
              </div>

              {/* Selection Checkmark */}
              <motion.div
                className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-lg"
                style={{
                  background: isSelected ? colors.main : '#E5E7EB',
                }}
                initial={false}
                animate={{
                  scale: isSelected ? [0, 1.2, 1] : 1,
                  rotate: isSelected ? [0, 180, 360] : 0,
                }}
                transition={{
                  type: 'spring',
                  damping: 15,
                  stiffness: 300,
                }}
              >
                <Check
                  className={`w-4 h-4 transition-colors duration-300 ${
                    isSelected ? 'text-white' : 'text-gray-400'
                  }`}
                  strokeWidth={3}
                />
              </motion.div>
            </motion.div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <motion.h4
                className="text-lg font-bold text-gray-900 dark:text-white mb-1 truncate"
                animate={{
                  x: isSelected ? [0, 2, 0] : 0,
                }}
                transition={{
                  duration: 0.5,
                  ease: 'easeInOut',
                }}
              >
                {nameAr}
              </motion.h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 truncate">
                {nameEn}
              </p>
              
              <div className="flex items-center gap-2">
                <span
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold"
                  style={{
                    background: isSelected ? colors.main : '#F3F4F6',
                    color: isSelected ? 'white' : '#6B7280',
                  }}
                >
                  {grade}
                </span>
                <span
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold"
                  style={{
                    background: isSelected ? colors.main : '#F3F4F6',
                    color: isSelected ? 'white' : '#6B7280',
                  }}
                >
                  {section}
                </span>
              </div>
            </div>

            {/* Stats */}
            {stats && (
              <div className="flex flex-col gap-2">
                {stats.stars !== undefined && stats.stars > 0 && (
                  <motion.div
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-green-50 dark:bg-green-900/20"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: delay + 0.1 }}
                  >
                    <Star className="w-3.5 h-3.5 text-green-600 fill-green-600" />
                    <span className="text-xs font-bold text-green-700 dark:text-green-400">
                      {stats.stars}
                    </span>
                  </motion.div>
                )}
                {stats.faults !== undefined && stats.faults > 0 && (
                  <motion.div
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-red-50 dark:bg-red-900/20"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: delay + 0.15 }}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                    <span className="text-xs font-bold text-red-700 dark:text-red-400">
                      {stats.faults}
                    </span>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Accent Line */}
        {isSelected && (
          <motion.div
            className="h-1"
            style={{
              background: `linear-gradient(90deg, ${colors.main}, ${colors.main}80, ${colors.main})`,
            }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        )}
      </div>
    </motion.div>
  );
}
