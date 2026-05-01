'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, Printer, Heart, Clock, TrendingUp, 
  QrCode, Calendar, Flag, AlertTriangle, CheckCircle2,
  XCircle, Download
} from 'lucide-react';
import { HealthCardDisplay } from '@/features/students/components/health-card-display';
import { StudentTimeline } from '@/features/student-affairs/components/student-timeline';
import { motion } from 'framer-motion';

interface StudentProfileClientProps {
  studentId: number;
  schoolId: string;
}

export function StudentProfileClient({ studentId, schoolId }: StudentProfileClientProps) {
  const { language } = useTranslation();
  const router = useRouter();
  const [dateRange, setDateRange] = useState<'7d' | '30d' | 'all'>('30d');
  const [eventFilter, setEventFilter] = useState<string>('all');

  const { data: profile, isLoading } = useQuery({
    queryKey: ['student-profile', studentId, dateRange],
    queryFn: async () => {
      const response = await fetch(`/api/student-affairs/profile/${studentId}?range=${dateRange}`);
      if (!response.ok) throw new Error('Failed to fetch profile');
      return response.json();
    },
  });

  const handlePrintReport = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow && profile) {
      const reportHTML = generatePrintReport(profile, language);
      printWindow.document.write(reportHTML);
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const student = profile?.student;
  const healthCards = profile?.health_cards || [];
  const exits = profile?.exits || [];
  const behavior = profile?.behavior || [];
  const referrals = profile?.referrals || [];
  const attendance = profile?.attendance || {};
  const timeline = profile?.timeline || [];

  const filteredTimeline = eventFilter === 'all' 
    ? timeline 
    : timeline.filter((e: any) => e.event_type === eventFilter);

  const lateReturns = exits.filter((e: any) => e.actual_return_at && 
    new Date(e.actual_return_at) > new Date(e.expected_return_at)).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'عودة' : 'Back'}
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrintReport}>
              <Printer className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'طباعة التقرير' : 'Print Report'}
            </Button>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'تصدير' : 'Export'}
            </Button>
          </div>
        </div>

        {/* Student Header */}
        {student && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl shadow-lg p-8 text-white"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2">
                  {language === 'ar' ? student.full_name_ar : student.full_name_en}
                </h1>
                <p className="text-purple-100 text-lg mb-4">
                  {language === 'ar' ? `${student.grade} - ${student.section}` : `Grade ${student.grade} - ${student.section}`}
                </p>
                <div className="flex flex-wrap gap-4 text-sm">
                  {student.student_id_number && (
                    <div className="flex items-center gap-2">
                      <span className="text-purple-200">{language === 'ar' ? 'رقم الطالب:' : 'ID:'}</span>
                      <span className="font-semibold">{student.student_id_number}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="text-purple-200">{language === 'ar' ? 'الحالة:' : 'Status:'}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      student.is_active ? 'bg-green-400 text-green-900' : 'bg-red-400 text-red-900'
                    }`}>
                      {student.is_active 
                        ? (language === 'ar' ? 'نشط' : 'Active')
                        : (language === 'ar' ? 'غير نشط' : 'Inactive')}
                    </span>
                  </div>
                </div>
              </div>
              <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl font-bold">
                {(language === 'ar' ? student.full_name_ar : student.full_name_en).charAt(0)}
              </div>
            </div>
          </motion.div>
        )}

        {/* Card Status Section */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <QrCode className="w-6 h-6 text-purple-600" />
            {language === 'ar' ? 'حالة البطاقة' : 'Card Status'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border-2 border-slate-200">
              <p className="text-sm text-slate-600 mb-1">
                {language === 'ar' ? 'رمز QR' : 'QR Code'}
              </p>
              <p className="font-bold text-slate-800">
                {student?.card_token ? (
                  <span className="text-green-600 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    {language === 'ar' ? 'موجود' : 'Issued'}
                  </span>
                ) : (
                  <span className="text-amber-600 flex items-center gap-2">
                    <XCircle className="w-5 h-5" />
                    {language === 'ar' ? 'غير موجود' : 'Not Issued'}
                  </span>
                )}
              </p>
            </div>
            <div className="p-4 rounded-xl border-2 border-slate-200">
              <p className="text-sm text-slate-600 mb-1">
                {language === 'ar' ? 'تاريخ الإصدار' : 'Issued Date'}
              </p>
              <p className="font-bold text-slate-800">
                {student?.card_issued_at 
                  ? new Date(student.card_issued_at).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')
                  : '-'}
              </p>
            </div>
            <div className="p-4 rounded-xl border-2 border-slate-200">
              <p className="text-sm text-slate-600 mb-1">
                {language === 'ar' ? 'آخر طباعة' : 'Last Printed'}
              </p>
              <p className="font-bold text-slate-800">
                {student?.card_printed_at 
                  ? new Date(student.card_printed_at).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')
                  : '-'}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label={language === 'ar' ? 'معدل الحضور' : 'Attendance Rate'}
            value={`${attendance.rate || 0}%`}
            icon={TrendingUp}
            color="green"
            delay={0}
          />
          <StatCard
            label={language === 'ar' ? 'الخروجات' : 'Total Exits'}
            value={exits.length}
            icon={Clock}
            color="blue"
            delay={0.1}
          />
          <StatCard
            label={language === 'ar' ? 'تأخر في العودة' : 'Late Returns'}
            value={lateReturns}
            icon={AlertTriangle}
            color="orange"
            delay={0.2}
          />
          <StatCard
            label={language === 'ar' ? 'بطاقات صحية' : 'Health Cards'}
            value={healthCards.length}
            icon={Heart}
            color="pink"
            delay={0.3}
          />
        </div>

        {/* Attendance Summary */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-green-600" />
            {language === 'ar' ? 'ملخص الحضور' : 'Attendance Summary'}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-xl bg-green-50 border-2 border-green-200">
              <p className="text-3xl font-bold text-green-600">{attendance.present || 0}</p>
              <p className="text-sm text-slate-600">{language === 'ar' ? 'حاضر' : 'Present'}</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-red-50 border-2 border-red-200">
              <p className="text-3xl font-bold text-red-600">{attendance.absent || 0}</p>
              <p className="text-sm text-slate-600">{language === 'ar' ? 'غائب' : 'Absent'}</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-yellow-50 border-2 border-yellow-200">
              <p className="text-3xl font-bold text-yellow-600">{attendance.late || 0}</p>
              <p className="text-sm text-slate-600">{language === 'ar' ? 'متأخر' : 'Late'}</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-blue-50 border-2 border-blue-200">
              <p className="text-3xl font-bold text-blue-600">{attendance.excused || 0}</p>
              <p className="text-sm text-slate-600">{language === 'ar' ? 'معذور' : 'Excused'}</p>
            </div>
          </div>
        </div>

        {/* Exit Activity */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Clock className="w-6 h-6 text-blue-600" />
            {language === 'ar' ? 'نشاط الخروج' : 'Exit Activity'}
          </h2>
          {exits.length > 0 ? (
            <div className="space-y-3">
              {exits.slice(0, 5).map((exit: any) => (
                <div key={exit.id} className="p-4 rounded-xl border-2 border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {language === 'ar' ? exit.destination?.name_ar : exit.destination?.name_en}
                    </p>
                    <p className="text-sm text-slate-600">
                      {new Date(exit.requested_at).toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US')}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    exit.status === 'returned' ? 'bg-green-100 text-green-700' :
                    exit.status === 'overdue' ? 'bg-red-100 text-red-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {language === 'ar' ? 
                      (exit.status === 'returned' ? 'عاد' : exit.status === 'overdue' ? 'متأخر' : 'نشط') :
                      exit.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-500 py-8">
              {language === 'ar' ? 'لا توجد خروجات' : 'No exits recorded'}
            </p>
          )}
        </div>

        {/* Health Cards */}
        {healthCards.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Heart className="w-6 h-6 text-rose-600" />
              {language === 'ar' ? 'البطاقات الصحية' : 'Health Cards'}
            </h2>
            <HealthCardDisplay healthCards={healthCards} isRTL={language === 'ar'} />
          </div>
        )}

        {/* Behavior Records */}
        {behavior.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Flag className="w-6 h-6 text-purple-600" />
              {language === 'ar' ? 'سجل السلوك' : 'Behavior Records'}
            </h2>
            <div className="space-y-3">
              {behavior.slice(0, 5).map((incident: any) => (
                <div key={incident.id} className={`p-4 rounded-xl border-2 ${
                  incident.type === 'positive' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-800">{incident.violation_type}</p>
                      <p className="text-sm text-slate-600">
                        {new Date(incident.created_at).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      incident.type === 'positive' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                    }`}>
                      {language === 'ar' ? 
                        (incident.type === 'positive' ? 'إيجابي' : 'سلبي') :
                        incident.type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Referrals */}
        {referrals.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Flag className="w-6 h-6 text-orange-600" />
              {language === 'ar' ? 'الإحالات الإدارية' : 'Administrative Referrals'}
            </h2>
            <div className="space-y-3">
              {referrals.map((referral: any) => (
                <div key={referral.id} className="p-4 rounded-xl border-2 border-slate-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-800">{referral.reason}</p>
                      <p className="text-sm text-slate-600">
                        {new Date(referral.requested_at).toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US')}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      referral.arrival_status === 'on_time' ? 'bg-green-100 text-green-700' :
                      referral.arrival_status === 'late' ? 'bg-yellow-100 text-yellow-700' :
                      referral.arrival_status === 'overdue' ? 'bg-red-100 text-red-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {referral.arrival_status || 'pending'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timeline */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-purple-600" />
              {language === 'ar' ? 'السجل الزمني' : 'Timeline'}
            </h2>
            <div className="flex gap-2">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as any)}
                className="px-4 py-2 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none"
              >
                <option value="7d">{language === 'ar' ? '7 أيام' : '7 days'}</option>
                <option value="30d">{language === 'ar' ? '30 يوم' : '30 days'}</option>
                <option value="all">{language === 'ar' ? 'الكل' : 'All'}</option>
              </select>
              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                className="px-4 py-2 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none"
              >
                <option value="all">{language === 'ar' ? 'جميع الأحداث' : 'All Events'}</option>
                <option value="attendance">{language === 'ar' ? 'الحضور' : 'Attendance'}</option>
                <option value="exit">{language === 'ar' ? 'الخروج' : 'Exits'}</option>
                <option value="behavior">{language === 'ar' ? 'السلوك' : 'Behavior'}</option>
                <option value="referral">{language === 'ar' ? 'الإحالات' : 'Referrals'}</option>
              </select>
            </div>
          </div>
          <StudentTimeline events={filteredTimeline} language={language} />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, delay }: any) {
  const colorMap: any = {
    green: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200' },
    blue: { bg: 'bg-blue-100', text: 'text-blue-600', border: 'border-blue-200' },
    orange: { bg: 'bg-orange-100', text: 'text-orange-600', border: 'border-orange-200' },
    pink: { bg: 'bg-pink-100', text: 'text-pink-600', border: 'border-pink-200' },
  };

  const colors = colorMap[color] || colorMap.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`bg-white rounded-2xl border-2 ${colors.border} p-6`}
    >
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-12 h-12 rounded-xl ${colors.bg} flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${colors.text}`} />
        </div>
      </div>
      <p className="text-3xl font-bold text-slate-800 mb-1">{value}</p>
      <p className="text-sm text-slate-600">{label}</p>
    </motion.div>
  );
}

