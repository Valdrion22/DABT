'use client';

import { useMemo, useState, useTransition } from 'react';
import { AlertCircle, Check, Save, X } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import {
  createHealthCard,
  type HealthCardCreateInput,
} from '@/lib/api/server/mutations/student-affairs';
import { createClient } from '@/lib/supabase/client';
import { useQuery } from '@tanstack/react-query';
import type { HealthCardTemplateRow } from '@/lib/api/server/queries/student-affairs';

interface HealthCardInlineFormProps {
  studentId: string;
  studentName: string;
  templates: HealthCardTemplateRow[];
  onCreated?: () => void;
  onCancel?: () => void;
}

type CardType = 'permanent' | 'temporary' | 'annual';
type Step = 2 | 3 | 4 | 5 | 6;

interface PracticalPermissions {
  allow_multiple_exits_without_misuse_flag: boolean;
  allow_bathroom_any_time: boolean;
  allow_two_extra_bathroom_exits: boolean;
  allow_early_building_entry: boolean;
  allow_leave_5_min_before_recess: boolean;
  allow_leave_5_min_before_school_end: boolean;
}

const defaultPracticalPermissions: PracticalPermissions = {
  allow_multiple_exits_without_misuse_flag: false,
  allow_bathroom_any_time: false,
  allow_two_extra_bathroom_exits: false,
  allow_early_building_entry: false,
  allow_leave_5_min_before_recess: false,
  allow_leave_5_min_before_school_end: false,
};

const permissionDefs = [
  {
    key: 'allow_multiple_exits_without_misuse_flag' as const,
    ar: 'السماح بخروجات متعددة بدون اعتبارها إساءة استخدام',
    en: 'Allow multiple exits without misuse flag',
  },
  {
    key: 'allow_bathroom_any_time' as const,
    ar: 'السماح بدخول دورة المياه في أي وقت',
    en: 'Allow bathroom access at any time',
  },
  {
    key: 'allow_two_extra_bathroom_exits' as const,
    ar: 'السماح بخروجين إضافيين لدورة المياه',
    en: 'Allow two extra bathroom exits',
  },
  {
    key: 'allow_early_building_entry' as const,
    ar: 'السماح بالدخول المبكر للمبنى صباحاً',
    en: 'Allow early building entry in the morning',
  },
  {
    key: 'allow_leave_5_min_before_recess' as const,
    ar: 'السماح بالخروج قبل الفسحة بخمس دقائق',
    en: 'Allow leaving class 5 minutes before recess',
  },
  {
    key: 'allow_leave_5_min_before_school_end' as const,
    ar: 'السماح بالخروج قبل نهاية اليوم بخمس دقائق',
    en: 'Allow leaving class 5 minutes before school end',
  },
];

