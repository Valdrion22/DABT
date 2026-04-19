'use client';

import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { X, Sparkles, Star, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';

interface WizardLayoutProps {
  children: React.ReactNode;
  currentStep: number;
  totalSteps: number;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  accentColor?: 'orange' | 'purple' | 'green' | 'red' | 'blue';
  showSparkles?: boolean;
  showPoints?: boolean;
  points?: number;
  mode?: 'minimal' | 'rich';
}

const accentColors = {
  orange: {
    from: '#FF9500',
    via: '#FF6B00',
    to: '#FF3B00',
    glow: 'rgba(255, 149, 0, 0.35)',
    light: 'rgba(255, 149, 0, 0.08)',
    particle: '#FFB84D',
  },
  purple: {
    from: '#A855F7',
    via: '#9333EA',
    to: '#7E22CE',
    glow: 'rgba(168, 85, 247, 0.35)',
    light: 'rgba(168, 85, 247, 0.08)',
    particle: '#C084FC',
  },
  green: {
    from: '#10B981',
    via: '#059669',
    to: '#047857',
    glow: 'rgba(16, 185, 129, 0.35)',
    light: 'rgba(16, 185, 129, 0.08)',
    particle: '#34D399',
  },
  red: {
    from: '#EF4444',
    via: '#DC2626',
    to: '#B91C1C',
    glow: 'rgba(239, 68, 68, 0.35)',
    light: 'rgba(239, 68, 68, 0.08)',
    particle: '#F87171',
  },
  blue: {
    from: '#3B82F6',
    via: '#2563EB',
    to: '#1D4ED8',
    glow: 'rgba(59, 130, 246, 0.35)',
    light: 'rgba(59, 130, 246, 0.08)',
    particle: '#60A5FA',
  },
};

export function WizardLayout({
  children,
  currentStep,
  totalSteps,
  title,
  subtitle,
  onBack,
  accentColor = 'blue',
  showSparkles = false,
  showPoints = false,
  points = 0,
  mode = 'rich',
}: WizardLayoutProps) {
  const colors = accentColors[accentColor];
  const progress = ((currentStep + 1) / totalSteps) * 100;
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number }>>([]);
  
  // Scroll-based effects
  const scrollY = useMotionValue(0);
  const headerY = useTransform(scrollY, [0, 100], [0, -8]);
  const headerOpacity = useTransform(scrollY, [0, 50], [1, 0.96]);
  const headerScale = useTransform(scrollY, [0, 100], [1, 0.98]);
  const headerBlur = useTransform(scrollY, [0, 50], [12, 20]);
  
  // Spring physics for smooth motion
  const springConfig = { stiffness: 380, damping: 28 };
  const headerYSpring = useSpring(headerY, springConfig);
  const progressSpring = useSpring(progress, { stiffness: 120, damping: 25 });

  useEffect(() => {
    const handleScroll = () => scrollY.set(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [scrollY]);

  // Generate celebration particles on step completion
  useEffect(() => {
    if (currentStep > 0 && mode === 'rich') {
      const newParticles = Array.from({ length: 8 }, (_, i) => ({
        id: Date.now() + i,
        x: Math.random() * 100,
        y: Math.random() * 40,
      }));
      setParticles(newParticles);
      setTimeout(() => setParticles([]), 2000);
    }
  }, [currentStep, mode]);

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Ambient Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-1/2 -right-1/2 w-full h-full rounded-full blur-3xl opacity-10"
          style={{
            background: `radial-gradient(circle, ${colors.from}, transparent 70%)`,
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute -bottom-1/2 -left-1/2 w-full h-full rounded-full blur-3xl opacity-10"
          style={{
            background: `radial-gradient(circle, ${colors.to}, transparent 70%)`,
          }}
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.15, 0.1, 0.15],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1,
          }}
        />
      </div>

      {/* Floating Header */}
      <motion.header
        className="fixed top-0 inset-inline-0 z-[50]"
        style={{
          y: headerYSpring,
          opacity: headerOpacity,
          scale: headerScale,
        }}
        initial={{ y: -120, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 30,
        }}
      >
        {/* Safe viewport margin */}
        <div className="mx-auto max-w-3xl px-4 pt-4 pb-3">
          <motion.div
            className="relative overflow-hidden rounded-[2rem] border border-black/[0.08] dark:border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
            style={{
              backdropFilter: `blur(${headerBlur}px) saturate(140%)`,
              WebkitBackdropFilter: `blur(${headerBlur}px) saturate(140%)`,
            }}
            whileHover={{ scale: 1.005 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          >
            {/* Glass morphism background */}
            <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80" />
            
            {/* Ambient gradient overlay */}
            <div
              className="absolute inset-0 opacity-[0.06] dark:opacity-[0.12]"
              style={{
                background: `linear-gradient(135deg, ${colors.from}, ${colors.via}, ${colors.to})`,
                mixBlendMode: 'multiply',
              }}
            />

            {/* Celebration particles */}
            <AnimatePresence>
              {particles.map((particle) => (
                <motion.div
                  key={particle.id}
                  className="absolute w-1.5 h-1.5 rounded-full pointer-events-none"
                  style={{
                    left: `${particle.x}%`,
                    top: `${particle.y}%`,
                    background: colors.particle,
                    boxShadow: `0 0 12px ${colors.glow}`,
                  }}
                  initial={{ scale: 0, opacity: 1, y: 0 }}
                  animate={{
                    scale: [0, 1.5, 0],
                    opacity: [1, 0.8, 0],
                    y: [-20, -60],
                    x: [0, (Math.random() - 0.5) * 40],
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                />
              ))}
            </AnimatePresence>

            <div className="relative px-5 py-4">
              {/* Top row: Back button, Title, Step counter */}
              <div className="flex items-center gap-3 mb-3">
                {/* Back button - 44px touch target */}
                {onBack && (
                  <motion.button
                    onClick={onBack}
                    className="flex items-center justify-center w-11 h-11 rounded-[1.125rem] bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] active:scale-95 transition-colors"
                    style={{ minWidth: 44, minHeight: 44 }}
                    whileHover={{ scale: 1.08, rotate: -4 }}
                    whileTap={{ scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    aria-label="Go back"
                  >
                    <X className="w-5 h-5 text-gray-700 dark:text-gray-300" strokeWidth={2.5} />
                  </motion.button>
                )}

                {/* Title section */}
                <div className="flex-1 min-w-0">
                  <motion.div
                    className="flex items-center gap-2"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1, type: 'spring', stiffness: 300, damping: 25 }}
                  >
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">
                      {title}
                    </h1>
                    {(showSparkles || mode === 'rich') && (
                      <motion.div
                        animate={{
                          rotate: [0, 14, -14, 0],
                          scale: [1, 1.15, 1],
                        }}
                        transition={{
                          duration: 2.4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      >
                        <Sparkles className="w-4 h-4 flex-shrink-0" style={{ color: colors.particle }} />
                      </motion.div>
                    )}
                  </motion.div>
                  {subtitle && (
                    <motion.p
                      className="text-xs text-gray-600 dark:text-gray-400 mt-0.5 truncate"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      {subtitle}
                    </motion.p>
                  )}
                </div>

                {/* Step counter badge */}
                <motion.div
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.06]"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.15, type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <motion.span
                    key={currentStep}
                    className="text-sm font-bold tabular-nums"
                    style={{ color: colors.particle }}
                    initial={{ y: 8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  >
                    {currentStep + 1}
                  </motion.span>
                  <span className="text-xs text-gray-400 dark:text-gray-500">/</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400 tabular-nums">
                    {totalSteps}
                  </span>
                </motion.div>

                {/* Points badge */}
                {showPoints && points > 0 && (
                  <motion.div
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                    style={{
                      background: colors.light,
                    }}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.3 }}
                  >
                    <Star className="w-3.5 h-3.5" style={{ color: colors.particle }} fill="currentColor" />
                    <span className="text-sm font-bold tabular-nums" style={{ color: colors.particle }}>
                      +{points}
                    </span>
                  </motion.div>
                )}
              </div>

              {/* Progress bar */}
              <div className="relative h-1.5 bg-black/[0.06] dark:bg-white/[0.08] rounded-full overflow-hidden">
                {/* Progress fill with gradient */}
                <motion.div
                  className="absolute inset-y-0 inset-inline-start-0 rounded-full"
                  style={{
                    width: progressSpring.get() + '%',
                    background: `linear-gradient(90deg, ${colors.from}, ${colors.via}, ${colors.to})`,
                    boxShadow: `0 0 16px ${colors.glow}`,
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                />

                {/* Shimmer effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  style={{ width: '30%' }}
                  animate={{
                    x: ['-100%', '400%'],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'linear',
                    repeatDelay: 1,
                  }}
                />

                {/* Pulse glow on active segment */}
                <motion.div
                  className="absolute inset-y-0 inset-inline-end-0 rounded-full"
                  style={{
                    width: `${100 - progress}%`,
                    background: `radial-gradient(circle at left, ${colors.glow}, transparent 60%)`,
                  }}
                  animate={{
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              </div>

              {/* Step completion indicator */}
              <AnimatePresence>
                {progress === 100 && (
                  <motion.div
                    className="absolute -top-2 -right-2 flex items-center justify-center w-8 h-8 rounded-full"
                    style={{
                      background: `linear-gradient(135deg, ${colors.from}, ${colors.via}, ${colors.to})`,
                      boxShadow: `0 4px 20px ${colors.glow}`,
                    }}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                  >
                    <Zap className="w-4 h-4 text-white" fill="currentColor" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="relative pt-[140px] pb-8 px-4 min-h-[100dvh] flex flex-col lg:pt-[120px]">
        <div className="mx-auto max-w-3xl w-full flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{
                type: 'spring',
                damping: 25,
                stiffness: 200,
              }}
              className="flex-1 flex flex-col"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