function generatePrintReport(profile: any, language: string) {
  const student = profile.student;
  const isRTL = language === 'ar';
  
  return `
    <!DOCTYPE html>
    <html dir="${isRTL ? 'rtl' : 'ltr'}" lang="${isRTL ? 'ar' : 'en'}">
    <head>
      <meta charset="UTF-8">
      <title>${isRTL ? 'تقرير الطالب' : 'Student Report'} - ${isRTL ? student.full_name_ar : student.full_name_en}</title>
      <style>
        @media print {
          @page { size: A4; margin: 2cm; }
          body { margin: 0; }
        }
        body {
          font-family: ${isRTL ? 'Arial, sans-serif' : 'system-ui, sans-serif'};
          line-height: 1.6;
          color: #1e293b;
          max-width: 21cm;
          margin: 0 auto;
          padding: 20px;
        }
        h1 { color: #7c3aed; font-size: 28px; margin-bottom: 10px; }
        h2 { color: #475569; font-size: 20px; margin-top: 30px; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
        .header { background: linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
        .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 20px 0; }
        .stat-box { border: 2px solid #e2e8f0; padding: 15px; border-radius: 8px; text-align: center; }
        .stat-value { font-size: 32px; font-weight: bold; color: #7c3aed; }
        .stat-label { font-size: 14px; color: #64748b; margin-top: 5px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; text-align: ${isRTL ? 'right' : 'left'}; border-bottom: 1px solid #e2e8f0; }
        th { background: #f1f5f9; font-weight: 600; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #e2e8f0; text-align: center; color: #64748b; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${isRTL ? student.full_name_ar : student.full_name_en}</h1>
        <p>${isRTL ? `${student.grade} - ${student.section}` : `Grade ${student.grade} - ${student.section}`}</p>
        <p>${isRTL ? 'تاريخ التقرير:' : 'Report Date:'} ${new Date().toLocaleDateString(isRTL ? 'ar-SA' : 'en-US')}</p>
      </div>

      <h2>${isRTL ? 'ملخص الحضور' : 'Attendance Summary'}</h2>
      <div class="stats">
        <div class="stat-box">
          <div class="stat-value">${profile.attendance?.present || 0}</div>
          <div class="stat-label">${isRTL ? 'حاضر' : 'Present'}</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${profile.attendance?.absent || 0}</div>
          <div class="stat-label">${isRTL ? 'غائب' : 'Absent'}</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${profile.attendance?.late || 0}</div>
          <div class="stat-label">${isRTL ? 'متأخر' : 'Late'}</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${profile.attendance?.rate || 0}%</div>
          <div class="stat-label">${isRTL ? 'المعدل' : 'Rate'}</div>
        </div>
      </div>

      <h2>${isRTL ? 'نشاط الخروج' : 'Exit Activity'}</h2>
      <table>
        <thead>
          <tr>
            <th>${isRTL ? 'الوجهة' : 'Destination'}</th>
            <th>${isRTL ? 'التاريخ' : 'Date'}</th>
            <th>${isRTL ? 'الحالة' : 'Status'}</th>
          </tr>
        </thead>
        <tbody>
          ${(profile.exits || []).slice(0, 10).map((exit: any) => `
            <tr>
              <td>${isRTL ? exit.destination?.name_ar : exit.destination?.name_en}</td>
              <td>${new Date(exit.requested_at).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US')}</td>
              <td>${exit.status}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      ${profile.health_cards?.length > 0 ? `
        <h2>${isRTL ? 'البطاقات الصحية' : 'Health Cards'}</h2>
        <table>
          <thead>
            <tr>
              <th>${isRTL ? 'النوع' : 'Type'}</th>
              <th>${isRTL ? 'الحد الأدنى' : 'Min Duration'}</th>
              <th>${isRTL ? 'الحالة' : 'Status'}</th>
            </tr>
          </thead>
          <tbody>
            ${profile.health_cards.map((card: any) => `
              <tr>
                <td>${card.condition_type}</td>
                <td>${card.min_exit_duration_minutes || '-'} ${isRTL ? 'دقيقة' : 'min'}</td>
                <td>${card.is_active ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'غير نشط' : 'Inactive')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : ''}

      <div class="footer">
        <p>${isRTL ? 'تم إنشاؤه بواسطة نظام DABT' : 'Generated by DABT System'}</p>
        <p>${new Date().toLocaleString(isRTL ? 'ar-SA' : 'en-US')}</p>
      </div>
    </body>
    </html>
  `;
}
