'use client';

import { motion } from 'framer-motion';
import { Heart, Shield, Clock, Calendar, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';

interface HealthCard {
  id: string;
  condition_type: string;
  condition_details?: string;
  allow_early_dismissal: boolean;
  allow_assembly_entry: boolean;
  allow_recess_entry: boolean;
  extra_time_minutes: number;
  min_exit_duration_minutes?: number;
  max_exits_per_day?: number;
  requires_scan_return: boolean;
  expires_at?: string;
  is_active: boolean;
  notes?: string;
}

interface HealthCardDisplayProps {
  healthCards: HealthCard[];
  isRTL?: boolean;
}

const CONDITION_LABELS: Record<string, { ar: string; en: string; color: string; icon: typeof Heart }> = {
  diabetes: {
    ar: 'السكري',
    en: 'Diabetes',
    color: 'from-blue-500 to-cyan-500',
    icon: Heart,
  },
  asthma: {
    ar: 'الربو',
    en: 'Asthma',
    color: 'from-teal-500 to-emerald-500',
    icon: Heart,
  },
  stomach_issues: {
    ar: 'مشاكل معوية',
    en: 'Stomach Issues',
    color: 'from-amber-500 to-orange-500',
    icon: Heart,
  },
  other: {
    ar: 'أخرى',
    en: 'Other',
    color: 'from-purple-500 to-indigo-500',
    icon: Heart,
  },
};

export function HealthCardDisplay({ healthCards, isRTL = true }: HealthCardDisplayProps) {
  if (!healthCards || healthCards.length === 0) {
    return null;
  }

  const activeCards = healthCards.filter((card) => card.is_active);

  if (activeCards.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-100 to-pink-100 flex items-center justify-center">
          <Heart className="w-6 h-6 text-rose-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            {isRTL ? 'البطاقات الصحية' : 'Health Cards'}
          </h3>
          <p className="text-sm text-slate-600">
            {isRTL ? 'تصاريح طبية خاصة' : 'Special medical permissions'}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {activeCards.map((card, index) => {
          const conditionInfo = CONDITION_LABELS[card.condition_type] || CONDITION_LABELS.other;
          const ConditionIcon = conditionInfo.icon;

          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-2xl bg-gradient-to-br from-white to-slate-50 border-2 border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${conditionInfo.color} flex items-center justify-center shadow-lg`}>
                    <ConditionIcon className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-slate-900">
                      {isRTL ? conditionInfo.ar : conditionInfo.en}
                    </h4>
                    {card.condition_details && (
                      <p className="text-sm text-slate-600 mt-0.5">{card.condition_details}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-green-50 border-2 border-green-200">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="text-xs font-bold text-green-700">
                    {isRTL ? 'نشط' : 'Active'}
                  </span>
                </div>
              </div>

              {/* Permissions Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                {/* Early Dismissal */}
                <div className={`p-3 rounded-xl border-2 ${card.allow_early_dismissal ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    {card.allow_early_dismissal ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-slate-400" />
                    )}
                    <span className={`text-xs font-bold ${card.allow_early_dismissal ? 'text-green-700' : 'text-slate-500'}`}>
                      {isRTL ? 'الانصراف المبكر' : 'Early Dismissal'}
                    </span>
                  </div>
                </div>

                {/* Assembly Entry */}
                <div className={`p-3 rounded-xl border-2 ${card.allow_assembly_entry ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    {card.allow_assembly_entry ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-slate-400" />
                    )}
                    <span className={`text-xs font-bold ${card.allow_assembly_entry ? 'text-green-700' : 'text-slate-500'}`}>
                      {isRTL ? 'دخول الطابور' : 'Assembly Entry'}
                    </span>
                  </div>
                </div>

                {/* Recess Entry */}
                <div className={`p-3 rounded-xl border-2 ${card.allow_recess_entry ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    {card.allow_recess_entry ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-slate-400" />
                    )}
                    <span className={`text-xs font-bold ${card.allow_recess_entry ? 'text-green-700' : 'text-slate-500'}`}>
                      {isRTL ? 'دخول الفسحة' : 'Recess Entry'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Exit Rules */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                {/* Extra Time */}
                {card.extra_time_minutes > 0 && (
                  <div className="p-3 rounded-xl bg-blue-50 border-2 border-blue-200">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <span className="text-xs font-bold text-blue-700">
                        {isRTL ? 'وقت إضافي' : 'Extra Time'}
                      </span>
                    </div>
                    <p className="text-lg font-bold text-blue-900">
                      +{card.extra_time_minutes} {isRTL ? 'دقيقة' : 'min'}
                    </p>
                  </div>
                )}

                {/* Min Duration */}
                {card.min_exit_duration_minutes && (
                  <div className="p-3 rounded-xl bg-purple-50 border-2 border-purple-200">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-4 h-4 text-purple-600" />
                      <span className="text-xs font-bold text-purple-700">
                        {isRTL ? 'الحد الأدنى للمدة' : 'Min Duration'}
                      </span>
                    </div>
                    <p className="text-lg font-bold text-purple-900">
                      {card.min_exit_duration_minutes} {isRTL ? 'دقيقة' : 'min'}
                    </p>
                  </div>
                )}

                {/* Max Exits Per Day */}
                {card.max_exits_per_day && (
                  <div className="p-3 rounded-xl bg-amber-50 border-2 border-amber-200">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                      <span className="text-xs font-bold text-amber-700">
                        {isRTL ? 'الحد الأقصى يومياً' : 'Max Per Day'}
                      </span>
                    </div>
                    <p className="text-lg font-bold text-amber-900">
                      {card.max_exits_per_day} {isRTL ? 'خروج' : 'exits'}
                    </p>
                  </div>
                )}

                {/* Scan Requirement */}
                <div className={`p-3 rounded-xl border-2 ${!card.requires_scan_return ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <Shield className="w-4 h-4 text-slate-600" />
                    <span className="text-xs font-bold text-slate-700">
                      {isRTL ? 'مسح QR' : 'QR Scan'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {card.requires_scan_return 
                      ? (isRTL ? 'مطلوب' : 'Required')
                      : (isRTL ? 'اختياري' : 'Optional')
                    }
                  </p>
                </div>
              </div>

              {/* Expiry */}
              {card.expires_at && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border-2 border-slate-200">
                  <Calendar className="w-4 h-4 text-slate-600" />
                  <span className="text-xs font-bold text-slate-600">
                    {isRTL ? 'تنتهي في:' : 'Expires:'}
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {new Date(card.expires_at).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              )}

              {/* Notes */}
              {card.notes && (
                <div className="mt-4 p-3 rounded-xl bg-blue-50 border-2 border-blue-200">
                  <p className="text-xs font-bold text-blue-700 mb-1">
                    {isRTL ? 'ملاحظات:' : 'Notes:'}
                  </p>
                  <p className="text-sm text-blue-900 leading-relaxed">{card.notes}</p>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
