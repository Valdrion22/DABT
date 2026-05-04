'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, AlertTriangle, Info, XCircle } from 'lucide-react';
import { QRError, getQRErrorMessage, getQRErrorType } from '@/lib/scanner/qr-validation';

interface QRErrorHandlerProps {
  error: QRError | null;
  qrData?: string;
  onReportCard?: () => void;
  onIssueNewCard?: () => void;
  onDismiss?: () => void;
}

/**
 * QR Error Handler
 * 
 * Displays appropriate error UI for different QR validation failures:
 * - Unknown student: Red capsule with report button
 * - Non-RASID QR: Gray capsule (informational)
 * - Expired card: Orange capsule with issue new card button
 * - Invalid HMAC: Red capsule with security warning
 */
export function QRErrorHandler({
  error,
  qrData,
  onReportCard,
  onIssueNewCard,
  onDismiss,
}: QRErrorHandlerProps) {
  if (!error) return null;

  const message = getQRErrorMessage(error, qrData);
  const _type = getQRErrorType(error);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4">
      <AnimatePresence>
        <motion.div
          key={error}
          initial={{ opacity: 0, y: -20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="pointer-events-auto w-full max-w-md"
        >
          {error === 'unknown_student' && (
            <UnknownStudentError
              message={message}
              qrData={qrData}
              onReport={onReportCard}
              onDismiss={onDismiss}
            />
          )}

          {error === 'non_rasid_qr' && (
            <NonRasidError message={message} onDismiss={onDismiss} />
          )}

          {error === 'expired_card' && (
            <ExpiredCardError
              message={message}
              onIssueNew={onIssueNewCard}
              onDismiss={onDismiss}
            />
          )}

          {error === 'invalid_hmac' && (
            <InvalidHMACError message={message} onDismiss={onDismiss} />
          )}

          {error === 'invalid_format' && (
            <InvalidFormatError message={message} onDismiss={onDismiss} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function UnknownStudentError({
  message,
  qrData,
  onReport,
  onDismiss,
}: {
  message: string;
  qrData?: string;
  onReport?: () => void;
  onDismiss?: () => void;
}) {
  return (
    <div className="rounded-2xl bg-red-500 p-4 text-white shadow-xl">
      <div className="flex items-start gap-3">
        <XCircle className="h-6 w-6 flex-shrink-0" />
        
        <div className="flex-1">
          <p className="font-semibold" dir="rtl">
            {message}
          </p>
          
          {qrData && (
            <p className="mt-1 text-sm opacity-90" dir="ltr">
              {qrData}
            </p>
          )}

          {onReport && (
            <button
              onClick={onReport}
              className="mt-3 rounded-lg bg-white/20 px-4 py-2 text-sm font-medium backdrop-blur-sm transition-colors hover:bg-white/30"
            >
              الإبلاغ عن بطاقة غير صحيحة
            </button>
          )}
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            className="flex-shrink-0 rounded-full p-1 transition-colors hover:bg-white/20"
          >
            <XCircle className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}

function NonRasidError({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss?: () => void;
}) {
  return (
    <div className="rounded-2xl bg-zinc-500 p-4 text-white shadow-xl">
      <div className="flex items-start gap-3">
        <Info className="h-6 w-6 flex-shrink-0" />
        
        <div className="flex-1">
          <p className="font-medium" dir="rtl">
            {message}
          </p>
          <p className="mt-1 text-sm opacity-80" dir="rtl">
            يرجى مسح بطاقة راصِد فقط
          </p>
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            className="flex-shrink-0 rounded-full p-1 transition-colors hover:bg-white/20"
          >
            <XCircle className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}

function ExpiredCardError({
  message,
  onIssueNew,
  onDismiss,
}: {
  message: string;
  onIssueNew?: () => void;
  onDismiss?: () => void;
}) {
  return (
    <div className="rounded-2xl bg-orange-500 p-4 text-white shadow-xl">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-6 w-6 flex-shrink-0" />
        
        <div className="flex-1">
          <p className="font-semibold" dir="rtl">
            {message}
          </p>
          
          <p className="mt-1 text-sm opacity-90" dir="rtl">
            يحتاج الطالب إلى بطاقة جديدة
          </p>

          {onIssueNew && (
            <button
              onClick={onIssueNew}
              className="mt-3 rounded-lg bg-white/20 px-4 py-2 text-sm font-medium backdrop-blur-sm transition-colors hover:bg-white/30"
            >
              إصدار بطاقة جديدة
            </button>
          )}
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            className="flex-shrink-0 rounded-full p-1 transition-colors hover:bg-white/20"
          >
            <XCircle className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}

function InvalidHMACError({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss?: () => void;
}) {
  return (
    <div className="rounded-2xl bg-red-600 p-4 text-white shadow-xl">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-6 w-6 flex-shrink-0 animate-pulse" />
        
        <div className="flex-1">
          <p className="font-bold" dir="rtl">
            {message}
          </p>
          
          <p className="mt-1 text-sm opacity-90" dir="rtl">
            تحذير أمني: تم اكتشاف بطاقة مزورة
          </p>

          <div className="mt-3 rounded-lg bg-white/10 p-2">
            <p className="text-xs opacity-80" dir="rtl">
              تم تسجيل هذا الحدث للمراجعة الأمنية
            </p>
          </div>
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            className="flex-shrink-0 rounded-full p-1 transition-colors hover:bg-white/20"
          >
            <XCircle className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}

function InvalidFormatError({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss?: () => void;
}) {
  return (
    <div className="rounded-2xl bg-red-500 p-4 text-white shadow-xl">
      <div className="flex items-start gap-3">
        <XCircle className="h-6 w-6 flex-shrink-0" />
        
        <div className="flex-1">
          <p className="font-semibold" dir="rtl">
            {message}
          </p>
          
          <p className="mt-1 text-sm opacity-90" dir="rtl">
            تنسيق رمز QR غير صحيح
          </p>
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            className="flex-shrink-0 rounded-full p-1 transition-colors hover:bg-white/20"
          >
            <XCircle className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
