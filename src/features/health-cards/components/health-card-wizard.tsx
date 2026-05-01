'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Check, Clock, Shield, Calendar } from 'lucide-react';
import { HealthCardType, ConditionType, CreateHealthCardRequest, HealthCardPermissions } from '@/lib/health-cards/types';
import { HEALTH_CARD_TEMPLATES, getHealthCardTemplate, calculateExpiryDate } from '@/lib/health-cards/templates';
import { useTranslation } from '@/lib/i18n';

interface HealthCardWizardProps {
  studentId: number;
  studentName: string;
  schoolId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function HealthCardWizard({
  studentId,
  studentName,
  schoolId,
  onClose,
  onSuccess,
}: HealthCardWizardProps) {
  const { language } = useTranslation();
  const [loading, setLoading] = useState(false);

  // Form state
  const [cardType, setCardType] = useState<HealthCardType>('temporary');
  const [selectedTemplate, setSelectedTemplate] = useState<ConditionType | null>(null);
  const [permissions, setPermissions] = useState<HealthCardPermissions>({
    allow_early_dismissal: false,
    allow_assembly_entry: false,
    allow_recess_entry: false,
    extra_time_minutes: 0,
    min_exit_duration_minutes: 5,
    max_exits_per_day: undefined,
    requires_scan_return: true,
  });
  const [notes, setNotes] = useState('');
  const [conditionDetails, setConditionDetails] = useState('');

  const handleTemplateSelect = (templateId: ConditionType) => {
    setSelectedTemplate(templateId);
    const template = getHealthCardTemplate(templateId);
    if (template) {
      setCardType(template.card_type);
      setPermissions(template.default_permissions);
    }
  };

  const handleSubmit = async () => {
    if (!selectedTemplate) return;

    setLoading(true);
    try {
      const request: CreateHealthCardRequest = {
        student_id: studentId,
        school_id: schoolId,
        condition_type: selectedTemplate,
        condition_details: conditionDetails || undefined,
        card_type: cardType,
        permissions,
        notes: notes || undefined,
        expires_at: calculateExpiryDate(cardType),
      };

      const response = await fetch('/api/student-affairs/health-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error('Failed to create health card');
      }

      onSuccess();
    } catch (error) {
      console.error('Error creating health card:', error);
      alert(language === 'ar' ? 'فشل في إنشاء البطاقة الصحية' : 'Failed to create health card');
    } finally {
      setLoading(false);
    }
  };

  const getExpiryText = () => {
    if (cardType === 'permanent') return language === 'ar' ? 'دائم - لا ينتهي' : 'Permanent - No Expiry';
    if (cardType === 'temporary') return language === 'ar' ? 'مؤقت - 7 أيام' : 'Temporary - 7 Days';
    if (cardType === 'yearly') return language === 'ar' ? 'سنوي - حتى نهاية العام' : 'Yearly - Until End of Year';
    return '';
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-2xl font-bold">
              {language === 'ar' ? 'بطاقة صحية جديدة' : 'New Health Card'}
            </h2>
            <p className="text-purple-100 mt-1">{studentName}</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Step 1: Card Type */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="text-xl font-bold text-slate-800">
                {language === 'ar' ? 'نوع البطاقة' : 'Card Type'}
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { 
                  value: 'temporary', 
                  label_ar: 'مؤقت', 
                  label_en: 'Temporary',
                  desc_ar: '7 أيام',
                  desc_en: '7 Days',
                  icon: Clock,
                  color: 'orange'
                },
                { 
                  value: 'yearly', 
                  label_ar: 'سنوي', 
                  label_en: 'Yearly',
                  desc_ar: 'حتى نهاية العام',
                  desc_en: 'Until End of Year',
                  icon: Calendar,
                  color: 'blue'
                },
                { 
                  value: 'permanent', 
                  label_ar: 'دائم', 
                  label_en: 'Permanent',
                  desc_ar: 'لا ينتهي',
                  desc_en: 'No Expiry',
                  icon: Shield,
                  color: 'green'
                },
              ].map((type) => {
                const Icon = type.icon;
                const isSelected = cardType === type.value;
                return (
                  <button
                    key={type.value}
                    onClick={() => setCardType(type.value as HealthCardType)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? `border-${type.color}-500 bg-${type.color}-50 shadow-lg`
                        : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                    }`}
                  >
                    <Icon className={`w-8 h-8 mx-auto mb-2 ${isSelected ? `text-${type.color}-600` : 'text-slate-400'}`} />
                    <div className={`font-bold mb-1 ${isSelected ? `text-${type.color}-700` : 'text-slate-800'}`}>
                      {language === 'ar' ? type.label_ar : type.label_en}
                    </div>
                    <div className="text-xs text-slate-600">
                      {language === 'ar' ? type.desc_ar : type.desc_en}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Condition Preset */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="text-xl font-bold text-slate-800">
                {language === 'ar' ? 'اختر الحالة (سيتم تعبئة الصلاحيات تلقائياً)' : 'Select Condition (Auto-fills Privileges)'}
              </h3>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {HEALTH_CARD_TEMPLATES.map((template) => {
                const isSelected = selectedTemplate === template.id;
                return (
                  <button
                    key={template.id}
                    onClick={() => handleTemplateSelect(template.id)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? 'border-purple-500 bg-purple-50 shadow-lg'
                        : 'border-slate-200 hover:border-purple-300 hover:shadow-md'
                    }`}
                  >
                    <div className="text-4xl mb-2">{template.icon}</div>
                    <div className={`font-bold text-sm mb-1 ${isSelected ? 'text-purple-700' : 'text-slate-800'}`}>
                      {language === 'ar' ? template.name_ar : template.name_en}
                    </div>
                    <div className="text-xs text-slate-600">
                      {language === 'ar' ? template.description_ar : template.description_en}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedTemplate && (
              <div className="mt-4">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  {language === 'ar' ? 'تفاصيل الحالة (اختياري)' : 'Condition Details (Optional)'}
                </label>
                <textarea
                  value={conditionDetails}
                  onChange={(e) => setConditionDetails(e.target.value)}
                  rows={2}
                  className="w-full p-3 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none"
                  placeholder={language === 'ar' ? 'أي تفاصيل إضافية عن الحالة...' : 'Any additional details about the condition...'}
                />
              </div>
            )}
          </div>

          {/* Step 3: Card Privileges */}
          {selectedTemplate && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                  3
                </div>
                <h3 className="text-xl font-bold text-slate-800">
                  {language === 'ar' ? 'صلاحيات البطاقة (يمكن التعديل)' : 'Card Privileges (Editable)'}
                </h3>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-6 space-y-4 border-2 border-purple-200">
                {/* Toggle Privileges */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { 
                      key: 'allow_early_dismissal', 
                      label_ar: '✅ الانصراف المبكر', 
                      label_en: '✅ Early Dismissal',
                      desc_ar: 'يسمح بالانصراف قبل نهاية اليوم',
                      desc_en: 'Allow leaving before end of day'
                    },
                    { 
                      key: 'allow_assembly_entry', 
                      label_ar: '✅ دخول الطابور', 
                      label_en: '✅ Assembly Entry',
                      desc_ar: 'يسمح بالدخول أثناء الطابور',
                      desc_en: 'Allow entry during assembly'
                    },
                    { 
                      key: 'allow_recess_entry', 
                      label_ar: '✅ دخول الفسحة', 
                      label_en: '✅ Recess Entry',
                      desc_ar: 'يسمح بالدخول أثناء الفسحة',
                      desc_en: 'Allow entry during recess'
                    },
                    { 
                      key: 'requires_scan_return', 
                      label_ar: '📱 يتطلب مسح QR عند العودة', 
                      label_en: '📱 Requires QR Scan on Return',
                      desc_ar: 'يجب مسح QR عند العودة',
                      desc_en: 'Must scan QR when returning'
                    },
                  ].map((perm) => (
                    <label 
                      key={perm.key} 
                      className="flex items-start gap-3 p-4 rounded-xl bg-white border-2 border-slate-200 hover:border-purple-300 cursor-pointer transition-all"
                    >
                      <input
                        type="checkbox"
                        checked={permissions[perm.key as keyof typeof permissions] as boolean}
                        onChange={(e) => setPermissions({ ...permissions, [perm.key]: e.target.checked })}
                        className="w-5 h-5 mt-0.5 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                      />
                      <div className="flex-1">
                        <div className="font-semibold text-slate-800">
                          {language === 'ar' ? perm.label_ar : perm.label_en}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {language === 'ar' ? perm.desc_ar : perm.desc_en}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>

                {/* Number Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t-2 border-purple-200">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      ⏱️ {language === 'ar' ? 'وقت إضافي (دقائق)' : 'Extra Time (minutes)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      value={permissions.extra_time_minutes}
                      onChange={(e) => setPermissions({ ...permissions, extra_time_minutes: parseInt(e.target.value) || 0 })}
                      className="w-full p-3 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none font-bold text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      ⏳ {language === 'ar' ? 'الحد الأدنى للمدة (دقائق)' : 'Min Duration (minutes)'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="60"
                      value={permissions.min_exit_duration_minutes}
                      onChange={(e) => setPermissions({ ...permissions, min_exit_duration_minutes: parseInt(e.target.value) || 5 })}
                      className="w-full p-3 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none font-bold text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      🔢 {language === 'ar' ? 'الحد الأقصى يومياً' : 'Max Per Day'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={permissions.max_exits_per_day || ''}
                      onChange={(e) => setPermissions({ ...permissions, max_exits_per_day: e.target.value ? parseInt(e.target.value) : undefined })}
                      placeholder={language === 'ar' ? 'غير محدود' : 'Unlimited'}
                      className="w-full p-3 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none font-bold text-center"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Notes */}
          {selectedTemplate && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                  4
                </div>
                <h3 className="text-xl font-bold text-slate-800">
                  {language === 'ar' ? 'ملاحظات إضافية (اختياري)' : 'Additional Notes (Optional)'}
                </h3>
              </div>

              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full p-4 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none"
                placeholder={language === 'ar' ? 'أي ملاحظات إضافية للمعلمين أو الإدارة...' : 'Any additional notes for teachers or administration...'}
              />
            </div>
          )}

          {/* Summary */}
          {selectedTemplate && (
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-200">
              <div className="flex items-center gap-2 mb-4">
                <Check className="w-6 h-6 text-green-600" />
                <h3 className="text-lg font-bold text-green-800">
                  {language === 'ar' ? 'ملخص البطاقة' : 'Card Summary'}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-slate-600 mb-1">{language === 'ar' ? 'الطالب' : 'Student'}</div>
                  <div className="font-bold text-slate-800">{studentName}</div>
                </div>
                <div>
                  <div className="text-slate-600 mb-1">{language === 'ar' ? 'نوع البطاقة' : 'Card Type'}</div>
                  <div className="font-bold text-slate-800">{getExpiryText()}</div>
                </div>
                <div>
                  <div className="text-slate-600 mb-1">{language === 'ar' ? 'الحالة' : 'Condition'}</div>
                  <div className="font-bold text-slate-800">
                    {selectedTemplate && (language === 'ar' 
                      ? getHealthCardTemplate(selectedTemplate)?.name_ar 
                      : getHealthCardTemplate(selectedTemplate)?.name_en
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-slate-600 mb-1">{language === 'ar' ? 'الصلاحيات النشطة' : 'Active Privileges'}</div>
                  <div className="font-bold text-slate-800">
                    {[
                      permissions.allow_early_dismissal && '✅',
                      permissions.allow_assembly_entry && '🚶',
                      permissions.allow_recess_entry && '🏃',
                      permissions.extra_time_minutes > 0 && `⏱️${permissions.extra_time_minutes}m`,
                    ].filter(Boolean).join(' ') || (language === 'ar' ? 'لا يوجد' : 'None')}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t-2 border-slate-200 p-6 flex gap-4 rounded-b-2xl">
          <button
            onClick={onClose}
            className="flex-1 py-3 border-2 border-slate-300 rounded-xl font-bold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {language === 'ar' ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !selectedTemplate}
            className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {loading
              ? (language === 'ar' ? 'جاري الإنشاء...' : 'Creating...')
              : (language === 'ar' ? '✅ إنشاء البطاقة' : '✅ Create Card')
            }
          </button>
        </div>
      </motion.div>
    </div>
  );
}
