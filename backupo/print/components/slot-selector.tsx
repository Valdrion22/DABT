'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { CardsPerPage } from '@/lib/print/types';

interface SlotSelectorProps {
  cardsPerPage: CardsPerPage;
  selectedSlots: number[];
  onSlotsChange: (slots: number[]) => void;
  studentsCount: number;
  language: 'ar' | 'en';
}

export function SlotSelector({
  cardsPerPage,
  selectedSlots,
  onSlotsChange,
  studentsCount,
  language,
}: SlotSelectorProps) {
  const isRTL = language === 'ar';
  const totalSlots = cardsPerPage;
  const cols = 2;
  const rows = cardsPerPage === 8 ? 4 : 3;

  const toggleSlot = (slotNumber: number) => {
    if (selectedSlots.includes(slotNumber)) {
      onSlotsChange(selectedSlots.filter(s => s !== slotNumber));
    } else {
      onSlotsChange([...selectedSlots, slotNumber].sort((a, b) => a - b));
    }
  };

  const selectAll = () => {
    onSlotsChange(Array.from({ length: totalSlots }, (_, i) => i + 1));
  };

  const clearAll = () => {
    onSlotsChange([]);
  };

  const autoSelect = () => {
    // Auto-select first N slots for N students
    const slotsNeeded = Math.min(studentsCount, totalSlots);
    onSlotsChange(Array.from({ length: slotsNeeded }, (_, i) => i + 1));
  };

  const hasError = studentsCount > selectedSlots.length;
  const canPrint = selectedSlots.length > 0 && !hasError;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-2xl font-bold text-slate-900 mb-2">
          {isRTL ? 'اختر الأماكن الفارغة' : 'Select Empty Slots'}
        </h3>
        <p className="text-slate-600">
          {isRTL
            ? 'حدد الأماكن الفارغة في الورقة الموجودة معك'
            : 'Select the empty positions on your physical paper'}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center justify-center gap-3 flex-wrap">
        <Button
          variant="outline"
          size="sm"
          onClick={autoSelect}
          className="text-sm"
        >
          {isRTL ? `اختيار ${studentsCount} تلقائياً` : `Auto-select ${studentsCount}`}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={selectAll}
          className="text-sm"
        >
          {isRTL ? 'اختيار الكل' : 'Select All'}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={clearAll}
          className="text-sm"
        >
          {isRTL ? 'إلغاء الكل' : 'Clear All'}
        </Button>
      </div>

      {/* A4 Paper Visual */}
      <div className="relative max-w-md mx-auto">
        {/* Paper Container */}
        <div className="relative bg-white border-4 border-slate-300 rounded-lg shadow-2xl p-8 aspect-[210/297]">
          {/* Paper Label */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs font-bold text-slate-400 uppercase tracking-wider">
            A4
          </div>

          {/* Slot Grid */}
          <div
            className="grid gap-3 h-full"
            style={{
              gridTemplateColumns: `repeat(${cols}, 1fr)`,
              gridTemplateRows: `repeat(${rows}, 1fr)`,
            }}
          >
            {Array.from({ length: totalSlots }, (_, i) => {
              const slotNumber = i + 1;
              const isSelected = selectedSlots.includes(slotNumber);

              return (
                <motion.button
                  key={slotNumber}
                  onClick={() => toggleSlot(slotNumber)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`
                    relative rounded-lg border-2 transition-all duration-200
                    flex items-center justify-center
                    ${
                      isSelected
                        ? 'bg-gradient-to-br from-purple-500 to-blue-600 border-purple-600 shadow-lg'
                        : 'bg-slate-50 border-slate-300 hover:border-purple-400 hover:bg-slate-100'
                    }
                  `}
                >
                  {/* Slot Number */}
                  <div
                    className={`
                    absolute top-1 left-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                    ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }
                  `}
                  >
                    {slotNumber}
                  </div>

                  {/* Selection Icon */}
                  <div>
                    {isSelected ? (
                      <CheckCircle2 className="w-8 h-8 text-white" />
                    ) : (
                      <Circle className="w-8 h-8 text-slate-400" />
                    )}
                  </div>

                  {/* Mini Card Preview */}
                  {isSelected && (
                    <div className="absolute inset-2 border border-white/30 rounded opacity-50" />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Corner Marks */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-slate-400" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-slate-400" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-slate-400" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-slate-400" />
        </div>
      </div>

      {/* Status */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gradient-to-br from-purple-500 to-blue-600" />
            <span className="text-slate-700">
              {isRTL ? 'محدد' : 'Selected'}: <strong>{selectedSlots.length}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-slate-200" />
            <span className="text-slate-700">
              {isRTL ? 'فارغ' : 'Empty'}: <strong>{totalSlots - selectedSlots.length}</strong>
            </span>
          </div>
        </div>

        {hasError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-600 text-sm font-medium"
          >
            {isRTL
              ? `⚠️ عدد الطلاب (${studentsCount}) أكبر من الأماكن المحددة (${selectedSlots.length})`
              : `⚠️ Students (${studentsCount}) exceed selected slots (${selectedSlots.length})`}
          </motion.div>
        )}

        {canPrint && !hasError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-green-600 text-sm font-medium"
          >
            {isRTL
              ? `✓ جاهز للطباعة في ${selectedSlots.length} مكان`
              : `✓ Ready to print in ${selectedSlots.length} slots`}
          </motion.div>
        )}
      </div>

      {/* Selected Slots List */}
      {selectedSlots.length > 0 && (
        <div className="text-center">
          <p className="text-xs text-slate-500 mb-2">
            {isRTL ? 'الأماكن المحددة:' : 'Selected slots:'}
          </p>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {selectedSlots.map(slot => (
              <span
                key={slot}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-purple-100 text-purple-700 text-sm font-bold"
              >
                {slot}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
