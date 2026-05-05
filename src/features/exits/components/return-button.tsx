'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, QrCode, AlertCircle, Loader2, Shield } from 'lucide-react';
import { markExitReturned } from '@/lib/api/server/mutations/exits';
import { useTranslation } from '@/lib/i18n';

interface ReturnButtonProps {
  exitId: string;
  studentName: string;
  requiresScan?: boolean;
  overdueLevel?: 'yellow' | 'orange' | 'red' | 'none';
  onScanClick?: () => void;
}

export function ReturnButton({ exitId, studentName, requiresScan = true, overdueLevel = 'none', onScanClick }: ReturnButtonProps) {
  const { t, isRTL } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [showScanPrompt, setShowScanPrompt] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleManualReturn = async () => {
    setIsLoading(true);
    try {
      const result = await markExitReturned(exitId, 'manual_button');
      
      if (!result.success) {
        if (result.error === 'SCAN_REQUIRED') {
          // Random check triggered - must scan
          setShowScanPrompt(true);
        } else {
          alert(result.error || (isRTL ? 'فشل تسجيل العودة' : 'Failed to mark return'));
        }
      } else {
        // Success animation
        setShowSuccess(true);
        // Let the server action's revalidatePath handle the UI update
        // or realtime subscriptions
        setTimeout(() => {
          setShowSuccess(false);
        }, 3000);
      }
    } catch (error) {

      console.error('Failed to mark return:', error);
      alert(isRTL ? 'فشل تسجيل العودة' : 'Failed to mark return');
    } finally {
      setIsLoading(false);
    }
  };

  const handleScanReturn = () => {
    if (onScanClick) {
      // Use provided callback (opens scanner modal)
      onScanClick();
    } else {
      // Fallback: redirect to dashboard (scanner deprecated)
      window.location.href = '/dashboard';
    }
  };

  // Success state
  if (showSuccess) {
    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 border-2 border-green-200 text-green-700"
      >
        <CheckCircle2 className="w-4 h-4" />
        <span className="text-xs font-bold">{isRTL ? 'تم التسجيل!' : 'Recorded!'}</span>
      </motion.div>
    );
  }

  // Scan prompt state
  if (showScanPrompt) {
    return (
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex items-center gap-2"
      >
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border-2 border-amber-200">
          <Shield className="w-4 h-4 text-amber-600" />
          <span className="text-xs font-bold text-amber-700">
            {isRTL ? 'فحص أمني' : 'Security Check'}
          </span>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleScanReturn}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold shadow-lg shadow-purple-500/30 transition-all"
        >
          <QrCode className="w-4 h-4" />
          {isRTL ? 'مسح الآن' : 'Scan Now'}
        </motion.button>
      </motion.div>
    );
  }

  // Get urgency styling based on overdue level
  const getUrgencyStyle = () => {
    switch (overdueLevel) {
      case 'red':
        return 'from-red-600 to-rose-600 shadow-red-500/40 animate-pulse';
      case 'orange':
        return 'from-orange-600 to-amber-600 shadow-orange-500/40';
      case 'yellow':
        return 'from-amber-600 to-yellow-600 shadow-amber-500/40';
      default:
        return 'from-green-600 to-emerald-600 shadow-green-500/30';
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Manual Return Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleManualReturn}
        disabled={isLoading}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br ${getUrgencyStyle()} disabled:from-gray-400 disabled:to-gray-500 disabled:shadow-none text-white text-xs font-bold shadow-lg transition-all`}
      >
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ rotate: 0 }}
              animate={{ rotate: 360 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
              <Loader2 className="w-4 h-4" />
            </motion.div>
          ) : (
            <motion.div
              key="icon"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            >
              <CheckCircle2 className="w-4 h-4" />
            </motion.div>
          )}
        </AnimatePresence>
        {isLoading ? (isRTL ? 'جاري...' : 'Processing...') : (isRTL ? 'عاد' : 'Returned')}
      </motion.button>

      {/* Scan QR Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleScanReturn}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold shadow-lg shadow-purple-500/30 transition-all"
      >
        <QrCode className="w-4 h-4" />
        {isRTL ? 'مسح' : 'Scan'}
      </motion.button>
    </div>
  );
}
