'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from '@/lib/i18n';
import { getAbsenceExitOverlaps } from '@/lib/attendance/exit-attendance-reconciliation';
import type { ReconciliationResult } from '@/lib/attendance/exit-attendance-reconciliation';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Clock, MapPin, User, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ReconciliationClientProps {
  schoolId: string;
}

export function ReconciliationClient({ schoolId }: ReconciliationClientProps) {
  const { language } = useTranslation();
  const router = useRouter();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [results, setResults] = useState<ReconciliationResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReconciliation();
  }, [date]);

  async function loadReconciliation() {
    setLoading(true);
    try {
      const data = await getAbsenceExitOverlaps(schoolId, date);
      setResults(data);
    } catch (error) {

      console.error('Load reconciliation error:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="h-8 w-64 bg-gray-200 rounded animate-pulse" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {language === 'ar' ? 'مطابقة الغياب والخروج' : 'Absence-Exit Reconciliation'}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {language === 'ar'
                ? 'الطلاب الغائبون الذين لديهم تصاريح خروج نشطة'
                : 'Absent students with active exit permissions'}
            </p>
          </div>
        </div>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
      </div>

      {/* Results */}
      {results.length === 0 ? (
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
          <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-3" />
          <p className="text-green-900 font-medium">
            {language === 'ar'
              ? 'لا توجد حالات تحتاج مراجعة'
              : 'No cases need review'}
          </p>
          <p className="text-sm text-green-700 mt-1">
            {language === 'ar'
              ? 'جميع الغيابات واضحة أو لديها تصاريح خروج'
              : 'All absences are clear or have exit permissions'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {results.map((result, index) => (
            <motion.div
              key={`${result.studentId}-${result.periodNumber}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white border border-gray-200 rounded-lg p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    result.suggestedAction === 'mark_excused' ? 'bg-green-100' :
                    result.suggestedAction === 'confirm_absence' ? 'bg-red-100' :
                    'bg-yellow-100'
                  }`}>
                    {result.suggestedAction === 'mark_excused' ? (
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    ) : result.suggestedAction === 'confirm_absence' ? (
                      <AlertTriangle className="w-6 h-6 text-red-600" />
                    ) : (
                      <Clock className="w-6 h-6 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {language === 'ar' ? 'طالب' : 'Student'} #{result.studentId}
                    </p>
                    <p className="text-sm text-gray-600">
                      {language === 'ar' ? 'الحصة' : 'Period'} {result.periodNumber} • {result.date}
                    </p>
                  </div>
                </div>

                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  result.attendanceStatus === 'absent' ? 'bg-red-100 text-red-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {result.attendanceStatus}
                </span>
              </div>

              {result.exitDetails && (
                <div className="bg-gray-50 rounded-lg p-4 space-y-3 mb-4">
                  <div className="flex items-center gap-2 text-gray-700">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm font-medium">
                      {language === 'ar' ? 'تفاصيل الخروج' : 'Exit Details'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500">
                        {language === 'ar' ? 'الوجهة:' : 'Destination:'}
                      </span>
                      <p className="text-gray-900 font-medium">{result.exitDetails.destination}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">
                        {language === 'ar' ? 'موافق من:' : 'Approved by:'}
                      </span>
                      <p className="text-gray-900 font-medium">{result.exitDetails.approvedByName}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">
                        {language === 'ar' ? 'وقت الخروج:' : 'Exit time:'}
                      </span>
                      <p className="text-gray-900 font-medium">
                        {result.exitDetails.exitTime ? new Date(result.exitDetails.exitTime).toLocaleTimeString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">
                        {language === 'ar' ? 'العودة المتوقعة:' : 'Expected return:'}
                      </span>
                      <p className="text-gray-900 font-medium">
                        {result.exitDetails.expectedReturn ? new Date(result.exitDetails.expectedReturn).toLocaleTimeString() : 'N/A'}
                      </p>
                    </div>
                  </div>
                  {result.exitDetails.actualReturn && (
                    <div className="pt-2 border-t border-gray-200">
                      <span className="text-gray-500 text-sm">
                        {language === 'ar' ? 'عاد في:' : 'Returned at:'}
                      </span>
                      <p className="text-gray-900 font-medium">
                        {new Date(result.exitDetails.actualReturn).toLocaleTimeString()}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {result.reviewReason && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-blue-900">{result.reviewReason}</p>
                </div>
              )}

              <div className="flex items-center gap-3">
                {result.suggestedAction === 'mark_excused' && (
                  <button className="flex-1 bg-green-500 hover:bg-green-600 text-white rounded-lg px-4 py-2 font-medium transition-colors">
                    {language === 'ar' ? 'تحويل إلى غياب بعذر' : 'Mark as Excused'}
                  </button>
                )}
                {result.suggestedAction === 'confirm_absence' && (
                  <button className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-lg px-4 py-2 font-medium transition-colors">
                    {language === 'ar' ? 'تأكيد الغياب' : 'Confirm Absence'}
                  </button>
                )}
                {result.suggestedAction === 'wait_for_return' && (
                  <button className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg px-4 py-2 font-medium transition-colors">
                    {language === 'ar' ? 'انتظار العودة' : 'Wait for Return'}
                  </button>
                )}
                <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  {language === 'ar' ? 'عرض التفاصيل' : 'View Details'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
