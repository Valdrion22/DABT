'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/language-context';
import { createClient } from '@/lib/supabase/client';
import { FileText, Clock, AlertCircle, CheckCircle, Calendar } from 'lucide-react';

interface PolicyData {
  late_count_threshold: number;
  first_period_absence_weight: number;
  auto_convert_late_to_absent: boolean;
  excused_absence_requires_document: boolean;
  max_excused_absences_per_month: number;
  absence_notification_threshold: number;
}

interface PolicyViewClientProps {
  schoolId: string;
}

export function PolicyViewClient({ schoolId }: PolicyViewClientProps) {
  const { language } = useLanguage();
  const [policy, setPolicy] = useState<PolicyData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPolicy();
  }, []);

  async function loadPolicy() {
    setLoading(true);
    const supabase = createClient();

    try {
      const { data, error } = await supabase
        .from('late_policy')
        .select('*')
        .eq('school_id', schoolId)
        .maybeSingle();

      if (error) throw error;

      // Default policy if none exists
      setPolicy(
        (data as any) || {
          late_count_threshold: 5,
          first_period_absence_weight: 1,
          auto_convert_late_to_absent: true,
          excused_absence_requires_document: true,
          max_excused_absences_per_month: 3,
          absence_notification_threshold: 3,
        }
      );
    } catch (error) {

      console.error('Load policy error:', error);
      // Set default policy on error
      setPolicy({
        late_count_threshold: 5,
        first_period_absence_weight: 1,
        auto_convert_late_to_absent: true,
        excused_absence_requires_document: true,
        max_excused_absences_per_month: 3,
        absence_notification_threshold: 3,
      });
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {language === 'ar' ? 'سياسة الحضور والغياب' : 'Attendance Policy'}
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          {language === 'ar'
            ? 'قواعد وإعدادات الحضور والغياب'
            : 'Attendance and absence rules and settings'}
        </p>
      </div>

      {/* Policy Sections */}
      <div className="space-y-4">
        {/* Late Policy */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-700" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                {language === 'ar' ? 'سياسة التأخير' : 'Late Policy'}
              </h2>
              <p className="text-sm text-gray-600">
                {language === 'ar'
                  ? 'قواعد التعامل مع التأخير'
                  : 'Rules for handling late arrivals'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-gray-900">
                  {language === 'ar'
                    ? `${policy?.late_count_threshold} تأخيرات = غياب واحد`
                    : `${policy?.late_count_threshold} late arrivals = 1 absence`}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {language === 'ar'
                    ? 'يتم تحويل التأخيرات المتكررة إلى غياب تلقائياً'
                    : 'Repeated late arrivals are automatically converted to absence'}
                </p>
              </div>
            </div>

            {policy?.auto_convert_late_to_absent && (
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="text-gray-900">
                    {language === 'ar'
                      ? 'التحويل التلقائي مفعّل'
                      : 'Auto-conversion enabled'}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {language === 'ar'
                      ? 'يتم تحويل التأخيرات إلى غياب تلقائياً عند الوصول للحد'
                      : 'Late arrivals are automatically converted when threshold is reached'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* First Period Policy */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="w-5 h-5 text-blue-700" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                {language === 'ar'
                  ? 'سياسة الحصة الأولى'
                  : 'First Period Policy'}
              </h2>
              <p className="text-sm text-gray-600">
                {language === 'ar'
                  ? 'قواعد خاصة بالحصة الأولى'
                  : 'Special rules for first period'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <p className="text-gray-900">
                  {language === 'ar'
                    ? 'الغياب في الحصة الأولى له أهمية خاصة'
                    : 'First period absence has special importance'}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {language === 'ar'
                    ? 'يتم تتبع غياب الحصة الأولى بشكل منفصل لأغراض التقارير'
                    : 'First period absences are tracked separately for reporting'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-gray-900">
                  {language === 'ar'
                    ? `وزن الغياب: ${policy?.first_period_absence_weight}x`
                    : `Absence weight: ${policy?.first_period_absence_weight}x`}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {language === 'ar'
                    ? 'يتم احتساب غياب الحصة الأولى بوزن محدد'
                    : 'First period absence is counted with specific weight'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Excused Absence Policy */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <FileText className="w-5 h-5 text-green-700" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                {language === 'ar' ? 'سياسة الغياب بعذر' : 'Excused Absence Policy'}
              </h2>
              <p className="text-sm text-gray-600">
                {language === 'ar'
                  ? 'قواعد قبول الأعذار'
                  : 'Rules for accepting excuses'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {policy?.excused_absence_requires_document && (
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="text-gray-900">
                    {language === 'ar'
                      ? 'يتطلب مستند رسمي'
                      : 'Requires official document'}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {language === 'ar'
                      ? 'يجب تقديم مستند رسمي لقبول العذر'
                      : 'Official document must be provided to accept excuse'}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <p className="text-gray-900">
                  {language === 'ar'
                    ? `الحد الأقصى: ${policy?.max_excused_absences_per_month} أعذار شهرياً`
                    : `Maximum: ${policy?.max_excused_absences_per_month} excuses per month`}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {language === 'ar'
                    ? 'عدد الأعذار المسموح بها شهرياً'
                    : 'Number of allowed excuses per month'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Notification Policy */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-700" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                {language === 'ar' ? 'سياسة الإشعارات' : 'Notification Policy'}
              </h2>
              <p className="text-sm text-gray-600">
                {language === 'ar'
                  ? 'متى يتم إشعار ولي الأمر'
                  : 'When to notify parents'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
              <div>
                <p className="text-gray-900">
                  {language === 'ar'
                    ? `إشعار ولي الأمر بعد ${policy?.absence_notification_threshold} غيابات`
                    : `Notify parent after ${policy?.absence_notification_threshold} absences`}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {language === 'ar'
                    ? 'يتم إرسال إشعار لولي الأمر عند الوصول لهذا العدد'
                    : 'Parent notification is sent when this threshold is reached'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Health Card Policy */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FileText className="w-5 h-5 text-purple-700" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                {language === 'ar' ? 'البطاقة الصحية' : 'Health Card Policy'}
              </h2>
              <p className="text-sm text-gray-600">
                {language === 'ar'
                  ? 'استثناءات للحالات الصحية'
                  : 'Exceptions for health conditions'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-gray-900">
                  {language === 'ar'
                    ? 'الطلاب ذوو الحالات الصحية لهم قواعد خاصة'
                    : 'Students with health conditions have special rules'}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {language === 'ar'
                    ? 'يتم منح وقت إضافي وإعفاءات حسب الحالة الصحية'
                    : 'Extra time and exemptions granted based on health condition'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-gray-900">
                  {language === 'ar'
                    ? 'يصدرها المدير أو نائب المدير'
                    : 'Issued by principal or vice principal'}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {language === 'ar'
                    ? 'البطاقة الصحية تصدر من الإدارة بناءً على تقرير طبي'
                    : 'Health card issued by administration based on medical report'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-700 mt-0.5" />
          <div>
            <p className="text-sm text-blue-900 font-medium">
              {language === 'ar' ? 'ملاحظة' : 'Note'}
            </p>
            <p className="text-sm text-blue-800 mt-1">
              {language === 'ar'
                ? 'هذه السياسات للعرض فقط. لتعديلها، يرجى التواصل مع مدير النظام.'
                : 'These policies are read-only. To modify them, please contact the system administrator.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

