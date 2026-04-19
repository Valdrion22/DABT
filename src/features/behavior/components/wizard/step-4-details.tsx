'use client';

import { motion } from 'framer-motion';
import { FileText, Mic, Camera, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface Step4DetailsProps {
  details: string;
  onDetailsChange: (details: string) => void;
  onContinue: () => void;
  behaviorType: 'positive' | 'negative';
}

export function Step4Details({
  details,
  onDetailsChange,
  onContinue,
  behaviorType
}: Step4DetailsProps) {
  const [charCount, setCharCount] = useState(details.length);
  const maxChars = 500;

  const handleChange = (value: string) => {
    if (value.length <= maxChars) {
      onDetailsChange(value);
      setCharCount(value.length);
    }
  };

  const gradient = behaviorType === 'positive' 
    ? { from: '#10B981', via: '#059669', to: '#047857' }
    : { from: '#EF4444', via: '#DC2626', to: '#B91C1C' };

  return (
    <div className="space-y-6 flex-1 flex flex-col min-h-[60vh]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center flex-shrink-0"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via}, ${gradient.to})`,
          }}
        >
          <FileText className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">Add Details</h2>
        <p className="text-lg text-gray-600">Optional: Add more context or notes</p>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-3 gap-3"
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-4 rounded-xl bg-white border-2 border-gray-200 hover:border-purple-300 transition-all"
        >
          <Mic className="w-6 h-6 mx-auto mb-2 text-purple-600" />
          <p className="text-xs font-semibold text-gray-700">Voice</p>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-4 rounded-xl bg-white border-2 border-gray-200 hover:border-purple-300 transition-all"
        >
          <Camera className="w-6 h-6 mx-auto mb-2 text-purple-600" />
          <p className="text-xs font-semibold text-gray-700">Photo</p>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-4 rounded-xl bg-white border-2 border-gray-200 hover:border-purple-300 transition-all"
        >
          <Sparkles className="w-6 h-6 mx-auto mb-2 text-purple-600" />
          <p className="text-xs font-semibold text-gray-700">AI Suggest</p>
        </motion.button>
      </motion.div>

      {/* Text Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex-1 flex flex-col"
      >
        <div className="relative flex-1">
          <textarea
            value={details}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="أضف تفاصيل إضافية هنا... (اختياري)"
            dir="rtl"
            className="w-full h-full min-h-[200px] px-5 py-4 bg-white border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:outline-none transition-all resize-none text-base"
            style={{
              fontFamily: 'inherit',
            }}
          />
          
          {/* Character Counter */}
          <motion.div
            className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-gray-100 text-xs font-semibold"
            animate={{
              color: charCount > maxChars * 0.9 ? '#EF4444' : '#6B7280',
            }}
          >
            {charCount} / {maxChars}
          </motion.div>
        </div>

        {/* Quick Templates */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-4"
        >
          <p className="text-sm font-semibold text-gray-500 mb-2">Quick Templates:</p>
          <div className="flex flex-wrap gap-2">
            {behaviorType === 'positive' ? (
              <>
                <TemplateButton onClick={() => handleChange('أظهر تحسناً ملحوظاً في الأداء')} />
                <TemplateButton onClick={() => handleChange('ساعد زملاءه بشكل استثنائي')} />
                <TemplateButton onClick={() => handleChange('أكمل العمل بجودة عالية')} />
              </>
            ) : (
              <>
                <TemplateButton onClick={() => handleChange('تكرر السلوك عدة مرات')} />
                <TemplateButton onClick={() => handleChange('رفض الاستماع للتوجيهات')} />
                <TemplateButton onClick={() => handleChange('أثر على تعلم الآخرين')} />
              </>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Continue Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex gap-3"
      >
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onContinue}
          className="flex-1 py-4 rounded-2xl font-bold text-lg text-white shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via}, ${gradient.to})`,
          }}
        >
          Continue to Review
        </motion.button>
      </motion.div>
    </div>
  );
}

function TemplateButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="px-3 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 text-xs font-semibold text-purple-700 transition-all"
      dir="rtl"
    >
      استخدم
    </motion.button>
  );
}
