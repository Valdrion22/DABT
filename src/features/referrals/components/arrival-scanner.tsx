/**
 * Referral Arrival Scanner
 * 
 * Scans student QR codes to confirm administrative referral arrival
 * Calculates delay time and updates referral status
 * 
 * Used by: Student Affairs, Principal, Vice Principal
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { EmbeddedScanner } from '@/features/scanner/components/EmbeddedScanner';
import { useTranslation } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2, Clock, AlertTriangle, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ArrivalScannerProps {
  schoolId: string;
  scannedBy: string;
}

interface ScanResult {
  success: boolean;
  studentName: string;
  studentNameAr: string;
  grade: string;
  section: string;
  referralId: string;
  referredAt: string;
  expectedArrivalAt: string;
  arrivedAt: string;
  delayMinutes: number;
  isLate: boolean;
  reason: string;
}

export function ArrivalScanner({ schoolId, scannedBy }: ArrivalScannerProps) {
  const router = useRouter();
  const { t, language } = useTranslation();
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const handleScan = async (qrData: string) => {
    try {
      setError(null);
      setResult(null);
      
      // Parse QR code (format: STUDENT:123)
      if (!qrData.startsWith('STUDENT:')) {
        setError(language === 'ar' ? 'رمز QR غير صالح' : 'Invalid QR code');
        return;
      }
      
      const studentId = parseInt(qrData.replace('STUDENT:', ''));
      
      if (isNaN(studentId)) {
        setError(language === 'ar' ? 'معرف الطالب غير صالح' : 'Invalid student ID');
        return;
      }
      
      // Find pending referral for this student
      const supabase = createClient();
      
      const { data: referrals, error: fetchError } = await supabase
        .from('administrative_referrals')
        .select('id, student_id, referred_at, expected_arrival_at, reason')
        .eq('school_id', schoolId)
        .eq('student_id', studentId)
        .eq('arrival_status', 'pending')
        .order('referred_at', { ascending: false })
        .limit(1);
      
      if (fetchError || !referrals || referrals.length === 0) {
        setError(
          language === 'ar'
            ? 'لا توجد إحالة معلقة لهذا الطالب'
            : 'No pending referral for this student'
        );
        return;
      }
      
      const referral = referrals[0];
      
      // Get student info separately
      const { data: student, error: studentError } = await supabase
        .from('students')
        .select('full_name_ar, full_name_en, grade, section')
        .eq('id', studentId)
        .single();
      
      if (studentError || !student) {
        setError(
          language === 'ar'
            ? 'لم يتم العثور على معلومات الطالب'
            : 'Student information not found'
        );
        return;
      }
      
      // Calculate delay
      const arrivedAt = new Date();
      const expectedArrival = new Date(referral.expected_arrival_at);
      const delayMinutes = Math.floor((arrivedAt.getTime() - expectedArrival.getTime()) / 60000);
      const isLate = delayMinutes > 0;
      
      // Update referral
      const { error: updateError } = await supabase
        .from('administrative_referrals')
        .update({
          arrival_status: isLate ? 'late' : 'on_time',
          arrived_at: arrivedAt.toISOString(),
          arrival_method: 'qr_scan',
          scanned_by: scannedBy,
          delay_minutes: delayMinutes,
          updated_at: new Date().toISOString(),
        })
        .eq('id', referral.id);
      
      if (updateError) {
        console.error('Failed to update referral:', updateError);
        setError(
          language === 'ar'
            ? 'فشل تحديث الإحالة'
            : 'Failed to update referral'
        );
        return;
      }
      
      // Show success
      setResult({
        success: true,
        studentName: student.full_name_en,
        studentNameAr: student.full_name_ar,
        grade: student.grade,
        section: student.section,
        referralId: referral.id,
        referredAt: referral.referred_at,
        expectedArrivalAt: referral.expected_arrival_at,
        arrivedAt: arrivedAt.toISOString(),
        delayMinutes,
        isLate,
        reason: referral.reason || '',
      });
      
      // Auto-clear after 6 seconds
      setTimeout(() => {
        setResult(null);
      }, 6000);
      
    } catch (err) {
      console.error('Scan error:', err);
      setError(
        language === 'ar'
          ? 'حدث خطأ أثناء المسح'
          : 'An error occurred during scanning'
      );
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Scanner */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
            <User className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {language === 'ar' ? 'مسح وصول الإحالة' : 'Referral Arrival Scanner'}
            </h2>
            <p className="text-sm text-slate-600">
              {language === 'ar'
                ? 'امسح رمز QR للطالب لتأكيد الوصول'
                : 'Scan student QR code to confirm arrival'}
            </p>
          </div>
        </div>
        
        <EmbeddedScanner
          mode="behavior"
          scanType="single"
          onScan={handleScan}
          showCount={false}
          showInstructions={false}
        />
      </div>
      
      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-red-50 border-2 border-red-200 rounded-2xl p-6"
          >
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-red-900 mb-1">
                  {language === 'ar' ? 'خطأ' : 'Error'}
                </h3>
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Success Result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`rounded-2xl p-6 border-2 ${
              result.isLate
                ? 'bg-orange-50 border-orange-200'
                : 'bg-green-50 border-green-200'
            }`}
          >
            <div className="flex items-start gap-4">
              {result.isLate ? (
                <Clock className="w-8 h-8 text-orange-600 flex-shrink-0" />
              ) : (
                <CheckCircle2 className="w-8 h-8 text-green-600 flex-shrink-0" />
              )}
              <div className="flex-1">
                <h3 className={`text-xl font-bold mb-2 ${
                  result.isLate ? 'text-orange-900' : 'text-green-900'
                }`}>
                  {result.isLate
                    ? (language === 'ar' ? 'وصول متأخر' : 'Late Arrival')
                    : (language === 'ar' ? 'وصول في الوقت المحدد' : 'On-Time Arrival')}
                </h3>
                
                <div className="space-y-2 text-sm">
                  <p className={result.isLate ? 'text-orange-800' : 'text-green-800'}>
                    <span className="font-semibold">
                      {language === 'ar' ? 'الطالب:' : 'Student:'}
                    </span>{' '}
                    {language === 'ar' ? result.studentNameAr : result.studentName}
                  </p>
                  
                  <p className={result.isLate ? 'text-orange-800' : 'text-green-800'}>
                    <span className="font-semibold">
                      {language === 'ar' ? 'الصف:' : 'Grade:'}
                    </span>{' '}
                    {result.grade}{result.section}
                  </p>
                  
                  {result.isLate && (
                    <p className="text-orange-800 font-bold">
                      <span className="font-semibold">
                        {language === 'ar' ? 'التأخير:' : 'Delay:'}
                      </span>{' '}
                      {result.delayMinutes} {language === 'ar' ? 'دقيقة' : 'minutes'}
                    </p>
                  )}
                  
                  <p className={result.isLate ? 'text-orange-700' : 'text-green-700'}>
                    <span className="font-semibold">
                      {language === 'ar' ? 'السبب:' : 'Reason:'}
                    </span>{' '}
                    {result.reason}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Instructions */}
      <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
        <h3 className="font-bold text-slate-900 mb-3">
          {language === 'ar' ? 'التعليمات' : 'Instructions'}
        </h3>
        <ul className="space-y-2 text-sm text-slate-700">
          <li className="flex items-start gap-2">
            <span className="text-purple-600 font-bold">1.</span>
            <span>
              {language === 'ar'
                ? 'اطلب من الطالب إظهار بطاقة QR الخاصة به'
                : 'Ask the student to show their QR card'}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600 font-bold">2.</span>
            <span>
              {language === 'ar'
                ? 'امسح الرمز باستخدام الكاميرا'
                : 'Scan the code using the camera'}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600 font-bold">3.</span>
            <span>
              {language === 'ar'
                ? 'سيتم تسجيل الوصول تلقائيًا وحساب التأخير'
                : 'Arrival will be recorded automatically and delay calculated'}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600 font-bold">4.</span>
            <span>
              {language === 'ar'
                ? 'إذا كان الطالب متأخرًا، سيتم إخطار الإدارة'
                : 'If student is late, administration will be notified'}
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
