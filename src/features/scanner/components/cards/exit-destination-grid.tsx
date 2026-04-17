/**
 * Exit Destination Grid
 * 2x2 grid of destination tiles for exit mode
 */

'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

export type ExitDestination = 'bathroom' | 'office' | 'health' | 'teacher';

export interface ExitDestinationGridProps {
  onSelect: (destination: ExitDestination, teacherName?: string) => void;
  currentDestination?: ExitDestination;
}

const DESTINATIONS = [
  { id: 'bathroom' as ExitDestination, icon: '🚻', label: 'حمام', labelEn: 'Bathroom' },
  { id: 'office' as ExitDestination, icon: '🏫', label: 'إدارة', labelEn: 'Office' },
  { id: 'health' as ExitDestination, icon: '🏥', label: 'صحة', labelEn: 'Health' },
  { id: 'teacher' as ExitDestination, icon: '👩‍🏫', label: 'معلم', labelEn: 'Teacher' },
];

export function ExitDestinationGrid({
  onSelect,
  currentDestination,
}: ExitDestinationGridProps) {
  const [selected, setSelected] = useState<ExitDestination | null>(null);
  const [teacherName, setTeacherName] = useState('');

  const handleSelect = (destination: ExitDestination) => {
    setSelected(destination);
  };

  const handleConfirm = () => {
    if (selected) {
      onSelect(selected, selected === 'teacher' ? teacherName : undefined);
    }
  };

  return (
    <div>
      {/* Current Status Warning (if already out) */}
      {currentDestination && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-xl"
        >
          <p className="text-sm text-orange-800 text-center">
            ⚠️ خرج للحمام منذ ٤ دقائق
          </p>
        </motion.div>
      )}

      {/* Destination Grid */}
      <div className="mb-4">
        <p className="text-sm text-zinc-600 mb-3 text-center">
          إلى أين يذهب الطالب؟
        </p>
        <div className="grid grid-cols-2 gap-3">
          {DESTINATIONS.map((dest, index) => (
            <DestinationTile
              key={dest.id}
              destination={dest}
              isSelected={selected === dest.id}
              onClick={() => handleSelect(dest.id)}
              delay={index * 0.05}
            />
          ))}
        </div>
      </div>

      {/* Teacher Name Input (conditional) */}
      {selected === 'teacher' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-4"
        >
          <input
            type="text"
            placeholder="اسم المعلم..."
            value={teacherName}
            onChange={(e) => setTeacherName(e.target.value)}
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-right focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </motion.div>
      )}

      {/* Confirm Button */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleConfirm}
        disabled={!selected || (selected === 'teacher' && !teacherName.trim())}
        className={`w-full py-3.5 rounded-xl font-semibold text-white transition-all ${
          selected && (selected !== 'teacher' || teacherName.trim())
            ? 'bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 shadow-lg shadow-purple-500/30'
            : 'bg-zinc-300 cursor-not-allowed'
        }`}
      >
        ⇦ تسجيل الخروج
      </motion.button>
    </div>
  );
}

interface DestinationTileProps {
  destination: {
    id: ExitDestination;
    icon: string;
    label: string;
    labelEn: string;
  };
  isSelected: boolean;
  onClick: () => void;
  delay?: number;
}

function DestinationTile({
  destination,
  isSelected,
  onClick,
  delay = 0,
}: DestinationTileProps) {
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`relative p-6 rounded-2xl border-2 transition-all ${
        isSelected
          ? 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-400 shadow-lg shadow-purple-500/20'
          : 'bg-white border-zinc-200 hover:border-zinc-300 hover:shadow-md'
      }`}
    >
      {/* Selection Indicator */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-2 right-2 w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center"
        >
          <span className="text-white text-xs">✓</span>
        </motion.div>
      )}

      {/* Icon */}
      <div className="text-4xl mb-2">{destination.icon}</div>

      {/* Label */}
      <p className={`text-sm font-semibold ${isSelected ? 'text-purple-900' : 'text-zinc-700'}`}>
        {destination.label}
      </p>
      <p className={`text-xs ${isSelected ? 'text-purple-600' : 'text-zinc-400'}`}>
        {destination.labelEn}
      </p>
    </motion.button>
  );
}
