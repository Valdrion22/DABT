'use client';

import { motion } from 'framer-motion';
import { Camera, X, Settings, Edit } from 'lucide-react';

export type PermissionState = 'requesting' | 'denied' | 'loading' | 'ready' | 'error';

interface CameraPermissionsProps {
  state: PermissionState;
  error?: string;
  onRetry?: () => void;
  onManualInput?: () => void;
  onOpenSettings?: () => void;
}

/**
 * Camera Permission States UI
 * 
 * Handles all camera permission and loading states:
 * - REQUESTING: Asking for permission
 * - DENIED: Permission denied by user
 * - LOADING: Camera initializing
 * - READY: Camera ready (handled by parent)
 * - ERROR: Camera error
 */
export function CameraPermissions({
  state,
  error,
  onRetry,
  onManualInput,
  onOpenSettings,
}: CameraPermissionsProps) {
  if (state === 'ready') {
    return null; // Camera viewport handles this
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-zinc-50 p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="flex max-w-md flex-col items-center text-center"
      >
        {state === 'requesting' && <RequestingState />}
        {state === 'denied' && (
          <DeniedState
            onOpenSettings={onOpenSettings}
            onManualInput={onManualInput}
          />
        )}
        {state === 'loading' && <LoadingState />}
        {state === 'error' && <ErrorState error={error} onRetry={onRetry} />}
      </motion.div>
    </div>
  );
}

function RequestingState() {
  return (
    <>
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="mb-6 rounded-full bg-purple-100 p-6"
      >
        <Camera className="h-12 w-12 text-purple-600" />
      </motion.div>

      <h2 className="mb-2 text-xl font-semibold text-zinc-900" dir="rtl">
        جاري طلب إذن الكاميرا...
      </h2>

      <p className="text-sm text-zinc-600" dir="rtl">
        يرجى السماح بالوصول إلى الكاميرا لمسح البطاقات
      </p>

      <div className="mt-4 flex gap-2">
        <div className="h-2 w-2 animate-bounce rounded-full bg-purple-600" style={{ animationDelay: '0ms' }} />
        <div className="h-2 w-2 animate-bounce rounded-full bg-purple-600" style={{ animationDelay: '150ms' }} />
        <div className="h-2 w-2 animate-bounce rounded-full bg-purple-600" style={{ animationDelay: '300ms' }} />
      </div>
    </>
  );
}

function DeniedState({
  onOpenSettings,
  onManualInput,
}: {
  onOpenSettings?: () => void;
  onManualInput?: () => void;
}) {
  return (
    <>
      <div className="mb-6 rounded-full bg-red-100 p-6">
        <div className="relative">
          <Camera className="h-12 w-12 text-red-600" />
          <div className="absolute inset-0 flex items-center justify-center">
            <X className="h-8 w-8 text-red-600" strokeWidth={3} />
          </div>
        </div>
      </div>

      <h2 className="mb-2 text-xl font-semibold text-zinc-900" dir="rtl">
        يحتاج راصِد إذن الكاميرا
      </h2>

      <p className="mb-6 text-sm text-zinc-600" dir="rtl">
        لمسح بطاقات الطلاب، يجب السماح بالوصول إلى الكاميرا في إعدادات المتصفح
      </p>

      <div className="flex w-full flex-col gap-3">
        {onOpenSettings && (
          <button
            onClick={onOpenSettings}
            className="flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-purple-700"
          >
            <Settings className="h-4 w-4" />
            <span>فتح الإعدادات</span>
          </button>
        )}

        {onManualInput && (
          <button
            onClick={onManualInput}
            className="flex items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-6 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            <Edit className="h-4 w-4" />
            <span>إدخال يدوي</span>
          </button>
        )}
      </div>

      <p className="mt-4 text-xs text-zinc-500" dir="rtl">
        أو اضغط على أيقونة القفل في شريط العنوان لتغيير الأذونات
      </p>
    </>
  );
}

function LoadingState() {
  return (
    <>
      {/* Professional shimmer loading - Duolingo style */}
      <div className="mb-6 h-48 w-full rounded-2xl overflow-hidden relative bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
        
        {/* Camera icon overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-lg">
            <Camera className="w-8 h-8 text-slate-400 animate-pulse" />
          </div>
        </div>
      </div>

      <h2 className="mb-2 text-xl font-semibold text-zinc-900" dir="rtl">
        جاري تحميل الكاميرا...
      </h2>

      <p className="text-sm text-zinc-600" dir="rtl">
        يرجى الانتظار بينما نقوم بتهيئة الكاميرا
      </p>
    </>
  );
}

function ErrorState({
  error,
  onRetry,
}: {
  error?: string;
  onRetry?: () => void;
}) {
  return (
    <>
      <div className="mb-6 rounded-full bg-red-100 p-6">
        <X className="h-12 w-12 text-red-600" />
      </div>

      <h2 className="mb-2 text-xl font-semibold text-zinc-900" dir="rtl">
        تعذّر فتح الكاميرا
      </h2>

      <p className="mb-2 text-sm text-zinc-600" dir="rtl">
        حدث خطأ أثناء محاولة الوصول إلى الكاميرا
      </p>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-3">
          <p className="text-xs text-red-700" dir="ltr">
            {error}
          </p>
        </div>
      )}

      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-lg bg-purple-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-purple-700"
        >
          إعادة المحاولة
        </button>
      )}
    </>
  );
}
