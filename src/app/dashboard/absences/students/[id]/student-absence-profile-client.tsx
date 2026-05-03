'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { ChevronLeft, Clock, FileText, Printer, CalendarDays, History, AlertTriangle, CheckCircle2, UserPlus } from 'lucide-react';

interface StudentAbsenceProfileClientProps {
  profile: {
    student: any;
    summaries: any[];
    periodRecords: any[];
    auditLog: any[];
    stats: {
      absenceTotal: number;
      excusedAbsences: number;
      unexcusedAbsences: number;
      lateTotal: number;
      firstPeriodAbsences: number;
      lateAbsenceEquivalent: number;
      lateThreshold: number;
    };
  };
}

export function StudentAbsenceProfileClient({ profile }: StudentAbsenceProfileClientProps) {
  const router = useRouter();
  const { language } = useTranslation();
  const { student, stats, summaries, periodRecords, auditLog } = profile;
  const studentName = language === 'ar' ? student.full_name_ar : student.full_name_en || student.full_name_ar;
  
  const [isRequesting, setIsRequesting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  
  const handleRequestToOffice = async () => {
    if (!confirm(language === 'ar' 
      ? `هل تريد طلب ${studentName} للحضور إلى المكتب؟`
      : `Request ${studentName} to come to the office?`)) {
      return;
    }
    
    setIsRequesting(true);
    try {
      const response = await fetch('/api/attendance-officer/request-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          schoolId: student.school_id,
        }),
      });
      
      if (!response.ok) throw new Error('Request failed');
      
      setRequestSuccess(true);
      setTimeout(() => setRequestSuccess(false), 3000);
    } catch (error) {
      alert(language === 'ar' ? 'فشل الطلب' : 'Request failed');
    } finally {
      setIsRequesting(false);
    }
  };

  const statusLabel = (status: string) => {
    const labels: Record<string, { ar: string; en: string }> = {
      present: { ar: 'حاضر', en: 'Present' },
      absent: { ar: 'غائب', en: 'Absent' },
      absent_without_excuse: { ar: 'غائب بدون عذر', en: 'Absent without excuse' },
      excused: { ar: 'بعذر', en: 'Excused' },
      excused_absent: { ar: 'غياب بعذر', en: 'Excused absence' },
      late: { ar: 'متأخر', en: 'Late' },
      partial_absence: { ar: 'غياب جزئي', en: 'Partial absence' },
    };

    return labels[status]?.[language] || status;
  };

  const cards = [
    { label: language === 'ar' ? 'إجمالي الغياب' : 'Absence total', value: stats.absenceTotal, icon: AlertTriangle, tone: 'text-rose-600 bg-rose-50' },
    { label: language === 'ar' ? 'غياب بعذر' : 'Excused absences', value: stats.excusedAbsences, icon: CheckCircle2, tone: 'text-blue-600 bg-blue-50' },
    { label: language === 'ar' ? 'التأخيرات' : 'Late records', value: stats.lateTotal, icon: Clock, tone: 'text-amber-600 bg-amber-50' },
    { label: language === 'ar' ? 'غياب معادل' : 'Absence equivalent', value: stats.lateAbsenceEquivalent, icon: CalendarDays, tone: 'text-indigo-600 bg-indigo-50' },
    { label: language === 'ar' ? 'غياب الحصة الأولى' : 'First-period absences', value: stats.firstPeriodAbsences, icon: History, tone: 'text-slate-600 bg-slate-50' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px] space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/dashboard/absences/students')}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{studentName}</h1>
              <p className="mt-1 text-sm text-slate-500">
                {language === 'ar' ? `الصف ${student.grade} - ${student.section}` : `Grade ${student.grade} - ${student.section}`}
                {student.student_id_number ? ` · ID ${student.student_id_number}` : ''}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleRequestToOffice}
              disabled={isRequesting || requestSuccess}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                requestSuccess 
                  ? 'bg-emerald-600 text-white cursor-not-allowed'
                  : isRequesting
                  ? 'bg-slate-400 text-white cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              {requestSuccess 
                ? (language === 'ar' ? 'تم الطلب ✓' : 'Requested ✓')
                : isRequesting
                ? (language === 'ar' ? 'جاري الطلب...' : 'Requesting...')
                : (language === 'ar' ? 'طلب للمكتب' : 'Request to office')
              }
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              {language === 'ar' ? 'طباعة الملف' : 'Print profile'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
          {cards.map((card) => (
            <div key={card.label} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}>
                <card.icon className="h-5 w-5" />
              </div>
              <p className="text-3xl font-black text-slate-900">{card.value}</p>
              <p className="mt-1 text-sm font-semibold text-slate-500">{card.label}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {language === 'ar'
            ? `${stats.lateThreshold} تأخيرات = غياب واحد. هذا الطالب لديه ${stats.lateTotal} تأخيرات و ${stats.lateAbsenceEquivalent} غياب معادل.`
            : `${stats.lateThreshold} late records = 1 absence. This student has ${stats.lateTotal} late records and ${stats.lateAbsenceEquivalent} absence equivalent.`}
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <section className="rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold text-slate-900">{language === 'ar' ? 'السجل اليومي' : 'Daily history'}</h2>
            </div>
            <div className="max-h-[520px] overflow-auto">
              {summaries.length === 0 ? (
                <div className="p-8 text-center text-slate-500">{language === 'ar' ? 'لا توجد ملخصات حضور.' : 'No daily summaries yet.'}</div>
              ) : (
                summaries.map((summary) => (
                  <div key={summary.id} className="flex items-center justify-between border-b border-slate-100 p-4">
                    <div>
                      <p className="font-bold text-slate-900">{summary.date}</p>
                      <p className="text-sm text-slate-500">
                        {language === 'ar' ? 'الحصة الأولى' : 'First period'}: {statusLabel(summary.first_period_status || 'absent')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-800">{statusLabel(summary.computed_status)}</p>
                      <p className="text-xs text-slate-500">{summary.present_periods || 0}/{summary.total_periods || 0}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold text-slate-900">{language === 'ar' ? 'سجل الحصص' : 'Period-level records'}</h2>
            </div>
            <div className="max-h-[520px] overflow-auto">
              {periodRecords.length === 0 ? (
                <div className="p-8 text-center text-slate-500">{language === 'ar' ? 'لا توجد سجلات حصص.' : 'No period records yet.'}</div>
              ) : (
                periodRecords.map((record) => (
                  <div key={record.id} className="border-b border-slate-100 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-slate-900">
                          {language === 'ar' ? 'الحصة' : 'Period'} {record.scan_sessions?.period_number || '-'}
                        </p>
                        <p className="text-sm text-slate-500">{new Date(record.scanned_at).toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US')}</p>
                      </div>
                      <p className="font-bold text-slate-800">{statusLabel(record.current_status || record.status)}</p>
                    </div>
                    {(record.original_status || record.edit_reason) && (
                      <p className="mt-2 text-xs text-slate-500">
                        {record.original_status ? `${language === 'ar' ? 'الأصلية' : 'Original'}: ${statusLabel(record.original_status)}. ` : ''}
                        {record.edit_reason || ''}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <FileText className="h-5 w-5 text-slate-500" />
              {language === 'ar' ? 'سجل التدقيق' : 'Audit history'}
            </h2>
          </div>
          <div>
            {auditLog.length === 0 ? (
              <div className="p-8 text-center text-slate-500">{language === 'ar' ? 'لا توجد تعديلات مسجلة.' : 'No recorded edits.'}</div>
            ) : (
              auditLog.map((entry) => (
                <div key={entry.id} className="grid gap-2 border-b border-slate-100 p-4 md:grid-cols-[1fr_auto]">
                  <div>
                    <p className="font-bold text-slate-900">{statusLabel(entry.old_status)} → {statusLabel(entry.new_status)}</p>
                    <p className="text-sm text-slate-500">{entry.change_reason || (language === 'ar' ? 'بدون سبب' : 'No reason')}</p>
                  </div>
                  <p className="text-sm text-slate-500">{new Date(entry.created_at).toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US')}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
