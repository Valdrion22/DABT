'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import Image from 'next/image';

interface NoAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NoAccountModal({ isOpen, onClose }: NoAccountModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={onClose}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-[2rem] shadow-2xl max-w-md w-full overflow-hidden relative"
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 left-4 z-10 w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>

              {/* Content */}
              <div className="p-8 text-center">
                {/* Illustration Placeholder */}
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="mb-6"
                >
                  <div className="w-48 h-48 mx-auto bg-gradient-to-br from-purple-100 to-indigo-100 rounded-3xl flex items-center justify-center relative overflow-hidden">
                    {/* Decorative elements */}
                    <div className="absolute top-4 right-4 w-16 h-16 bg-purple-200/50 rounded-full blur-xl" />
                    <div className="absolute bottom-4 left-4 w-20 h-20 bg-indigo-200/50 rounded-full blur-xl" />
                    
                    {/* Omani character illustration */}
                    <Image
                      src="/images/omani-character-no-account.png"
                      alt="شخصية عمانية"
                      width={192}
                      height={192}
                      className="relative z-10 object-contain"
                      priority
                    />
                  </div>
                </motion.div>

                {/* Title */}
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-2xl lg:text-3xl font-bold text-gray-900 mb-3"
                >
                  عذراً! لا يمكنك إنشاء حساب
                </motion.h2>

                {/* Description */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="space-y-4 mb-6"
                >
                  <p className="text-base lg:text-lg text-gray-700 leading-relaxed">
                    نظام دابت مخصص للمدارس المسجلة فقط
                  </p>
                  
                  <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-2xl p-5">
                    <p className="text-sm lg:text-base text-gray-800 leading-relaxed">
                      <strong className="font-bold text-purple-700">للحصول على حساب:</strong>
                      <br />
                      يجب أن تكون موظفاً في إحدى المدارس المشتركة في نظام دابت
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-2xl p-5">
                    <p className="text-sm lg:text-base text-gray-800 leading-relaxed">
                      <strong className="font-bold text-blue-700">تواصل معنا:</strong>
                      <br />
                      للاستفسارات حول الاشتراك، يرجى التواصل مع فريق دابت
                    </p>
                  </div>
                </motion.div>

                {/* Action Button */}
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  onClick={onClose}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full text-white py-4 px-6 rounded-[1.25rem] font-bold focus:outline-none focus:ring-4 focus:ring-purple-500/50 transition-all duration-200 shadow-[0_8px_30px_rgba(168,85,247,0.4)] hover:shadow-[0_12px_40px_rgba(168,85,247,0.5)] text-base lg:text-lg relative overflow-hidden group"
                  style={{
                    background: 'linear-gradient(135deg, #a855f7 0%, #9333ea 50%, #7e22ce 100%)',
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-purple-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="relative z-10">فهمت، شكراً</span>
                </motion.button>

                {/* Additional Info */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="mt-4 text-xs text-gray-500"
                >
                  إذا كنت موظفاً في مدرسة مشتركة، تواصل مع إدارة مدرستك
                </motion.p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
