'use client';

import { AlertCircle, Heart, Shield, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';

interface HealthCardWarningProps {
  warnings: string[];
  minimumDuration?: number;
  canTeacherReduce: boolean;
  healthCardActive: boolean;
}

export function HealthCardWarning({ 
  warnings, 
  minimumDuration, 
  canTeacherReduce,
  healthCardActive 
}: HealthCardWarningProps) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';

  if (!healthCardActive || warnings.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 rounded-xl p-4 mb-4"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
            <Heart className="w-5 h-5 text-orange-600" />
          </div>
        </div>
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-bold text-orange-900">
              {isRTL ? 'بطاقة صحية نشطة' : 'Health Card Active'}
            </h4>
            {!canTeacherReduce && (
              <div className="flex items-center gap-1 px-2 py-0.5 bg-orange-200 rounded-full">
                <Shield className="w-3 h-3 text-orange-700" />
                <span className="text-xs font-medium text-orange-700">
                  {isRTL ? 'المدة مقيدة' : 'Duration Locked'}
                </span>
              </div>
            )}
          </div>
          
          <div className="space-y-1.5">
            {warnings.map((warning, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm text-orange-800">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{warning}</span>
              </div>
            ))}
          </div>

          {minimumDuration && !canTeacherReduce && (
            <div className="mt-3 flex items-center gap-2 p-2 bg-white/50 rounded-lg border border-orange-200">
              <Clock className="w-4 h-4 text-orange-600" />
              <span className="text-sm font-medium text-orange-900">
                {isRTL ? 'المدة الدنيا: ' : 'Minimum duration: '}
                <span className="font-bold">
                  {minimumDuration} {isRTL ? 'دقيقة' : 'minutes'}
                </span>
              </span>
            </div>
          )}

          {!canTeacherReduce && (
            <p className="mt-2 text-xs text-orange-700">
              {isRTL
                ? 'لا يمكن تقليل المدة عن الحد المطلوب في البطاقة الصحية'
                : 'Duration cannot be reduced below the health card requirement'}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