export function HealthCardInlineForm({
  studentId,
  studentName,
  onCreated,
  onCancel,
}: HealthCardInlineFormProps) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';
  const [pending, startTransition] = useTransition();

  const [step, setStep] = useState<Step>(2);
  const [error, setError] = useState<string | null>(null);
  const [cardType, setCardType] = useState<CardType>('temporary');
  const [startDate, setStartDate] = useState('');
  const [permissions, setPermissions] = useState<PracticalPermissions>(
    defaultPracticalPermissions
  );
  const [teacherVisibleNote, setTeacherVisibleNote] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [emergencyInstruction, setEmergencyInstruction] = useState('');
  const [endDate, setEndDate] = useState('');
  const [existingHandling, setExistingHandling] = useState<'block' | 'replace'>('block');

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const { data: activeCards = [] } = useQuery({
    queryKey: ['health-card-active-warning', studentId],
    queryFn: async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('health_cards')
        .select('id, card_type, duration_type, expires_at, is_active')
        .eq('student_id', studentId)
        .eq('is_active', true)
        .limit(5);
      return data ?? [];
    },
    enabled: !!studentId,
  });

  const hasActiveCard = activeCards.length > 0;

  const teacherViewSummary = useMemo(() => {
    const enabled = permissionDefs.filter((p) => permissions[p.key]);
    const labels = enabled.map((p) => (isRTL ? p.ar : p.en));
    return labels;
  }, [permissions, isRTL]);

  const canContinueFromType =
    cardType !== 'temporary' || (startDate.length > 0 && endDate.length > 0);
  const tempDatesValid =
    cardType !== 'temporary' ||
    (startDate.length > 0 && endDate.length > 0 && endDate >= startDate);

  function mapError(msg: string) {
    if (msg === 'ACTIVE_CARD_EXISTS') {
      return isRTL
        ? 'يوجد بطاقة صحية نشطة بالفعل. اختر "استبدال" أو قم بأرشفة البطاقة الحالية.'
        : 'An active health card already exists. Choose "Replace" or archive the current card.';
    }
    if (msg === 'TEMPORARY_DATES_REQUIRED') {
      return isRTL
        ? 'البطاقة المؤقتة تحتاج تاريخ بداية ونهاية.'
        : 'Temporary card requires start and end dates.';
    }
    if (msg === 'TEMPORARY_END_BEFORE_START') {
      return isRTL
        ? 'تاريخ النهاية يجب أن يكون بعد أو يساوي تاريخ البداية.'
        : 'End date must be after or equal to start date.';
    }
    return msg;
  }

  function buildPayload(): HealthCardCreateInput {
    // Map practical permissions to legacy fields still used by exits/scanner
    const allowEarlyDismissal = permissions.allow_leave_5_min_before_school_end;
    const allowAssemblyEntry = permissions.allow_early_building_entry;
    const allowRecessEntry = permissions.allow_leave_5_min_before_recess;
    const extraTime = permissions.allow_two_extra_bathroom_exits ? 5 : 0;
    const maxExits = permissions.allow_two_extra_bathroom_exits ? 2 : null;

    return {
      student_id: studentId,
      condition_type: 'other',
      condition_details: null,
      duration_type:
        cardType === 'annual'
          ? 'yearly'
          : cardType === 'permanent'
          ? 'permanent'
          : 'temporary',
      card_type: cardType,
      start_date: cardType === 'temporary' ? startDate : cardType === 'permanent' ? today : null,
      end_date: cardType === 'temporary' ? endDate : null,
      allow_early_dismissal: allowEarlyDismissal,
      allow_assembly_entry: allowAssemblyEntry,
      allow_recess_entry: allowRecessEntry,
      extra_time_minutes: extraTime,
      min_exit_duration_minutes: permissions.allow_bathroom_any_time ? 1 : 5,
      max_exits_per_day: maxExits,
      requires_scan_return: true,
      visibility_level: 'permissions_only',
      internal_note: internalNote.trim() || null,
      teacher_visible_note: teacherVisibleNote.trim() || null,
      emergency_instruction: emergencyInstruction.trim() || null,
      ...permissions,
      existing_active_handling: existingHandling,
    };
  }

  function submit() {
    setError(null);
    if (!tempDatesValid) {
      setError(
        isRTL
          ? 'تاريخ النهاية يجب أن يكون بعد أو يساوي تاريخ البداية.'
          : 'End date must be after or equal to start date.'
      );
      return;
    }

    startTransition(async () => {
      const res = await createHealthCard(buildPayload());
      if (!res.success) {
        setError(mapError(res.error || 'Failed to create card'));
        return;
      }
      onCreated?.();
    });
  }

  function stepTitle(s: Step) {
    if (s === 2) return isRTL ? '2) نوع البطاقة' : '2) Card type';
    if (s === 3) return isRTL ? '3) الصلاحيات' : '3) Permissions';
    if (s === 4) return isRTL ? '4) الملاحظات والتفاصيل' : '4) Notes / details';
    if (s === 5) return isRTL ? '5) المدة (للمؤقت فقط)' : '5) Rules, limits & duration';
    return isRTL ? '6) مراجعة وتأكيد' : '6) Preview & confirm';
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="px-6 py-5 bg-gradient-to-br from-purple-600 to-indigo-700 text-white">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold">
              {isRTL ? 'إنشاء بطاقة صحية جديدة' : 'Create New Health Card'}
            </h2>
            <p className="text-sm text-white/90">{studentName}</p>
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center"
              aria-label="cancel"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="mt-4 text-xs font-semibold text-white/90">
          {stepTitle(step)}
        </div>
      </div>

      <div className="p-6 space-y-5">
        {hasActiveCard && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            {isRTL
              ? 'تنبيه: يوجد بطاقة صحية نشطة لهذا الطالب. يمكنك الاستبدال أو المنع.'
              : 'Warning: this student already has an active health card. You can replace or block creation.'}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <TypeCard
                active={cardType === 'permanent'}
                title={isRTL ? 'دائم' : 'Permanent'}
                desc={isRTL ? 'بدون تاريخ نهاية' : 'No end date'}
                onClick={() => setCardType('permanent')}
              />
              <TypeCard
                active={cardType === 'temporary'}
                title={isRTL ? 'مؤقت' : 'Temporary'}
                desc={isRTL ? 'بتاريخ بداية ونهاية' : 'With start/end date'}
                onClick={() => setCardType('temporary')}
              />
              <TypeCard
                active={cardType === 'annual'}
                title={isRTL ? 'سنوي' : 'Annual'}
                desc={isRTL ? 'مرتبط بالعام الدراسي الحالي' : 'Linked to current academic year'}
                onClick={() => setCardType('annual')}
              />
            </div>

            {cardType === 'temporary' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">
                    {isRTL ? 'تاريخ البداية *' : 'Start date *'}
                  </span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1 w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">
                    {isRTL ? 'تاريخ النهاية *' : 'End date *'}
                  </span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1 w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </label>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            {permissionDefs.map((p) => (
              <label
                key={p.key}
                className="flex items-start gap-3 p-3 rounded-xl border border-slate-200"
              >
                <input
                  type="checkbox"
                  checked={permissions[p.key]}
                  onChange={(e) =>
                    setPermissions((prev) => ({ ...prev, [p.key]: e.target.checked }))
                  }
                  className="mt-1"
                />
                <span className="text-sm text-slate-800">{isRTL ? p.ar : p.en}</span>
              </label>
            ))}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3">
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">
                {isRTL ? 'ملاحظة للمعلم (مرئية للمعلمين)' : 'Teacher-visible note'}
              </span>
              <textarea
                rows={3}
                value={teacherVisibleNote}
                onChange={(e) => setTeacherVisibleNote(e.target.value)}
                className="mt-1 w-full p-3 rounded-xl border border-slate-200"
                placeholder={
                  isRTL
                    ? 'مثال: اسمح للطالب بدخول دورة المياه عند الحاجة.'
                    : 'Example: Allow student to use bathroom when needed.'
                }
              />
            </label>
            <p className="text-xs text-slate-500">
              {isRTL
                ? 'تحذير خصوصية: لا تضع معلومات طبية حساسة في ملاحظة المعلم.'
                : 'Privacy warning: do not include sensitive medical details in teacher note.'}
            </p>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">
                {isRTL ? 'ملاحظة داخلية (شؤون الطلاب/الإدارة)' : 'Internal note (Student Affairs/Admin)'}
              </span>
              <textarea
                rows={3}
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                className="mt-1 w-full p-3 rounded-xl border border-slate-200"
              />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">
                {isRTL ? 'تعليمات طوارئ (اختياري)' : 'Emergency instruction (optional)'}
              </span>
              <textarea
                rows={2}
                value={emergencyInstruction}
                onChange={(e) => setEmergencyInstruction(e.target.value)}
                className="mt-1 w-full p-3 rounded-xl border border-slate-200"
              />
            </label>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3">
            {cardType === 'temporary' ? (
              <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                <p className="text-sm text-slate-700">
                  {isRTL
                    ? 'البطاقة المؤقتة تكون صالحة فقط بين التاريخين التاليين.'
                    : 'Temporary card is active only within this date range.'}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <label>
                    <span className="text-sm font-semibold text-slate-700">
                      {isRTL ? 'تاريخ البداية *' : 'Start date *'}
                    </span>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="mt-1 w-full p-2.5 rounded-xl border border-slate-200"
                    />
                  </label>
                  <label>
                    <span className="text-sm font-semibold text-slate-700">
                      {isRTL ? 'تاريخ النهاية *' : 'End date *'}
                    </span>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="mt-1 w-full p-2.5 rounded-xl border border-slate-200"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-700">
                {cardType === 'annual'
                  ? isRTL
                    ? 'البطاقة السنوية ستُربط بالعام الدراسي الحالي (2025/2026 حالياً).'
                    : 'Annual card will be linked to the current academic year (currently 2025/2026).'
                  : isRTL
                  ? 'البطاقة الدائمة لا تحتاج تاريخ نهاية.'
                  : 'Permanent card does not require an end date.'}
              </div>
            )}
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="font-bold text-slate-900 mb-2">
                {isRTL ? 'ملخص البطاقة' : 'Card summary'}
              </h4>
              <ul className="text-sm text-slate-700 space-y-1">
                <li>
                  <b>{isRTL ? 'الطالب:' : 'Student:'}</b> {studentName}
                </li>
                <li>
                  <b>{isRTL ? 'نوع البطاقة:' : 'Card type:'}</b>{' '}
                  {cardType === 'permanent'
                    ? isRTL
                      ? 'دائم'
                      : 'Permanent'
                    : cardType === 'annual'
                    ? isRTL
                      ? 'سنوي'
                      : 'Annual'
                    : isRTL
                    ? 'مؤقت'
                    : 'Temporary'}
                </li>
                {cardType === 'temporary' && (
                  <li>
                    <b>{isRTL ? 'المدة:' : 'Duration:'}</b> {startDate} → {endDate}
                  </li>
                )}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="font-bold text-slate-900 mb-2">
                {isRTL ? 'ما يراه المعلم' : 'What teachers will see'}
              </h4>
              <p className="text-sm text-slate-700">
                {teacherVisibleNote || (isRTL ? 'لا يوجد' : 'None')}
              </p>
              {teacherViewSummary.length > 0 && (
                <div className="mt-2 text-xs text-slate-600">
                  {teacherViewSummary.map((x) => (
                    <span key={x} className="inline-flex mr-2 mb-1 px-2 py-1 rounded bg-slate-100">
                      {x}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="font-bold text-slate-900 mb-2">
                {isRTL ? 'ما تراه شؤون الطلاب/الإدارة' : 'What Student Affairs/Admin will see'}
              </h4>
              <p className="text-sm text-slate-700">
                {internalNote || (isRTL ? 'لا يوجد' : 'None')}
              </p>
              {emergencyInstruction && (
                <p className="text-xs text-slate-600 mt-2">
                  <b>{isRTL ? 'تعليمات طوارئ:' : 'Emergency:'}</b> {emergencyInstruction}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
              <p className="text-sm text-amber-900 font-semibold">
                {isRTL ? 'عند وجود بطاقة نشطة حالية' : 'If an active card already exists'}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setExistingHandling('block')}
                  className={`px-3 py-2 rounded-lg text-xs font-bold border ${
                    existingHandling === 'block'
                      ? 'bg-white border-amber-400 text-amber-900'
                      : 'bg-white border-amber-200 text-amber-700'
                  }`}
                >
                  {isRTL ? 'إيقاف الإنشاء' : 'Block creation'}
                </button>
                <button
                  type="button"
                  onClick={() => setExistingHandling('replace')}
                  className={`px-3 py-2 rounded-lg text-xs font-bold border ${
                    existingHandling === 'replace'
                      ? 'bg-amber-600 border-amber-600 text-white'
                      : 'bg-white border-amber-200 text-amber-700'
                  }`}
                >
                  {isRTL ? 'استبدال وأرشفة القديمة' : 'Replace and archive old'}
                </button>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 flex items-center gap-2 text-sm text-rose-700">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
      </div>

      <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
        <button
          type="button"
          className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-200"
          onClick={() => {
            if (step === 2) onCancel?.();
            else setStep((step - 1) as Step);
          }}
        >
          {step === 2 ? (isRTL ? 'إلغاء' : 'Cancel') : isRTL ? 'السابق' : 'Back'}
        </button>

        {step < 6 ? (
          <button
            type="button"
            onClick={() => setStep((step + 1) as Step)}
            disabled={step === 2 && !canContinueFromType}
            className="px-5 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 disabled:opacity-50"
          >
            {isRTL ? 'التالي' : 'Continue'}
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={pending}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-2"
          >
            {pending ? (
              isRTL ? (
                'جاري الحفظ...'
              ) : (
                'Saving...'
              )
            ) : (
              <>
                <Save className="w-4 h-4" />
                {isRTL ? 'تأكيد وإنشاء' : 'Confirm & create'}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

function TypeCard({
  active,
  title,
  desc,
  onClick,
}: {
  active: boolean;
  title: string;
  desc: string;
  onClick: () => void;
}) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left p-4 rounded-2xl border-2 transition-all ${
        active ? 'border-purple-500 bg-purple-50' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <div className="font-bold text-slate-900">{title}</div>
      <p className="text-xs text-slate-600 mt-1">{desc}</p>
      {active && (
        <div className="mt-2 text-emerald-700 text-xs font-bold inline-flex items-center gap-1">
          <Check className="w-3 h-3" />
          {isRTL ? 'محدد' : 'Selected'}
        </div>
      )}
    </button>
  );
}
