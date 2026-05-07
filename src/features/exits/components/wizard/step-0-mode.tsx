'use client';

import { motion } from 'framer-motion';
import { User, Users } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts';
import { useButtonHaptic } from '@/lib/hooks/useHapticFeedback';
import { useRef, useEffect } from 'react';

interface Step0ModeProps {
  onSelect: (mode: 'single' | 'group') => void;
}

export function Step0Mode({ onSelect }: Step0ModeProps) {
  const { t, language } = useTranslation();
  const { onPress } = useButtonHaptic();
  const singleButtonRef = useRef<HTMLButtonElement>(null);
  
  // Auto-focus first button for keyboard navigation
  useEffect(() => {
    singleButtonRef.current?.focus();
  }, []);

  // Keyboard shortcuts: 1 for single, 2 for group
  useKeyboardShortcuts({
    shortcuts: [
      {
        key: '1',
        callback: () => handleSelect('single'),
        description: 'Select single student mode',
      },
      {
        key: '2',
        callback: () => handleSelect('group'),
        description: 'Select group exit mode',
      },
    ],
  });

  const handleSelect = (mode: 'single' | 'group') => {
    onPress();
    onSelect(mode);
  };
  
  return (
    <div className="space-y-6 flex-1 flex flex-col">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.exits.exitType}</h2>
        <p className="text-gray-600">{t.exits.howManyStudents}</p>
      </div>

      <div className="space-y-4" role="group" aria-label="Exit mode selection">
        <motion.button
          ref={singleButtonRef}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleSelect('single')}
          className="w-full bg-white rounded-2xl p-6 shadow-[0_4px_0_0_#E5E5E5] hover:shadow-[0_6px_0_0_#E5E5E5] hover:-translate-y-0.5 active:shadow-[0_2px_0_0_#E5E5E5] active:translate-y-0.5 transition-all focus:outline-none focus:ring-4 focus:ring-orange-500/30"
          aria-label="Single student exit - One student leaving"
          role="button"
          tabIndex={0}
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center flex-shrink-0" aria-hidden="true">
              <User className="w-8 h-8 text-white" strokeWidth={2.5} />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-xl font-bold text-gray-900 mb-1">{t.exits.singleStudent}</h3>
              <p className="text-sm text-gray-600">{t.exits.oneStudentLeaving}</p>
            </div>
          </div>
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleSelect('group')}
          className="w-full bg-white rounded-2xl p-6 shadow-[0_4px_0_0_#E5E5E5] hover:shadow-[0_6px_0_0_#E5E5E5] hover:-translate-y-0.5 active:shadow-[0_2px_0_0_#E5E5E5] active:translate-y-0.5 transition-all focus:outline-none focus:ring-4 focus:ring-purple-500/30"
          aria-label="Group exit - Multiple students leaving"
          role="button"
          tabIndex={0}
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center flex-shrink-0" aria-hidden="true">
              <Users className="w-8 h-8 text-white" strokeWidth={2.5} />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-xl font-bold text-gray-900 mb-1">{t.exits.groupExit}</h3>
              <p className="text-sm text-gray-600">{t.exits.multipleStudents}</p>
            </div>
          </div>
        </motion.button>
      </div>

      {/* Keyboard hint */}
      <div className="text-center text-sm text-gray-500 mt-4" role="status" aria-live="polite">
        <p>Press <kbd className="px-2 py-1 bg-gray-100 rounded font-mono">1</kbd> or <kbd className="px-2 py-1 bg-gray-100 rounded font-mono">2</kbd> to select</p>
      </div>
    </div>
  );
}
