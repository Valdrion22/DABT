'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Printer, Save, RotateCw } from 'lucide-react';
import type { FeedDirection, FaceOrientation, RotationDegrees, CardsPerPage } from '@/lib/print/types';

interface PrinterSettingsProps {
  cardsPerPage: CardsPerPage;
  onCardsPerPageChange: (value: CardsPerPage) => void;
  feedDirection: FeedDirection;
  onFeedDirectionChange: (value: FeedDirection) => void;
  faceOrientation: FaceOrientation;
  onFaceOrientationChange: (value: FaceOrientation) => void;
  rotationDegrees: RotationDegrees;
  onRotationDegreesChange: (value: RotationDegrees) => void;
  language: 'ar' | 'en';
  onSaveProfile?: () => void;
  onPrintTestSheet?: () => void;
}

export function PrinterSettings({
  cardsPerPage,
  onCardsPerPageChange,
  feedDirection,
  onFeedDirectionChange,
  faceOrientation,
  onFaceOrientationChange,
  rotationDegrees,
  onRotationDegreesChange,
  language,
  onSaveProfile,
  onPrintTestSheet,
}: PrinterSettingsProps) {
  const isRTL = language === 'ar';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-2xl font-bold text-slate-900 mb-2">
          {isRTL ? 'إعدادات الطابعة' : 'Printer Settings'}
        </h3>
        <p className="text-slate-600">
          {isRTL
            ? 'اضبط إعدادات الطباعة حسب طابعتك'
            : 'Configure print settings for your printer'}
        </p>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Cards Per Page */}
        <div className="p-6 bg-white rounded-xl border-2 border-slate-200 space-y-3">
          <label className="block text-sm font-bold text-slate-900">
            {isRTL ? 'عدد البطاقات في الصفحة' : 'Cards Per Page'}
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[6, 8].map(count => (
              <button
                key={count}
                onClick={() => onCardsPerPageChange(count as CardsPerPage)}
                className={`
                  p-4 rounded-lg border-2 font-bold transition-all
                  ${
                    cardsPerPage === count
                      ? 'bg-purple-500 border-purple-600 text-white shadow-lg'
                      : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-purple-400'
                  }
                `}
              >
                {count} {isRTL ? 'بطاقات' : 'Cards'}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            {isRTL
              ? cardsPerPage === 8
                ? '8 بطاقات = 4 صفوف × 2 أعمدة (مسافات أصغر)'
                : '6 بطاقات = 3 صفوف × 2 أعمدة (مسافات أكبر)'
              : cardsPerPage === 8
              ? '8 cards = 4 rows × 2 columns (tighter spacing)'
              : '6 cards = 3 rows × 2 columns (wider spacing)'}
          </p>
        </div>

        {/* Feed Direction */}
        <div className="p-6 bg-white rounded-xl border-2 border-slate-200 space-y-3">
          <label className="block text-sm font-bold text-slate-900">
            {isRTL ? 'اتجاه إدخال الورقة' : 'Paper Feed Direction'}
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onFeedDirectionChange('top_to_bottom')}
              className={`
                p-4 rounded-lg border-2 font-medium transition-all text-sm
                ${
                  feedDirection === 'top_to_bottom'
                    ? 'bg-blue-500 border-blue-600 text-white shadow-lg'
                    : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-blue-400'
                }
              `}
            >
              {isRTL ? '⬇️ من الأعلى للأسفل' : '⬇️ Top to Bottom'}
            </button>
            <button
              onClick={() => onFeedDirectionChange('bottom_to_top')}
              className={`
                p-4 rounded-lg border-2 font-medium transition-all text-sm
                ${
                  feedDirection === 'bottom_to_top'
                    ? 'bg-blue-500 border-blue-600 text-white shadow-lg'
                    : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-blue-400'
                }
              `}
            >
              {isRTL ? '⬆️ من الأسفل للأعلى' : '⬆️ Bottom to Top'}
            </button>
          </div>
        </div>

        {/* Face Orientation */}
        <div className="p-6 bg-white rounded-xl border-2 border-slate-200 space-y-3">
          <label className="block text-sm font-bold text-slate-900">
            {isRTL ? 'وضع الوجه المطبوع' : 'Printed Side Orientation'}
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onFaceOrientationChange('face_up')}
              className={`
                p-4 rounded-lg border-2 font-medium transition-all text-sm
                ${
                  faceOrientation === 'face_up'
                    ? 'bg-purple-500 border-purple-600 text-white shadow-lg'
                    : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-purple-400'
                }
              `}
            >
              {isRTL ? '📄 الوجه للأعلى' : '📄 Face Up'}
            </button>
            <button
              onClick={() => onFaceOrientationChange('face_down')}
              className={`
                p-4 rounded-lg border-2 font-medium transition-all text-sm
                ${
                  faceOrientation === 'face_down'
                    ? 'bg-purple-500 border-purple-600 text-white shadow-lg'
                    : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-purple-400'
                }
              `}
            >
              {isRTL ? '📃 الوجه للأسفل' : '📃 Face Down'}
            </button>
          </div>
        </div>

        {/* Rotation */}
        <div className="p-6 bg-white rounded-xl border-2 border-slate-200 space-y-3">
          <label className="block text-sm font-bold text-slate-900">
            {isRTL ? 'تدوير الورقة' : 'Paper Rotation'}
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onRotationDegreesChange(0)}
              className={`
                p-4 rounded-lg border-2 font-medium transition-all text-sm
                ${
                  rotationDegrees === 0
                    ? 'bg-amber-500 border-amber-600 text-white shadow-lg'
                    : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-amber-400'
                }
              `}
            >
              {isRTL ? 'بدون تدوير' : 'No Rotation'}
            </button>
            <button
              onClick={() => onRotationDegreesChange(180)}
              className={`
                p-4 rounded-lg border-2 font-medium transition-all text-sm flex items-center justify-center gap-2
                ${
                  rotationDegrees === 180
                    ? 'bg-amber-500 border-amber-600 text-white shadow-lg'
                    : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-amber-400'
                }
              `}
            >
              <RotateCw className="w-4 h-4" />
              {isRTL ? 'تدوير 180°' : 'Rotate 180°'}
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 flex-wrap">
          {onPrintTestSheet && (
            <Button
              variant="outline"
              onClick={onPrintTestSheet}
              className="flex-1"
            >
              <Printer className="w-4 h-4 mr-2" />
              {isRTL ? 'طباعة ورقة اختبار' : 'Print Test Sheet'}
            </Button>
          )}
          {onSaveProfile && (
            <Button
              onClick={onSaveProfile}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {isRTL ? 'حفظ الإعدادات' : 'Save Settings'}
            </Button>
          )}
        </div>

        {/* Help Text */}
        <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <strong>{isRTL ? '💡 نصيحة:' : '💡 Tip:'}</strong>{' '}
            {isRTL
              ? 'اطبع ورقة اختبار أولاً لمعرفة كيف تتعامل طابعتك مع الورق. ثم اضبط الإعدادات واحفظها.'
              : 'Print a test sheet first to see how your printer handles paper. Then adjust settings and save.'}
          </p>
        </div>
      </div>
    </div>
  );
}
