/**
 * Bottom floating dock container
 */

import { motion } from 'framer-motion';

interface DockProps {
  children: React.ReactNode;
}

export function Dock({ children }: DockProps) {
  return (
    <motion.div
      className="fixed inset-x-3 bottom-3 mx-auto max-w-[520px] rounded-[28px] p-4 pb-safe"
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(20px) saturate(160%)',
        border: '1px solid var(--border-hairline)',
        boxShadow: 'var(--shadow-md)',
      }}
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{
        type: 'spring',
        stiffness: 380,
        damping: 26,
        delay: 0.1,
      }}
    >
      <div className="flex flex-col gap-3">{children}</div>
    </motion.div>
  );
}
