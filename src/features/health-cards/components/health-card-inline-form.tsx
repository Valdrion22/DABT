'use client';

import { useState, useTransition, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  Clock,
  Shield,
  CalendarDays,
  Infinity as InfinityIcon,
  Check,
  Sparkles,
  Settings2,
  AlertCircle,
  Save,
  X,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import {
  createHealthCard,
  type HealthCardCreateInput,
} from '@/lib/api/server/mutations/student-affairs';
import type { HealthCardTemplateRow } from '@/lib/api/server/queries/student-affairs';

interface Permissions {
  allow_early_dismissal: boolean;
  allow_assembly_entry: boolean;
  allow_recess_entry: boolean;
  extra_time_minutes: number;
  min_exit_duration_minutes: number;
  max_exits_per_day: number | null;
  requires_scan_return: boolean;
}

interface HealthCardInlineFormProps {
  studentId: number;
  studentName: string;
  templates: HealthCardTemplateRow[];
  onCreated?: () => void;
  onCancel?: () => void;
}

type DurationType = 'temporary' | 'yearly' | 'permanent';

const DEFAULT_PERMISSIONS: Permissions = {
  allow_early_dismissal: false,
  allow_assembly_entry: false,
  allow_recess_entry: false,
  extra_time_minutes: 0,
  min_exit_duration_minutes: 5,
  max_exits_per_day: null,
  requires_scan_return: true,
};

const DURATION_PRESET_DAYS: Record<DurationType, number | null> = {
  temporary: 7,
  yearly: null,
  permanent: null,
};

function calculateExpiry(duration: DurationType, customDays?: number) {
  const now = new Date();
  if (duration === 'permanent') return null;
  if (duration === 'yearly') {
    const yr = now.getFullYear();
    const end = new Date(yr, 5, 30);
    if (now > end) end.setFullYear(yr + 1);
    return end.toISOString();
  }
  const days = customDays ?? DURATION_PRESET_DAYS.temporary ?? 7;
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

const PRIVILEGE_KEYS = [
  {
    key: 'allow_early_dismissal' as const,
    icon: '🚪',
    titleAr: 'الانصراف المبكر',
    titleEn: 'Early Dismissal',
    descAr: 'يستطيع الانصراف قبل نهاية اليوم الدراسي',
    descEn: 'Can leave before end of school day',
  },
  {
    key: 'allow_assembly_entry' as const,
    icon: '🚶',
    titleAr: 'الدخول أثناء الطابور',
    titleEn: 'Skip Assembly',
    descAr: 'يستطيع دخول المبنى أثناء الطابور الصباحي',
    descEn: 'Can enter the building during morning assembly',
  },
  {
    key: 'allow_recess_entry' as const,
    icon: '🏫',
    titleAr: 'الدخول أثناء الفسحة',
    titleEn: 'Skip Recess',
    descAr: 'يستطيع البقاء داخل المبنى أثناء الفسحة',
    descEn: 'Can stay inside during recess',
  },
  {
    key: 'requires_scan_return' as const,
    icon: '📱',
    titleAr: 'مسح QR عند العودة',
    titleEn: 'QR Scan on Return',
    descAr: 'يجب مسح بطاقة QR عند العودة من الخروج',
    descEn: 'Must scan QR card when returning from an exit',
  },
];

export function HealthCardInlineForm({
  studentId,
  studentName,
  templates,
  onCreated,
  onCancel,
}: HealthCardInlineFormProps) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [templateKey, setTemplateKey] = useState<string | null>(null);
  const [durationType, setDurationType] = useState<DurationType>('temporary');
  const [tempDays, setTempDays] = useState(7);
  const [permissions, setPermissions] = useState<Permissions>(DEFAULT_PERMISSIONS);
  const [conditionDetails, setConditionDetails] = useState('');
  const [notes, setNotes] = useState('');

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.template_key === templateKey) ?? null,
    [templates, templateKey]
  );

  const expiryISO = useMemo(
    () => calculateExpiry(durationType, tempDays),
    [durationType, tempDays]
  );

  const expiryLabel = useMemo(() => {
    if (durationType === 'permanent')
      return isRTL ? 'دائم — لا تنتهي' : 'Permanent — never expires';
    if (durationType === 'yearly')
      return isRTL
        ? 'سنوي — تنتهي نهاية العام الدراسي'
        : 'Yearly — expires end of school year';
    return isRTL
      ? `مؤقت — تنتهي بعد ${tempDays} يوم`
      : `Temporary — expires in ${tempDays} day${tempDays === 1 ? '' : 's'}`;
  }, [durationType, tempDays, isRTL]);

  const applyTemplate = (tpl: HealthCardTemplateRow) => {
    setTemplateKey(tpl.template_key);
    const next = (tpl.card_type as DurationType) ?? 'temporary';
    setDurationType(next);
    setPermissions({
      allow_early_dismissal: !!tpl.allow_early_dismissal,
      allow_assembly_entry: !!tpl.allow_assembly_entry,
      allow_recess_entry: !!tpl.allow_recess_entry,
      extra_time_minutes: tpl.extra_time_minutes ?? 0,
      min_exit_duration_minutes: tpl.min_exit_duration_minutes ?? 5,
      max_exits_per_day: null,
      requires_scan_return: tpl.requires_scan_return ?? true,
    });
    setStep(2);
  };

  const startBlank = () => {
    setTemplateKey(null);
    setDurationType('temporary');
    setPermissions(DEFAULT_PERMISSIONS);
    setStep(2);
  };

  const handleSubmit = () => {
    setError(null);
    const payload: HealthCardCreateInput = {
      student_id: studentId,
      template_key: templateKey,
      condition_type: selectedTemplate?.template_key ?? 'other',
      condition_details: conditionDetails.trim() || null,
      duration_type: durationType,
      expires_at: expiryISO,
      allow_early_dismissal: permissions.allow_early_dismissal,
      allow_assembly_entry: permissions.allow_assembly_entry,
      allow_recess_entry: permissions.allow_recess_entry,
      extra_time_minutes: permissions.extra_time_minutes,
      min_exit_duration_minutes: permissions.min_exit_duration_minutes,
      max_exits_per_day: permissions.max_exits_per_day,
      requires_scan_return: permissions.requires_scan_return,
      visibility_level: 'permissions_only',
      notes: notes.trim() || null,
    };

    startTransition(async () => {
      const res = await createHealthCard(payload);
      if (!res.success) {
        setError(res.error || 'Failed to create card');
        return;
      }
      onCreated?.();
    });
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="relative px-6 py-5 bg-gradient-to-br from-rose-500 via-pink-500 to-purple-600 text-white">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center ring-1 ring-white/20">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">
                {isRTL ? 'إنشاء بطاقة صحية' : 'Create Health Card'}
              </h2>
              <p className="text-sm text-white/85">{studentName}</p>
            </div>
          </div>
          {onCancel && (
            <button
              onClick={onCancel}
              className="rounded-full w-9 h-9 flex items-center justify-center bg-white/15 hover:bg-white/25 transition-colors"
              aria-label="cancel"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Stepper */}
        <ol className="mt-5 grid grid-cols-4 gap-2">
          {[
            { n: 1, ar: 'النوع', en: 'Type' },
            { n: 2, ar: 'المدة', en: 'Duration' },
            { n: 3, ar: 'الصلاحيات', en: 'Privileges' },
            { n: 4, ar: 'مراجعة', en: 'Review' },
          ].map((s) => {
            const active = step === s.n;
            const done = step > s.n;
            return (
              <li
                key={s.n}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-white text-purple-700 shadow'
                    : done
                    ? 'bg-white/25 text-white'
                    : 'bg-white/10 text-white/70'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                    active
                      ? 'bg-purple-700 text-white'
                      : done
                      ? 'bg-white/40 text-white'
                      : 'bg-white/20 text-white/80'
                  }`}
                >
                  {done ? <Check className="w-3 h-3" /> : s.n}
                </span>
                {isRTL ? s.ar : s.en}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Body */}
      <div className="p-6 sm:p-8">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.section
              key="step1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <header>
                <h3 className="text-lg font-bold text-slate-900">
                  {isRTL ? 'اختر حالة جاهزة' : 'Pick a preset condition'}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {isRTL
                    ? 'كل حالة لها مدة وصلاحيات افتراضية تستطيع تعديلها لاحقاً.'
                    : 'Each preset auto-fills duration and privileges. You can tweak them in the next steps.'}
                </p>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {templates.map((tpl) => {
                  const dur = (tpl.card_type as DurationType) ?? 'temporary';
                  const badge = durationBadge(dur, isRTL);
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className="group text-left rounded-2xl border-2 border-slate-200 bg-white p-4 hover:border-purple-400 hover:shadow-lg transition-all"
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="text-3xl leading-none">{tpl.icon || '💊'}</div>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${badge.classes}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <div className="font-bold text-slate-900">
                        {isRTL ? tpl.name_ar : tpl.name_en}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                        {isRTL ? tpl.description_ar : tpl.description_en}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                        {tpl.allow_early_dismissal && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                            {isRTL ? '✓ انصراف' : '✓ Dismissal'}
                          </span>
                        )}
                        {tpl.requires_scan_return && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                            {isRTL ? '📱 مسح' : '📱 Scan'}
                          </span>
                        )}
                        {(tpl.extra_time_minutes ?? 0) > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                            +{tpl.extra_time_minutes}m
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={startBlank}
                  className="group rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-left hover:border-purple-400 hover:bg-white transition-all"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
                      {isRTL ? 'مخصص' : 'Custom'}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900">
                    {isRTL ? 'بدون قالب' : 'Start from blank'}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {isRTL
                      ? 'اضبط المدة والصلاحيات يدوياً'
                      : 'Set duration and privileges manually'}
                  </p>
                </button>
              </div>
            </motion.section>
          )}

          {step === 2 && (
            <motion.section
              key="step2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <header>
                <h3 className="text-lg font-bold text-slate-900">
                  {isRTL ? 'مدة البطاقة' : 'Card duration'}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {isRTL
                    ? 'حدّد ما إذا كانت البطاقة مؤقتة أو دائمة. هذا يظهر بوضوح على البطاقة نفسها.'
                    : 'Pick temporary or permanent. This shows clearly on the card itself.'}
                </p>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <DurationCard
                  active={durationType === 'temporary'}
                  onClick={() => setDurationType('temporary')}
                  icon={<Clock className="w-5 h-5" />}
                  title={isRTL ? 'مؤقت' : 'Temporary'}
                  badge={isRTL ? 'مؤقت' : 'TEMPORARY'}
                  badgeClasses="bg-amber-100 text-amber-800"
                  desc={isRTL ? 'تنتهي بعد فترة قصيرة' : 'Expires after a short period'}
                />
                <DurationCard
                  active={durationType === 'yearly'}
                  onClick={() => setDurationType('yearly')}
                  icon={<CalendarDays className="w-5 h-5" />}
                  title={isRTL ? 'سنوي' : 'Yearly'}
                  badge={isRTL ? 'سنوي' : 'YEARLY'}
                  badgeClasses="bg-blue-100 text-blue-800"
                  desc={isRTL ? 'حتى نهاية العام الدراسي' : 'Until end of school year'}
                />
                <DurationCard
                  active={durationType === 'permanent'}
                  onClick={() => setDurationType('permanent')}
                  icon={<InfinityIcon className="w-5 h-5" />}
                  title={isRTL ? 'دائم' : 'Permanent'}
                  badge={isRTL ? 'دائم' : 'PERMANENT'}
                  badgeClasses="bg-emerald-100 text-emerald-800"
                  desc={isRTL ? 'حالة طبية ثابتة' : 'Chronic medical condition'}
                />
              </div>

              {durationType === 'temporary' && (
                <div className="rounded-2xl bg-amber-50/60 border border-amber-200 p-4">
                  <label className="text-sm font-semibold text-amber-900 flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4" />
                    {isRTL ? 'عدد أيام الصلاحية' : 'Validity in days'}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {[1, 3, 7, 14, 30].map((d) => (
                      <button
                        type="button"
                        key={d}
                        onClick={() => setTempDays(d)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                          tempDays === d
                            ? 'bg-amber-600 text-white shadow'
                            : 'bg-white text-amber-800 border border-amber-200 hover:border-amber-400'
                        }`}
                      >
                        {d} {isRTL ? 'يوم' : d === 1 ? 'day' : 'days'}
                      </button>
                    ))}
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={tempDays}
                      onChange={(e) =>
                        setTempDays(Math.max(1, Math.min(365, Number(e.target.value) || 1)))
                      }
                      className="w-24 px-3 py-2 rounded-xl border border-amber-200 bg-white text-sm font-bold text-amber-900"
                    />
                  </div>
                </div>
              )}

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center gap-3">
                <CalendarDays className="w-5 h-5 text-slate-500" />
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                    {isRTL ? 'الصلاحية' : 'Validity'}
                  </p>
                  <p className="text-sm font-bold text-slate-900">{expiryLabel}</p>
                </div>
              </div>
            </motion.section>
          )}

          {step === 3 && (
            <motion.section
              key="step3"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <header className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {isRTL ? 'صلاحيات البطاقة' : 'Card privileges'}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    {isRTL
                      ? 'كل صلاحية مشروحة بوضوح. التغييرات هنا تطبَّق على هذه البطاقة فقط.'
                      : 'Every privilege is explained below. Changes apply only to this card.'}
                  </p>
                </div>
                {selectedTemplate && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-purple-100 text-purple-800 inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    {isRTL ? 'من القالب' : 'From preset'}
                  </span>
                )}
              </header>

              <div className="space-y-2">
                {PRIVILEGE_KEYS.map((p) => {
                  const value = permissions[p.key];
                  return (
                    <button
                      type="button"
                      key={p.key}
                      onClick={() =>
                        setPermissions({ ...permissions, [p.key]: !value })
                      }
                      className={`w-full text-left p-4 rounded-2xl border-2 flex items-center gap-4 transition-all ${
                        value
                          ? 'border-emerald-400 bg-emerald-50/70'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-2xl">{p.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-slate-900">
                          {isRTL ? p.titleAr : p.titleEn}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {isRTL ? p.descAr : p.descEn}
                        </div>
                      </div>
                      <div
                        className={`shrink-0 w-12 h-7 rounded-full p-0.5 transition-all ${
                          value ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full bg-white shadow transform transition-transform ${
                            value
                              ? isRTL
                                ? '-translate-x-5'
                                : 'translate-x-5'
                              : ''
                          }`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <NumField
                  label={isRTL ? 'وقت إضافي (دقائق)' : 'Extra time (minutes)'}
                  value={permissions.extra_time_minutes}
                  onChange={(v) =>
                    setPermissions({ ...permissions, extra_time_minutes: v ?? 0 })
                  }
                  min={0}
                  max={30}
                />
                <NumField
                  label={isRTL ? 'الحد الأدنى للمدة (د)' : 'Min duration (min)'}
                  value={permissions.min_exit_duration_minutes}
                  onChange={(v) =>
                    setPermissions({
                      ...permissions,
                      min_exit_duration_minutes: v ?? 5,
                    })
                  }
                  min={1}
                  max={60}
                />
                <NumField
                  label={isRTL ? 'حد أقصى يومياً' : 'Max per day'}
                  value={permissions.max_exits_per_day ?? null}
                  onChange={(v) =>
                    setPermissions({
                      ...permissions,
                      max_exits_per_day: v,
                    })
                  }
                  min={1}
                  max={20}
                  nullable
                  placeholder={isRTL ? 'غير محدود' : 'Unlimited'}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  {isRTL ? 'تفاصيل الحالة (اختياري)' : 'Condition details (optional)'}
                </label>
                <textarea
                  rows={2}
                  value={conditionDetails}
                  onChange={(e) => setConditionDetails(e.target.value)}
                  placeholder={
                    isRTL
                      ? 'مثلاً: نوع 1، يحتاج إلى متابعة كل ساعتين'
                      : 'e.g. Type 1, needs check-in every 2 hours'
                  }
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none resize-none text-sm"
                />
              </div>
            </motion.section>
          )}

          {step === 4 && (
            <motion.section
              key="step4"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <header>
                <h3 className="text-lg font-bold text-slate-900">
                  {isRTL ? 'مراجعة وإنشاء' : 'Review & create'}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {isRTL
                    ? 'تأكد أن الصلاحيات صحيحة قبل الحفظ.'
                    : 'Double-check the privileges before saving.'}
                </p>
              </header>

              <div className="rounded-3xl border-2 border-slate-200 overflow-hidden">
                <div
                  className={`p-5 ${
                    durationType === 'permanent'
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                      : durationType === 'yearly'
                      ? 'bg-gradient-to-br from-blue-500 to-indigo-600'
                      : 'bg-gradient-to-br from-amber-500 to-orange-600'
                  } text-white`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-80">
                        {isRTL ? 'بطاقة صحية' : 'Health Card'}
                      </p>
                      <h4 className="text-xl font-bold mt-1">{studentName}</h4>
                      <p className="text-sm opacity-90 mt-0.5">
                        {selectedTemplate
                          ? isRTL
                            ? selectedTemplate.name_ar
                            : selectedTemplate.name_en
                          : isRTL
                          ? 'حالة مخصصة'
                          : 'Custom condition'}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm">
                      {durationType === 'permanent'
                        ? isRTL
                          ? 'دائم'
                          : 'PERMANENT'
                        : durationType === 'yearly'
                        ? isRTL
                          ? 'سنوي'
                          : 'YEARLY'
                        : isRTL
                        ? 'مؤقت'
                        : 'TEMPORARY'}
                    </span>
                  </div>
                  <p className="text-xs mt-3 opacity-90">{expiryLabel}</p>
                </div>

                <div className="p-5 space-y-3 bg-white">
                  {PRIVILEGE_KEYS.map((p) => (
                    <div
                      key={p.key}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="flex items-center gap-2 text-slate-700">
                        <span>{p.icon}</span>
                        <span className="font-semibold">
                          {isRTL ? p.titleAr : p.titleEn}
                        </span>
                      </span>
                      {permissions[p.key] ? (
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" />
                          {isRTL ? 'مسموح' : 'Allowed'}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">
                          {isRTL ? 'غير مفعّل' : 'Off'}
                        </span>
                      )}
                    </div>
                  ))}
                  <div className="border-t border-slate-100 pt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <Stat
                      label={isRTL ? 'وقت إضافي' : 'Extra time'}
                      value={`+${permissions.extra_time_minutes}m`}
                    />
                    <Stat
                      label={isRTL ? 'الحد الأدنى' : 'Min duration'}
                      value={`${permissions.min_exit_duration_minutes}m`}
                    />
                    <Stat
                      label={isRTL ? 'حد يومي' : 'Daily cap'}
                      value={
                        permissions.max_exits_per_day
                          ? String(permissions.max_exits_per_day)
                          : isRTL
                          ? 'غير محدود'
                          : '∞'
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  {isRTL ? 'ملاحظات للمعلمين (اختياري)' : 'Teacher notes (optional)'}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none resize-none text-sm"
                  placeholder={
                    isRTL
                      ? 'تنبيه/تعليمات إضافية للمعلمين أو الإدارة'
                      : 'Notes or instructions for teachers / admin'
                  }
                />
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 flex items-center gap-2 text-sm text-rose-700">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (step === 1 && onCancel) onCancel();
            else setStep(((step - 1) || 1) as 1 | 2 | 3 | 4);
          }}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
        >
          {step === 1
            ? isRTL
              ? 'إلغاء'
              : 'Cancel'
            : isRTL
            ? 'السابق'
            : 'Back'}
        </button>

        <div className="flex items-center gap-2">
          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((step + 1) as 1 | 2 | 3 | 4)}
              disabled={step === 1 && !templateKey && !pending}
              className="px-5 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
            >
              <Settings2 className="w-4 h-4" />
              {isRTL ? 'التالي' : 'Continue'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={pending}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2 shadow"
            >
              <Save className="w-4 h-4" />
              {pending
                ? isRTL
                  ? 'جاري الحفظ...'
                  : 'Saving...'
                : isRTL
                ? 'إنشاء البطاقة'
                : 'Create card'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function durationBadge(d: DurationType, isRTL: boolean) {
  if (d === 'permanent')
    return {
      label: isRTL ? 'دائم' : 'PERMANENT',
      classes: 'bg-emerald-100 text-emerald-800',
    };
  if (d === 'yearly')
    return {
      label: isRTL ? 'سنوي' : 'YEARLY',
      classes: 'bg-blue-100 text-blue-800',
    };
  return {
    label: isRTL ? 'مؤقت' : 'TEMPORARY',
    classes: 'bg-amber-100 text-amber-800',
  };
}

function DurationCard({
  active,
  onClick,
  icon,
  title,
  desc,
  badge,
  badgeClasses,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  desc: string;
  badge: string;
  badgeClasses: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left p-4 rounded-2xl border-2 transition-all ${
        active
          ? 'border-purple-500 bg-purple-50 shadow-md'
          : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
            active ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          {icon}
        </div>
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${badgeClasses}`}
        >
          {badge}
        </span>
      </div>
      <div className="font-bold text-slate-900">{title}</div>
      <p className="text-xs text-slate-600 mt-1">{desc}</p>
    </button>
  );
}

function NumField({
  label,
  value,
  onChange,
  min,
  max,
  nullable = false,
  placeholder,
}: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  min?: number;
  max?: number;
  nullable?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
        {label}
      </span>
      <input
        type="number"
        min={min}
        max={max}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === '' && nullable) {
            onChange(null);
            return;
          }
          const n = Number(raw);
          if (Number.isNaN(n)) return;
          if (min !== undefined && n < min) return onChange(min);
          if (max !== undefined && n > max) return onChange(max);
          onChange(n);
        }}
        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-center font-bold text-slate-900 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none"
      />
    </label>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200 py-2 px-2">
      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
        {label}
      </p>
      <p className="text-sm font-bold text-slate-900">{value}</p>
    </div>
  );
}
