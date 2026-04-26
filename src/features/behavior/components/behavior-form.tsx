'use client';

import { useState, useEffect } from 'react';
import { Flag, AlertTriangle, Clock, MapPin, BookOpen } from 'lucide-react';
import type {
  BehaviorFormData,
  BehaviorFormContext,
  ViolationType,
  SeverityLevel,
  StudentBehaviorSummary
} from '@/lib/types/behavior';
import {
  VIOLATION_OPTIONS,
  SEVERITY_LEVELS } from '@/lib/types/behavior';
import { StudentHistoryPanel } from './student-history-panel';
import { getStudentById } from '@/lib/queries/students';
import { getStudentBehaviorIncidents } from '@/lib/queries/behavior';
import { useTranslation } from '@/lib/i18n';

// ─── PROPS ───────────────────────────────────────────────────────────────────

interface BehaviorFormProps {
  /** Pre-selected student (from quick action or scan) */
  studentId?: number;
  /** Pre-selected class (from active class context) */
  classId?: number;
  /** Context mode: classroom, assembly, or general */
  mode?: 'classroom' | 'assembly' | 'general';
  /** Auto-filled context from current session */
  context?: Partial<BehaviorFormContext>;
  /** Callback when form is submitted */
  onSubmit: (data: BehaviorFormData & BehaviorFormContext) => Promise<void>;
  /** Callback when form is cancelled */
  onCancel: () => void;
}

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export function BehaviorForm({
  studentId: initialStudentId,
  classId,
  mode = 'classroom',
  context: initialContext,
  onSubmit,
  onCancel
}: BehaviorFormProps) {
  const { t } = useTranslation();
  
  // ── State ──────────────────────────────────────────────────────────────────
  
  const [formData, setFormData] = useState<BehaviorFormData>({
    student_id: initialStudentId,
    severity_level: 1, // Default to Level 1
  });

  const [context, _setContext] = useState<BehaviorFormContext>({
    timestamp: Date.now(),
    ...initialContext
  });

  const [studentHistory, setStudentHistory] = useState<StudentBehaviorSummary | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Effects ────────────────────────────────────────────────────────────────

  // Load student history when student is selected
  useEffect(() => {
    if (formData.student_id) {
      loadStudentHistory(formData.student_id);
    }
  }, [formData.student_id]);

  // ── Handlers ───────────────────────────────────────────────────────────────

  async function loadStudentHistory(studentId: number) {
    setIsLoadingHistory(true);
    try {
      const [student, incidents] = await Promise.all([
        getStudentById(studentId),
        getStudentBehaviorIncidents(studentId),
      ]);

      const now = Date.now();
      const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
      const monthAgo = now - 30 * 24 * 60 * 60 * 1000;

      const mappedIncidents: any[] = incidents.map((i) => {
        const ts = Date.parse(i.timestamp);
        const severity =
          i.severity_level === 'level_3' ? 3 : i.severity_level === 'level_2' ? 2 : 1;
        return {
          id: i.id,
          school_id: i.school_id,
          student_id: i.student_id,
          student_name_ar: student?.full_name_ar || 'Unknown',
          student_name_en: student?.full_name_en || undefined,
          teacher_id: i.teacher_id,
          teacher_name_ar: '',
          teacher_name_en: undefined,
          violation_type: i.violation_type as any,
          violation_category: i.violation_category as any,
          custom_violation: i.custom_violation || undefined,
          details: i.details || undefined,
          period_number: i.period_number ?? undefined,
          subject: i.subject || undefined,
          class_id: i.class_id ?? undefined,
          class_name: undefined,
          room: i.room || undefined,
          timestamp: Number.isFinite(ts) ? ts : now,
          severity_level: severity as 1 | 2 | 3,
          timer_expired: false,
          parent_notified: i.parent_notified,
          created_at: now,
          updated_at: now
        };
      });

      const incidentTimestamps = mappedIncidents.map((i) => i.timestamp).sort((a, b) => b - a);
      const lastIncident = incidentTimestamps[0];

      const levelCounts = mappedIncidents.reduce(
        (acc, i) => {
          if (i.severity_level === 1) acc.l1 += 1;
          else if (i.severity_level === 2) acc.l2 += 1;
          else acc.l3 += 1;
          return acc;
        },
        { l1: 0, l2: 0, l3: 0 }
      );

      const incidentsThisWeek = mappedIncidents.filter((i) => i.timestamp >= weekAgo).length;
      const incidentsThisMonth = mappedIncidents.filter((i) => i.timestamp >= monthAgo).length;

      const summary: StudentBehaviorSummary = {
        student_id: studentId,
        student_name_ar: student?.full_name_ar || 'Unknown',
        student_name_en: student?.full_name_en || undefined,
        class_name: undefined,
        total_incidents: mappedIncidents.length,
        incidents_this_month: incidentsThisMonth,
        incidents_this_week: incidentsThisWeek,
        last_incident_date: lastIncident,
        level_1_count: levelCounts.l1,
        level_2_count: levelCounts.l2,
        level_3_count: levelCounts.l3,
        recent_incidents: mappedIncidents.slice(0, 5),
        active_patterns: [],
        has_active_timer: false,
        requires_attention: levelCounts.l3 > 0 || incidentsThisWeek >= 3
      };

      setStudentHistory(summary);
    } catch (error) {
      console.error('Failed to load student history:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  }

  function handleViolationChange(type: ViolationType) {
    setFormData(prev => ({ ...prev, violation_type: type }));
    setErrors(prev => ({ ...prev, violation_type: '' }));

    // Auto-suggest severity level based on violation type
    const option = VIOLATION_OPTIONS.find(v => v.type === type);
    if (option && !formData.severity_level) {
      setFormData(prev => ({ ...prev, severity_level: option.severity_suggestion }));
    }
  }

  function handleSeverityChange(level: SeverityLevel) {
    setFormData(prev => ({ ...prev, severity_level: level }));
    setErrors(prev => ({ ...prev, severity_level: '' }));
  }

  function validateForm(): boolean {
    const newErrors: Record<string, string> = {};

    if (!formData.student_id) {
      newErrors.student_id = 'Please select a student';
    }

    if (!formData.violation_type) {
      newErrors.violation_type = 'Please select a violation type';
    }

    if (formData.violation_type === 'custom' && !formData.custom_violation) {
      newErrors.custom_violation = 'Please describe the custom violation';
    }

    if (!formData.severity_level) {
      newErrors.severity_level = 'Please select a severity level';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit() {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        ...formData,
        ...context
      } as BehaviorFormData & BehaviorFormContext);
    } catch (error) {
      console.error('Failed to submit behavior incident:', error);
      setErrors({ submit: 'Failed to submit incident. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Filter violations by mode ──────────────────────────────────────────────

  const filteredViolations = mode === 'classroom'
    ? VIOLATION_OPTIONS.filter(v => v.category === 'classroom' || v.category === 'general')
    : mode === 'assembly'
    ? VIOLATION_OPTIONS.filter(v => v.category === 'assembly' || v.category === 'general')
    : VIOLATION_OPTIONS;

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="w-full h-full flex flex-col lg:flex-row gap-8">
      {/* LEFT PANEL: Form Input */}
      <div className="flex-1 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
          <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-red-50 to-orange-50">
            <Flag className="h-6 w-6 text-red-600" strokeWidth={2} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{t.dashboard.recordBehaviorIncident}</h2>
            <p className="text-sm text-slate-500">{t.dashboard.documentStudentBehavior}</p>
          </div>
        </div>

        {/* Student Selection (if not pre-selected) */}
        {!initialStudentId && (
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-700">
              Student <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                value={formData.student_id || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, student_id: Number(e.target.value) }))}
                className="w-full h-12 px-4 pr-10 rounded-[14px] border border-slate-200 bg-white text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              >
                <option value="">Select a student...</option>
                <option value="1">أحمد بن سالم الحارثي - Ahmed Al-Harthi</option>
                <option value="2">منى خالد الزهراني - Mona Al-Zahrani</option>
                <option value="3">يوسف سعد القحطاني - Yousef Al-Qahtani</option>
                <option value="4">فاطمة علي المعمري - Fatima Al-Maamari</option>
                <option value="5">محمد عبدالله البلوشي - Mohammed Al-Balushi</option>
              </select>
              <s className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
            </div>
            {errors.student_id && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertTriangle className="h-4 w-4" />
                {errors.student_id}
              </p>
            )}
          </div>
        )}

        {/* Student Info (if pre-selected) */}
        {initialStudentId && studentHistory && (
          <div className="p-5 rounded-[18px] bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-100 to-purple-200 text-purple-700 font-bold text-lg">
                {studentHistory.student_name_ar.charAt(0)}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900" dir="rtl" lang="ar">
                  {studentHistory.student_name_ar}
                </h3>
                <p className="text-sm text-slate-600">
                  {studentHistory.class_name} • #{formData.student_id}
                </p>
              </div>
              {studentHistory.incidents_this_month > 0 && (
                <div className="px-3 py-1.5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                  {studentHistory.incidents_this_month} events this month
                </div>
              )}
            </div>
          </div>
        )}

        {/* Violation Type */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-slate-700">
            Violation Type <span className="text-red-500">*</span>
          </label>
          <div className="space-y-2">
            {filteredViolations.map((option) => (
              <button
                key={option.type}
                type="button"
                onClick={() => handleViolationChange(option.type)}
                className={`
                  w-full p-4 rounded-[14px] border-2 text-left transition-all
                  ${formData.violation_type === option.type
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <div className={`
                    flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all
                    ${formData.violation_type === option.type
                      ? 'border-purple-500 bg-purple-500'
                      : 'border-slate-300'
                    }
                  `}>
                    {formData.violation_type === option.type && (
                      <div className="h-2 w-2 rounded-full bg-white" />
                    )}
                  </div>
                  <span className="font-medium text-slate-900" dir="rtl" lang="ar">
                    {option.label_ar}
                  </span>
                </div>
              </button>
            ))}
          </div>
          {errors.violation_type && (
            <p className="text-sm text-red-600 flex items-center gap-1">
              <AlertTriangle className="h-4 w-4" />
              {errors.violation_type}
            </p>
          )}
        </div>

        {/* Custom Violation (if selected) */}
        {formData.violation_type === 'custom' && (
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-700">
              Describe the violation <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.custom_violation || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, custom_violation: e.target.value }))}
              placeholder="اكتب وصف المخالفة..."
              dir="rtl"
              lang="ar"
              rows={3}
              className="w-full px-4 py-3 rounded-[14px] border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
            />
            {errors.custom_violation && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertTriangle className="h-4 w-4" />
                {errors.custom_violation}
              </p>
            )}
          </div>
        )}

        {/* Additional Details */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-slate-700">
            Additional Details (optional)
          </label>
          <textarea
            value={formData.details || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, details: e.target.value }))}
            placeholder="أضف تفاصيل إضافية..."
            dir="rtl"
            lang="ar"
            rows={3}
            className="w-full px-4 py-3 rounded-[14px] border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
          />
        </div>

        {/* Context Display (auto-filled) */}
        <div className="p-5 rounded-[18px] bg-slate-50 border border-slate-200">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Context (auto-filled)</h4>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {context.period_number && (
              <div className="flex items-center gap-2 text-slate-600">
                <Clock className="h-4 w-4" />
                <span>Period {context.period_number}</span>
              </div>
            )}
            {context.subject && (
              <div className="flex items-center gap-2 text-slate-600">
                <BookOpen className="h-4 w-4" />
                <span dir="rtl" lang="ar">{context.subject}</span>
              </div>
            )}
            {context.class_name && (
              <div className="flex items-center gap-2 text-slate-600">
                <s className="h-4 w-4" />
                <span dir="rtl" lang="ar">{context.class_name}</span>
              </div>
            )}
            {context.room && (
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="h-4 w-4" />
                <span>{context.room}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-slate-600">
              <Clock className="h-4 w-4" />
              <span>{new Date(String(context.timestamp)).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        </div>

        {/* Severity Level */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-slate-700">
            Severity Level <span className="text-red-500">*</span>
          </label>
          <div className="space-y-3">
            {SEVERITY_LEVELS.map((level) => (
              <button
                key={level.level}
                type="button"
                onClick={() => handleSeverityChange(level.level)}
                className={`
                  w-full p-5 rounded-[18px] border-2 text-left transition-all
                  ${formData.severity_level === level.level
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                  }
                `}
              >
                <div className="flex items-start gap-4">
                  <div className={`
                    flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all flex-shrink-0 mt-0.5
                    ${formData.severity_level === level.level
                      ? 'border-purple-500 bg-purple-500'
                      : 'border-slate-300'
                    }
                  `}>
                    {formData.severity_level === level.level && (
                      <div className="h-3 w-3 rounded-full bg-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-slate-900" dir="rtl" lang="ar">
                        {level.label_ar}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-bold"
                        style={{
                          backgroundColor: `${level.color}20`,
                          color: level.color
                        }}
                      >
                        Level {level.level}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600" dir="rtl" lang="ar">
                      {level.description_ar}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {errors.severity_level && (
            <p className="text-sm text-red-600 flex items-center gap-1">
              <AlertTriangle className="h-4 w-4" />
              {errors.severity_level}
            </p>
          )}
        </div>

        {/* Submit Error */}
        {errors.submit && (
          <div className="p-4 rounded-[14px] bg-red-50 border border-red-200">
            <p className="text-sm text-red-700 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              {errors.submit}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex-1 h-12 rounded-[14px] border-2 border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-1 h-12 rounded-[14px] bg-gradient-to-r from-red-600 to-orange-600 text-white font-semibold hover:from-red-700 hover:to-orange-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-200"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Incident'}
          </button>
        </div>
      </div>

      {/* RIGHT PANEL: Student History */}
      <div className="lg:w-[380px] flex-shrink-0">
        <StudentHistoryPanel
          studentId={formData.student_id}
          summary={studentHistory}
          isLoading={isLoadingHistory}
        />
      </div>
    </div>
  );
}
