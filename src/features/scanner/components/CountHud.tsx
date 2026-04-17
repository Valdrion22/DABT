/**
 * Scan count HUD with rolling digit animation
 */

import { motion, AnimatePresence } from 'framer-motion';

interface CountHudProps {
  current: number;
  total: number;
  percentage: number;
  locale: 'en' | 'ar';
}

export function CountHud({ current, total, percentage, locale }: CountHudProps) {
  if (current === 0) return null;

  return (
    <motion.div
      className="absolute left-1/2 top-4 flex h-11 -translate-x-1/2 items-center gap-2 rounded-full px-4"
      style={{
        backgroundColor: 'var(--glass-bg)',
        backdropFilter: 'var(--glass-blur)',
        border: '1px solid var(--glass-border)',
      }}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{
        type: 'spring',
        stiffness: 380,
        damping: 26,
      }}
    >
      {/* Live indicator dot */}
      <motion.div
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: 'var(--mode-active)' }}
        animate={{
          opacity: [0.4, 1, 0.4],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Count display */}
      <div className="flex items-baseline gap-1 font-mono text-sm font-semibold tabular-nums text-white">
        <RollingNumber value={current} />
        <span className="opacity-60">/</span>
        <span className="opacity-80">{total}</span>
      </div>

      {/* Separator */}
      <div className="h-4 w-px bg-white/20" />

      {/* Percentage */}
      <div className="flex items-baseline gap-0.5 font-mono text-sm font-semibold tabular-nums text-white">
        <RollingNumber value={percentage} />
        <span className="opacity-80">%</span>
      </div>
    </motion.div>
  );
}

function RollingNumber({ value }: { value: number }) {
  return (
    <span className="inline-block">
      <AnimatePresence mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          transition={{
            type: 'spring',
            stiffness: 380,
            damping: 26,
          }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
