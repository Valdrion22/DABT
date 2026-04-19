'use client';

import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { useState } from 'react';

interface WizardModeCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  examples: string[];
  gradient: {
    from: string;
    via: string;
    to: string;
  };
  badge?: string;
  onClick: () => void;
  delay?: number;
}

export function WizardModeCard({
  icon: Icon,
  title,
  description,
  examples,
  gradient,
  badge,
  onClick,
  delay = 0,
}: WizardModeCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  // 3D tilt effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const rotateX = useTransform(y, [-100, 100], [10, -10]);
  const rotateY = useTransform(x, [-100, 100], [-10, 10]);
  
  const springConfig = { damping: 20, stiffness: 300 };
  const rotateXSpring = useSpring(rotateX, springConfig);
  const rotateYSpring = useSpring(rotateY, springConfig);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set(event.clientX - centerX);
    y.set(event.clientY - centerY);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
    setIsHovered(false);
  }

  return (
    <motion.div
      className="relative group cursor-pointer"
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: 'spring',
        damping: 20,
        stiffness: 200,
        delay,
      }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: 1000,
        rotateX: rotateXSpring,
        rotateY: rotateYSpring,
      }}
    >
      {/* Glow Effect */}
      <motion.div
        className="absolute -inset-1 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via}, ${gradient.to})`,
          filter: 'blur(20px)',
        }}
        animate={{
          scale: isHovered ? [1, 1.05, 1] : 1,
        }}
        transition={{
          duration: 2,
          repeat: isHovered ? Infinity : 0,
          ease: 'easeInOut',
        }}
      />

      {/* Card Container */}
      <div className="relative overflow-hidden rounded-[2rem] border border-white/20 dark:border-white/10 shadow-2xl bg-white dark:bg-gray-900">
        {/* Gradient Background */}
        <div
          className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity duration-500"
          style={{
            background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via}, ${gradient.to})`,
          }}
        />

        {/* Animated Gradient Orbs */}
        <motion.div
          className="absolute -top-20 -right-20 w-40 h-40 rounded-full opacity-30 blur-3xl"
          style={{
            background: gradient.from,
          }}
          animate={{
            scale: isHovered ? [1, 1.3, 1] : 1,
            x: isHovered ? [0, 20, 0] : 0,
            y: isHovered ? [0, -20, 0] : 0,
          }}
          transition={{
            duration: 4,
            repeat: isHovered ? Infinity : 0,
            ease: 'easeInOut',
          }}
        />
        
        <motion.div
          className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full opacity-30 blur-3xl"
          style={{
            background: gradient.to,
          }}
          animate={{
            scale: isHovered ? [1, 1.3, 1] : 1,
            x: isHovered ? [0, -20, 0] : 0,
            y: isHovered ? [0, 20, 0] : 0,
          }}
          transition={{
            duration: 4,
            repeat: isHovered ? Infinity : 0,
            ease: 'easeInOut',
            delay: 0.5,
          }}
        />

        {/* Content */}
        <div className="relative p-8">
          {/* Badge */}
          {badge && (
            <motion.div
              className="absolute top-6 right-6 px-3 py-1 rounded-full text-xs font-semibold"
              style={{
                background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via})`,
                color: 'white',
              }}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: 'spring',
                damping: 15,
                stiffness: 300,
                delay: delay + 0.3,
              }}
            >
              {badge}
            </motion.div>
          )}

          {/* Icon */}
          <motion.div
            className="relative w-20 h-20 mb-6 rounded-3xl flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via}, ${gradient.to})`,
              boxShadow: `0 10px 40px ${gradient.from}40`,
            }}
            animate={{
              rotate: isHovered ? [0, 5, -5, 0] : 0,
              scale: isHovered ? [1, 1.1, 1] : 1,
            }}
            transition={{
              duration: 0.6,
              ease: 'easeInOut',
            }}
          >
            <Icon className="w-10 h-10 text-white" strokeWidth={2.5} />
            
            {/* Icon Glow */}
            <motion.div
              className="absolute inset-0 rounded-3xl"
              style={{
                background: `radial-gradient(circle, ${gradient.from}, transparent 70%)`,
                filter: 'blur(15px)',
              }}
              animate={{
                opacity: isHovered ? [0.5, 0.8, 0.5] : 0.3,
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </motion.div>

          {/* Title */}
          <motion.h3
            className="text-2xl font-bold mb-3 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-100 dark:to-white bg-clip-text text-transparent"
            animate={{
              x: isHovered ? 2 : 0,
            }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          >
            {title}
          </motion.h3>

          {/* Description */}
          <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
            {description}
          </p>

          {/* Examples */}
          <div className="space-y-2">
            {examples.map((example, index) => (
              <motion.div
                key={index}
                className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: delay + 0.1 + index * 0.05,
                  type: 'spring',
                  damping: 20,
                  stiffness: 200,
                }}
              >
                <motion.div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: gradient.via }}
                  animate={{
                    scale: isHovered ? [1, 1.5, 1] : 1,
                  }}
                  transition={{
                    duration: 1,
                    repeat: isHovered ? Infinity : 0,
                    delay: index * 0.1,
                  }}
                />
                <span>{example}</span>
              </motion.div>
            ))}
          </div>

          {/* Hover Arrow */}
          <motion.div
            className="absolute bottom-6 right-6 w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via})`,
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: isHovered ? 1 : 0,
              scale: isHovered ? 1 : 0,
              x: isHovered ? [0, 4, 0] : 0,
            }}
            transition={{
              opacity: { duration: 0.2 },
              scale: { type: 'spring', damping: 15, stiffness: 300 },
              x: { duration: 1, repeat: Infinity, ease: 'easeInOut' },
            }}
          >
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </motion.div>
        </div>

        {/* Shimmer Effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          animate={{
            x: isHovered ? ['-100%', '200%'] : '-100%',
          }}
          transition={{
            duration: 1.5,
            repeat: isHovered ? Infinity : 0,
            ease: 'linear',
          }}
        />
      </div>
    </motion.div>
  );
}
