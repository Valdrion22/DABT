'use client';

import { motion } from 'framer-motion';
import { FileText, Sparkles } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface Step4DetailsProps {
  reason: string;
  onReasonChange: (reason: string) => void;
  onContinue: () => void;
}

export function Step4Details({ reason, onReasonChange, onContinue }: Step4DetailsProps) {
  const { t, language } = useTranslation();
  return (
    <div className="space-y-6 flex-1 flex flex-col">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 mb-4 shadow-lg"
        >
          <FileText className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">{t.exits.additionalDetails}</h2>
        <p className="text-lg text-gray-600">{t.exits.addNotesOrReasons}</p>
      </motion.div>

      {/* Reason Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <label className="block text-sm font-bold text-gray-700 mb-3">
          {t.exits.reasonOrNotes}
        </label>
        <textarea
          value={reason}
          onChange={(e) => onReasonChange(e.target.value)}
          placeholder="Add any additional information..."
          rows={6}
          className="w-full px-5 py-4 bg-white border-0 rounded-2xl shadow-[0_4px_0_0_#E5E5E5] focus:shadow-[0_6px_0_0_#E5E5E5] focus:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all resize-none text-base"
        />
        <p className="mt-2 text-sm text-gray-500">
          {reason.length} / 500 characters
        </p>
      </motion.div>

      {/* Quick Suggestions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <p className="text-sm font-bold text-gray-700 mb-3">{t.exits.quickSuggestions}</p>
        <div className="flex flex-wrap gap-2">
          {[
            t.exits.feelingUnwell,
            t.exits.parentPickup,
            t.exits.medicalAppointment,
            t.exits.emergency,
            t.exits.scheduledActivity,
          ].map((suggestion, index) => (
            <motion.button
              key={suggestion}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + index * 0.05 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onReasonChange(suggestion)}
              className="px-4 py-2 bg-white rounded-xl shadow-[0_2px_0_0_#E5E5E5] hover:shadow-[0_4px_0_0_#E5E5E5] hover:-translate-y-0.5 transition-all text-sm font-semibold text-gray-700 border-0"
            >
              {suggestion}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Continue Button */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        onClick={onContinue}
        whileHover={{ scale: 1.02, y: -2 }}
        whileTap={{ scale: 0.98 }}
        className="w-full py-5 rounded-2xl font-bold text-lg transition-all border-0 bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-[0_6px_0_0_#7E22CE] hover:shadow-[0_8px_0_0_#7E22CE] active:shadow-[0_3px_0_0_#7E22CE]"
      >
        {t.exits.continueToReview}
      </motion.button>

      {/* Skip Option */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        onClick={onContinue}
        className="w-full py-3 text-gray-600 hover:text-gray-900 font-semibold transition-colors"
      >
        {t.exits.skipThisStep}
      </motion.button>
    </div>
  );
}
