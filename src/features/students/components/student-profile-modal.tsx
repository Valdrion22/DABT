'use client';

import { X, Printer,  Clock, AlertTriangle, Award, TrendingUp, MapPin, User } from 'lucide-react';
import { useRef,  useEffect, useState } from 'react';
import { apiService } from '@/lib/services/api.service';
import type { Database } from '@/lib/supabase/types';

type Student = Database['public']['Tables']['students']['Row'];
type BehaviorIncident = Database['public']['Tables']['behavior_incidents']['Row'];
type ScanEvent = Database['public']['Tables']['scan_events']['Row'];
type ExitRequest = Database['public']['Tables']['exit_requests']['Row'];

interface StudentProfileModalProps {
  student: Student;
  onClose: () => void;
}

export function StudentProfileModal({ student, onClose }: StudentProfileModalProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const [incidents, setIncidents] = useState<BehaviorIncident[]>([]);
  const [scanEvents, setScanEvents] = useState<ScanEvent[]>([]);
  const [exitRequests, setExitRequests] = useState<ExitRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch student's related data using proper data provider
  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [incidentsData, scansData, exitsData] = await Promise.all([
          apiService.getBehaviorIncidents(student.id),
          apiService.getStudentScanHistory(student.id, 10),
          apiService.getExitRequests(String(student.school_id)),
        ]);

        if (!cancelled) {
          setIncidents(incidentsData as any);
          setScanEvents(scansData as any);
          setExitRequests(exitsData.filter((e) => e.student_id === student.id) as any);
        }
      } catch (error) {
        console.error('Failed to fetch student profile data:', error);
        if (!cancelled) {
          setIncidents([]);
          setScanEvents([]);
          setExitRequests([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [student.school_id, student.id, student.person_id]);

  const riskLevel = student.risk_score < 0.3 ? 'low' : student.risk_score < 0.6 ? 'medium' : 'high';
  
  const riskConfig = {
    low: {
      bg: 'from-emerald-50 to-green-50',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      icon: Award,
      label: 'Low Risk',
      badgeBg: 'bg-emerald-100',
      badgeText: 'text-emerald-700'
    },
    medium: {
      bg: 'from-amber-50 to-orange-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      icon: TrendingUp,
      label: 'Medium Risk',
      badgeBg: 'bg-amber-100',
      badgeText: 'text-amber-700'
    },
    high: {
      bg: 'from-rose-50 to-red-50',
      border: 'border-rose-200',
      text: 'text-rose-700',
      icon: AlertTriangle,
      label: 'High Risk',
      badgeBg: 'bg-rose-100',
      badgeText: 'text-rose-700'
    }
  };

  const config = riskConfig[riskLevel];
  const _Icon = config.icon;

  // Calculate age
  const age = new Date().getFullYear() - new Date(student.date_of_birth).getFullYear();

  // Get initials
  const initials = student.full_name_en
    ?.split(' ')
    .slice(0, 2)
    .map((n: string) => n[0])
    .join('')
    .toUpperCase() || 'ST';

  // Handle print
  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html dir="rtl">
        <head>
          <title>Student Profile - ${student.full_name_en}</title>
          <meta charset="UTF-8">
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Segoe UI Arabic', 'Traditional Arabic', sans-serif;
              padding: 40px;
              color: #1e293b;
              line-height: 1.8;
              direction: rtl;
            }
            .print-header {
              border-bottom: 3px solid #7c3aed;
              padding-bottom: 20px;
              margin-bottom: 30px;
              text-align: center;
            }
            .print-header h1 {
              font-size: 32px;
              color: #1e293b;
              margin-bottom: 8px;
              font-weight: 800;
            }
            .print-header p {
              color: #64748b;
              font-size: 14px;
            }
            .section {
              margin-bottom: 35px;
              page-break-inside: avoid;
            }
            .section-title {
              font-size: 20px;
              font-weight: 700;
              color: #7c3aed;
              margin-bottom: 18px;
              padding-bottom: 10px;
              border-bottom: 2px solid #e2e8f0;
              display: flex;
              align-items: center;
              gap: 8px;
            }
            .info-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 15px;
              margin-bottom: 15px;
            }
            .info-item {
              padding: 14px;
              background: #f8fafc;
              border-radius: 8px;
              border: 1px solid #e2e8f0;
            }
            .info-label {
              font-size: 11px;
              color: #64748b;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin-bottom: 6px;
            }
            .info-value {
              font-size: 15px;
              color: #1e293b;
              font-weight: 600;
            }
            .risk-badge {
              display: inline-block;
              padding: 8px 16px;
              border-radius: 8px;
              font-size: 13px;
              font-weight: 700;
            }
            .risk-low { background: #dcfce7; color: #15803d; }
            .risk-medium { background: #fef3c7; color: #b45309; }
            .risk-high { background: #fee2e2; color: #b91c1c; }
            .risk-explanation {
              margin-top: 15px;
              padding: 16px;
              background: #f1f5f9;
              border-radius: 8px;
              border-right: 4px solid #7c3aed;
            }
            .risk-explanation .info-label {
              margin-bottom: 8px;
            }
            .risk-explanation .info-value {
              font-size: 16px;
              line-height: 1.6;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 12px;
              background: white;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              overflow: hidden;
            }
            th, td {
              padding: 12px 16px;
              text-align: right;
              border-bottom: 1px solid #e2e8f0;
              font-size: 14px;
            }
            th {
              background: #f8fafc;
              font-weight: 700;
              color: #475569;
              border-bottom: 2px solid #e2e8f0;
            }
            tr:last-child td {
              border-bottom: none;
            }
            tr:hover {
              background: #f8fafc;
            }
            .no-data {
              padding: 24px;
              text-align: center;
              color: #94a3b8;
              background: #f8fafc;
              border-radius: 8px;
              font-size: 14px;
              border: 1px dashed #cbd5e1;
            }
            @media print {
              body { padding: 20px; }
              .section { page-break-inside: avoid; }
              table { page-break-inside: avoid; }
              @page { margin: 2cm; }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-gradient-to-r from-violet-50 to-purple-50">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${config.bg} border-2 ${config.border} flex items-center justify-center`}>
              <span className={`text-2xl font-bold ${config.text}`}>{initials}</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Student Profile</h2>
              <p className="text-sm text-slate-600">Complete student information and history</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-xl font-semibold hover:bg-violet-700 transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div ref={printRef}>
            {/* Print Header (hidden on screen) */}
            <div className="print-header" style={{ display: 'none' }}>
              <h1>تقرير ملف الطالب</h1>
              <h2 style={{ fontSize: '24px', color: '#64748b', marginTop: '8px' }}>Student Profile Report</h2>
              <p style={{ marginTop: '12px' }}>تاريخ الإصدار: {new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p>Generated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            {/* Basic Information */}
            <div className="mb-8">
              <h3 className="flex items-center gap-2 text-xl font-bold text-violet-600 mb-4 pb-3 border-b-2 border-slate-200">
                <User className="w-5 h-5" />
                <span>المعلومات الأساسية / Basic Information</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">الاسم الكامل (عربي) / Full Name (Arabic)</div>
                  <div className="text-base font-semibold text-slate-900" dir="rtl">{student.full_name_ar}</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">الاسم الكامل (إنجليزي) / Full Name (English)</div>
                  <div className="text-base font-semibold text-slate-900">{student.full_name_en}</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">رقم الطالب / Student ID</div>
                  <div className="text-base font-semibold text-slate-900">{student.id}</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">الرقم الشخصي / Person ID</div>
                  <div className="text-base font-semibold text-slate-900">{student.person_id}</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">الصف والشعبة / Grade & Section</div>
                  <div className="text-base font-semibold text-slate-900">الصف {student.grade} - الشعبة {student.section}</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">الجنس / Gender</div>
                  <div className="text-base font-semibold text-slate-900">{student.gender === 'male' ? 'ذكر / Male' : 'أنثى / Female'}</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">تاريخ الميلاد / Date of Birth</div>
                  <div className="text-base font-semibold text-slate-900">
                    {new Date(student.date_of_birth).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })} ({age} سنة)
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">مستوى المخاطر / Risk Level</div>
                  <div className="text-base font-semibold text-slate-900">
                    <span className={`inline-block px-3 py-1.5 rounded-lg text-sm font-bold ${config.badgeBg} ${config.badgeText}`}>
                      {riskLevel === 'low' ? 'منخفض' : riskLevel === 'medium' ? 'متوسط' : 'عالي'} / {config.label} - {Math.round(student.risk_score * 100)}%
                    </span>
                  </div>
                </div>
              </div>
              {student.risk_explanation_ar && (
                <div className="mt-4 p-4 bg-slate-50 rounded-xl border-r-4 border-violet-600">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">شرح مستوى المخاطر / Risk Explanation</div>
                  <div className="text-base font-semibold text-slate-900" dir="rtl">{student.risk_explanation_ar}</div>
                </div>
              )}
            </div>

            {/* Attendance History */}
            <div className="mb-8">
              <h3 className="flex items-center gap-2 text-xl font-bold text-violet-600 mb-4 pb-3 border-b-2 border-slate-200">
                <Clock className="w-5 h-5" />
                <span>سجل الحضور الأخير / Recent Attendance History</span>
              </h3>
              {scanEvents.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 border-b-2 border-slate-200">
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">التاريخ / Date</th>
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">الوقت / Time</th>
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">الموقع / Location</th>
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">نوع البطاقة / Card Type</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {scanEvents.map((event, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 text-sm text-slate-900">{new Date(event.timestamp).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                          <td className="px-4 py-3 text-sm text-slate-900">{new Date(event.timestamp).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</td>
                          <td className="px-4 py-3 text-sm text-slate-900" dir="rtl">{event.scanner_location}</td>
                          <td className="px-4 py-3 text-sm text-slate-900">{event.card_type === 'standard' ? 'عادية / Standard' : event.card_type}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                  لا توجد سجلات حضور / No attendance records found
                </div>
              )}
            </div>

            {/* Behavior Incidents */}
            <div className="mb-8">
              <h3 className="flex items-center gap-2 text-xl font-bold text-violet-600 mb-4 pb-3 border-b-2 border-slate-200">
                <AlertTriangle className="w-5 h-5" />
                <span>الحوادث السلوكية / Behavior Incidents</span>
              </h3>
              {incidents.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 border-b-2 border-slate-200">
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">التاريخ / Date</th>
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">النوع / Type</th>
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">الخطورة / Severity</th>
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">الوصف / Description</th>
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">الحالة / Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {incidents.map((incident) => (
                        <tr key={incident.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 text-sm text-slate-900">{new Date(incident.incident_time).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })}</td>
                          <td className="px-4 py-3 text-sm text-slate-900" dir="rtl">{incident.incident_type}</td>
                          <td className="px-4 py-3 text-sm text-slate-900">{incident.severity_level.replace('level_', 'المستوى ')}</td>
                          <td className="px-4 py-3 text-sm text-slate-900" dir="rtl">{incident.description_ar}</td>
                          <td className="px-4 py-3 text-sm text-slate-900">{incident.resolution_status === 'pending' ? 'قيد الانتظار' : incident.resolution_status === 'resolved' ? 'تم الحل' : 'قيد المعالجة'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                  لا توجد حوادث سلوكية مسجلة / No behavior incidents recorded
                </div>
              )}
            </div>

            {/* Exit Requests */}
            <div className="mb-8">
              <h3 className="flex items-center gap-2 text-xl font-bold text-violet-600 mb-4 pb-3 border-b-2 border-slate-200">
                <MapPin className="w-5 h-5" />
                <span>سجل طلبات الخروج / Exit Request History</span>
              </h3>
              {exitRequests.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 border-b-2 border-slate-200">
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">التاريخ / Date</th>
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">الوجهة / Destination</th>
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">المدة / Duration</th>
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">الحالة / Status</th>
                        <th className="px-4 py-3 text-right text-sm font-bold text-slate-700">الملاحظات / Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {exitRequests.map((request) => (
                        <tr key={request.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 text-sm text-slate-900">{new Date(request.requested_at).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })}</td>
                          <td className="px-4 py-3 text-sm text-slate-900 capitalize">{request.destination_id}</td>
                          <td className="px-4 py-3 text-sm text-slate-900">{request.duration_minutes} دقيقة</td>
                          <td className="px-4 py-3 text-sm text-slate-900">{request.status === 'pending' ? 'قيد الانتظار' : request.status === 'approved' ? 'موافق عليه' : request.status === 'returned' ? 'تم العودة' : 'متأخر'}</td>
                          <td className="px-4 py-3 text-sm text-slate-900" dir="rtl">{request.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                  لا توجد طلبات خروج / No exit requests found
                </div>
              )}
            </div>

            {/* Summary Statistics */}
            <div className="mb-8">
              <h3 className="flex items-center gap-2 text-xl font-bold text-violet-600 mb-4 pb-3 border-b-2 border-slate-200">
                <TrendingUp className="w-5 h-5" />
                <span>إحصائيات ملخصة / Summary Statistics</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">إجمالي سجلات الحضور / Total Attendance Records</div>
                  <div className="text-base font-semibold text-slate-900">{scanEvents.length}</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">الحوادث السلوكية / Behavior Incidents</div>
                  <div className="text-base font-semibold text-slate-900">{incidents.length}</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">طلبات الخروج / Exit Requests</div>
                  <div className="text-base font-semibold text-slate-900">{exitRequests.length}</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">آخر مسح / Last Scan</div>
                  <div className="text-base font-semibold text-slate-900">
                    {student.last_scan_at
                      ? new Date(student.last_scan_at).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric', year: 'numeric' })
                      : 'أبداً / Never'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
